import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User } from '@prisma/client';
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
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findByDid(did: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { did },
    });
  }

  async create(data: {
    firstName: string;
    lastName: string;
    email: string;
    did: string;
    didType?: string;
    dateOfBirth: string | Date;
    motherName?: string;
    fatherName?: string;
    placeOfBirth: string;
    familyRole: string;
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

    // Convertir la date si elle est au format string
    const dateOfBirth = typeof data.dateOfBirth === 'string'
      ? new Date(data.dateOfBirth)
      : data.dateOfBirth;

    return this.prisma.user.create({
      data: {
        ...data,
        dateOfBirth,
        didType: data.didType || 'ION',
        publicTree: data.publicTree ?? false,
        shareData: data.shareData ?? false,
      },
    });
  }

  async update(id: string, data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    did?: string;
    didType?: string;
    dateOfBirth?: string | Date;
    motherName?: string;
    fatherName?: string;
    placeOfBirth?: string;
    familyRole?: string;
    publicTree?: boolean;
    shareData?: boolean;
  }): Promise<User> {
    const updateData = { ...data };

    // Convertir la date si elle est au format string
    if (updateData.dateOfBirth && typeof updateData.dateOfBirth === 'string') {
      updateData.dateOfBirth = new Date(updateData.dateOfBirth);
    }

    return this.prisma.user.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string): Promise<User> {
    return this.prisma.user.delete({
      where: { id },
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
}