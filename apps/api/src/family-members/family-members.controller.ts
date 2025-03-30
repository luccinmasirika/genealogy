import { Controller, Post, Get, Body, Query, UseGuards } from '@nestjs/common';
import { FamilyMembersService } from './family-members.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Family Members')
@Controller('family-members')
@UseGuards(JwtAuthGuard)
export class FamilyMembersController {
  constructor(private readonly familyMembersService: FamilyMembersService) {}

  @Post()
  @ApiOperation({ summary: 'Add a new family member' })
  @ApiResponse({ status: 201, description: 'Family member successfully added' })
  async addFamilyMember(@Body() data: any) {
    return this.familyMembersService.addFamilyMember(data);
  }

  @Get()
  @ApiOperation({ summary: 'Get all family members for an admin' })
  @ApiResponse({ status: 200, description: 'Successfully retrieved family members' })
  async getFamilyMembers(@Query('adminDid') adminDid: string) {
    return this.familyMembersService.getFamilyMembers(adminDid);
  }
}