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

  async create(data: { name: string; creatorId: string }): Promise<FamilyTree> {
    return this.prisma.familyTree.create({
      data: {
        name: data.name,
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
    await this.prisma.relationship.create({
      data: {
        familyTreeId,
        fromUserId,
        toUserId,
        type,
      },
    });
  }
}