import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FamilyTree } from '@prisma/client';

@Injectable()
export class FamilyTreesService {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<FamilyTree[]> {
    return this.prisma.familyTree.findMany({
      include: {
        members: {
          include: {
            user: true,
          },
        },
        relationships: true,
      },
    });
  }

  async findOne(id: string): Promise<FamilyTree | null> {
    return this.prisma.familyTree.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: true,
          },
        },
        relationships: true,
      },
    });
  }

  async create(data: { name: string; creatorId: string; txHash: string }): Promise<FamilyTree> {
    return this.prisma.familyTree.create({
      data: {
        name: data.name,
        txHash: data.txHash,
        members: {
          create: {
            userId: data.creatorId,
            role: 'admin',
          },
        },
      },
      include: {
        members: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async update(id: string, data: { name: string }): Promise<FamilyTree> {
    return this.prisma.familyTree.update({
      where: { id },
      data,
    });
  }

  async remove(id: string): Promise<FamilyTree> {
    return this.prisma.familyTree.delete({
      where: { id },
    });
  }

  async addMember(familyTreeId: string, userId: string, role: string = 'member'): Promise<void> {
    // First check if the family tree exists
    const familyTree = await this.prisma.familyTree.findUnique({
      where: { id: familyTreeId },
    });

    if (!familyTree) {
      throw new Error(`Family tree with ID ${familyTreeId} not found`);
    }

    // Check if the user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error(`User with ID ${userId} not found`);
    }

    // Create the member relationship once all entities are confirmed to exist
    await this.prisma.familyTreeToUser.create({
      data: {
        familyTreeId,
        userId,
        role,
      },
    });
  }

  async addRelationship(
    familyTreeId: string,
    fromUserId: string,
    toUserId: string,
    type: 'parent' | 'child' | 'spouse' | 'sibling'
  ): Promise<void> {
    console.log('familyTreeId', familyTreeId);
    console.log('fromUserId', fromUserId);
    console.log('toUserId', toUserId);
    console.log('type', type);
    // First check if the family tree exists
    const familyTree = await this.prisma.familyTree.findUnique({
      where: { id: familyTreeId },
    });

    if (!familyTree) {
      throw new Error(`Family tree with ID ${familyTreeId} not found`);
    }

    // Also check if both users exist
    const fromUser = await this.prisma.user.findUnique({
      where: { id: fromUserId },
    });

    const toUser = await this.prisma.user.findUnique({
      where: { id: toUserId },
    });

    if (!fromUser) {
      throw new Error(`User with ID ${fromUserId} not found`);
    }

    if (!toUser) {
      throw new Error(`User with ID ${toUserId} not found`);
    }

    // Create the relationship once all entities are confirmed to exist
    await this.prisma.relationship.create({
      data: {
        familyTreeId,
        fromUserId,
        toUserId,
        type,
      },
    });
  }

  async findByTxHash(txHash: string): Promise<FamilyTree | null> {
    return this.prisma.familyTree.findUnique({
      where: { txHash },
      include: {
        members: {
          include: {
            user: true,
          },
        },
        relationships: true,
      },
    });
  }
}