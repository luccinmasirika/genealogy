import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User, NFT, FamilyTree, FamilyTreeToUser } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<User[]> {
    return this.prisma.user.findMany();
  }

  async findOne(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        nft: true
      }
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        nft: true
      }
    });
  }

  async findByDid(did: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { did },
      include: {
        nft: true
      }
    });
  }

  async create(data: {
    firstName: string;
    lastName: string;
    email: string;
    did: string;
    didType?: string;
    dateOfBirth: string | Date;
    deathDate?: string | Date;
    deathPlace?: string;
    motherName?: string;
    fatherName?: string;
    placeOfBirth: string;
    familyRole: string;
    gender?: string;
    createNewFamilyTree?: boolean;
    familyTreeName?: string;
    existingFamilyTreeId?: string;
    refreshToken?: string;
    publicTree?: boolean;
    shareData?: boolean;
  }): Promise<User> {
    // Check if a user with this email already exists
    const existingUserByEmail = await this.findByEmail(data.email);
    if (existingUserByEmail) {
      throw new Error(`User with email ${data.email} already exists`);
    }

    // Check if a user with this DID already exists
    const existingUserByDid = await this.findByDid(data.did);
    if (existingUserByDid) {
      throw new Error(`User with DID ${data.did} already exists`);
    }

    // Convert dates if they are strings
    const dateOfBirth = typeof data.dateOfBirth === 'string'
      ? new Date(data.dateOfBirth)
      : data.dateOfBirth;

    const deathDate = data.deathDate
      ? (typeof data.deathDate === 'string' ? new Date(data.deathDate) : data.deathDate)
      : undefined;

    // Create the user with hashed refresh token if provided
    const userData: any = {
      ...data,
      dateOfBirth,
      deathDate,
      didType: data.didType || 'ION',
      gender: data.gender || 'other',
      publicTree: data.publicTree ?? false,
      shareData: data.shareData ?? false,
    };

    if (data.refreshToken) {
      userData.hashedRefreshToken = await this.hashData(data.refreshToken);
    }

    const user = await this.prisma.user.create({
      data: userData,
      include: {
        nft: true
      }
    });

    // Handle family tree creation or addition
    if (data.createNewFamilyTree && data.familyTreeName) {
      // Create new family tree and add user as admin
      await this.createFamilyTree(user.id, data.familyTreeName);
    } else if (data.existingFamilyTreeId) {
      // Add user to existing family tree
      await this.addUserToFamilyTree(user.id, data.existingFamilyTreeId);
    }

    return user;
  }

  async update(id: string, data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    did?: string;
    didType?: string;
    dateOfBirth?: string | Date;
    deathDate?: string | Date;
    deathPlace?: string;
    motherName?: string;
    fatherName?: string;
    placeOfBirth?: string;
    familyRole?: string;
    gender?: string;
    publicTree?: boolean;
    shareData?: boolean;
  }): Promise<User> {
    const updateData = { ...data };

    // Convertir les dates si elles sont au format string
    if (updateData.dateOfBirth && typeof updateData.dateOfBirth === 'string') {
      updateData.dateOfBirth = new Date(updateData.dateOfBirth);
    }

    if (updateData.deathDate && typeof updateData.deathDate === 'string') {
      updateData.deathDate = new Date(updateData.deathDate);
    }

    return this.prisma.user.update({
      where: { id },
      data: updateData,
      include: {
        nft: true
      }
    });
  }

  async remove(id: string): Promise<User> {
    return this.prisma.user.delete({
      where: { id }
    });
  }

  async setRefreshToken(userId: string, refreshToken: string | null): Promise<void> {
    const hashedRefreshToken = refreshToken ? await this.hashData(refreshToken) : null;

    await this.prisma.user.update({
      where: { id: userId },
      data: { hashedRefreshToken },
    });
  }

  async validateRefreshToken(userId: string, refreshToken: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.hashedRefreshToken) {
      return false;
    }

    return bcrypt.compare(refreshToken, user.hashedRefreshToken);
  }

  async hashData(data: string): Promise<string> {
    const salt = await bcrypt.genSalt();
    return bcrypt.hash(data, salt);
  }

  async createNFT(userId: string, data: {
    policyId: string;
    assetName: string;
    txHash: string;
    isAdmin: boolean;
  }): Promise<NFT> {
    // Try to find user by DID first, then by ID if that fails
    let user = await this.findByDid(userId);
    if (!user) {
      user = await this.findOne(userId);
      if (!user) {
        throw new Error(`User not found with DID or ID: ${userId}`);
      }
    }

    // Check if user already has an NFT
    const existingNFT = await this.getNFT(user.id);
    if (existingNFT) {
      throw new Error(`User already has an NFT`);
    }

    // Create NFT with proper user relation
    return this.prisma.nFT.create({
      data: {
        policyId: data.policyId,
        assetName: data.assetName,
        txHash: data.txHash,
        isAdmin: data.isAdmin,
        user: {
          connect: {
            id: user.id
          }
        }
      }
    });
  }

  async getNFT(userId: string): Promise<NFT | null> {
    return this.prisma.nFT.findUnique({
      where: { userId }
    });
  }

  async hasAdminNFT(userId: string): Promise<boolean> {
    const nft = await this.prisma.nFT.findUnique({
      where: { userId }
    });
    return nft?.isAdmin ?? false;
  }

  async createFamilyTree(userId: string, treeName: string): Promise<FamilyTree> {
    // Create a temporary txHash for initial family tree creation
    const tempTxHash = `temp_${Date.now()}_${userId}`;

    // Create a new family tree
    const familyTree = await this.prisma.familyTree.create({
      data: {
        name: treeName,
        txHash: tempTxHash,
        members: {
          create: {
            userId: userId,
            role: 'admin' // First user is always admin
          }
        }
      }
    });

    return familyTree;
  }

  async addUserToFamilyTree(userId: string, familyTreeId: string, role: string = 'member'): Promise<FamilyTreeToUser> {
    // Check if user is already in the family tree
    const existingMember = await this.prisma.familyTreeToUser.findUnique({
      where: {
        userId_familyTreeId: {
          userId: userId,
          familyTreeId: familyTreeId
        }
      }
    });

    if (existingMember) {
      throw new Error('User is already a member of this family tree');
    }

    // Add user to the family tree
    return this.prisma.familyTreeToUser.create({
      data: {
        userId: userId,
        familyTreeId: familyTreeId,
        role: role
      }
    });
  }
}