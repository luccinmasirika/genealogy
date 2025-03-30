import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FamilyMembersService {
  constructor(private readonly prisma: PrismaService) {}

  async addFamilyMember(data: any) {
    const { did, role, firstName, lastName, dateOfBirth, placeOfBirth, gender, relations } = data;

    // Verify DID
    const isValid = await this.verifyDidProof(did);
    if (!isValid) {
      throw new Error('Invalid DID');
    }

    // Create family member in database
    return this.prisma.user.create({
      data: {
        did,
        firstName,
        lastName,
        dateOfBirth: new Date(dateOfBirth),
        placeOfBirth,
        gender,
        familyRole: role,
        email: `${did}@family.ada`, // Temporary email, should be updated later
      },
    });
  }

  async getFamilyMembers(adminDid: string) {
    // Verify admin DID
    const isValid = await this.verifyDidProof(adminDid);
    if (!isValid) {
      throw new Error('Invalid admin DID');
    }

    // Get all family members
    return this.prisma.user.findMany({
      where: {
        familyTrees: {
          some: {
            familyTree: {
              members: {
                some: {
                  user: {
                    did: adminDid,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  private async verifyDidProof(did: string): Promise<boolean> {
    // TODO: Implement the logic to verify the DID proof
    return true;
  }
}