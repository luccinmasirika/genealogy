import { Module } from '@nestjs/common';
import { FamilyTreesService } from './family-trees.service';
import { FamilyTreesController } from './family-trees.controller';

@Module({
  controllers: [FamilyTreesController],
  providers: [FamilyTreesService],
  exports: [FamilyTreesService],
})
export class FamilyTreesModule {}
