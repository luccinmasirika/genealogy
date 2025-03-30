import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { FamilyTreesService } from './family-trees.service';
import { FamilyTree } from '@prisma/client';

@Controller('family-trees')
export class FamilyTreesController {
  constructor(private readonly familyTreesService: FamilyTreesService) {}

  @Post()
  create(@Body() data: { name: string; creatorId: string; txHash: string }): Promise<FamilyTree> {
    return this.familyTreesService.create(data);
  }

  @Get()
  findAll(): Promise<FamilyTree[]> {
    return this.familyTreesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<FamilyTree | null> {
    return this.familyTreesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() data: { name: string },
  ): Promise<FamilyTree> {
    return this.familyTreesService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<FamilyTree> {
    return this.familyTreesService.remove(id);
  }

  @Post(':id/members')
  addMember(
    @Param('id') id: string,
    @Body() data: { userId: string; role?: string },
  ): Promise<void> {
    return this.familyTreesService.addMember(id, data.userId, data.role);
  }

  @Post(':id/relationships')
  addRelationship(
    @Param('id') id: string,
    @Body() data: { fromUserId: string; toUserId: string; type: 'parent' | 'child' | 'spouse' | 'sibling' },
  ): Promise<void> {
    return this.familyTreesService.addRelationship(id, data.fromUserId, data.toUserId, data.type);
  }

  @Get('tx/:txHash')
  findByTxHash(@Param('txHash') txHash: string): Promise<FamilyTree | null> {
    return this.familyTreesService.findByTxHash(txHash);
  }
}