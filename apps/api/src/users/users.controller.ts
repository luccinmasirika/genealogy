import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { User, NFT } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un nouvel utilisateur' })
  @ApiResponse({
    status: 201,
    description: 'L\'utilisateur a été créé avec succès',
  })
  create(@Body() data: {
    firstName: string;
    lastName: string;
    email: string;
    did: string;
    didType?: string;
    dateOfBirth: string;
    motherName?: string;
    fatherName?: string;
    placeOfBirth: string;
    familyRole: string;
    publicTree?: boolean;
    shareData?: boolean;
  }): Promise<User> {
    return this.usersService.create(data);
  }

  @Get()
  @ApiOperation({ summary: 'Récupérer tous les utilisateurs' })
  @ApiResponse({
    status: 200,
    description: 'Retourne tous les utilisateurs',
  })
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un utilisateur par son ID' })
  @ApiResponse({
    status: 200,
    description: 'Retourne l\'utilisateur trouvé',
  })
  @ApiResponse({ status: 404, description: 'Utilisateur non trouvé' })
  findOne(@Param('id') id: string): Promise<User | null> {
    return this.usersService.findOne(id);
  }

  @Get('did/:did')
  @ApiOperation({ summary: 'Récupérer un utilisateur par son DID' })
  @ApiResponse({
    status: 200,
    description: 'Retourne l\'utilisateur trouvé',
  })
  @ApiResponse({ status: 404, description: 'Utilisateur non trouvé' })
  findByDid(@Param('did') did: string): Promise<User | null> {
    return this.usersService.findByDid(did);
  }

  @Get(':id/nft')
  getNFT(@Param('id') id: string): Promise<NFT | null> {
    return this.usersService.getNFT(id);
  }

  @Get(':id/has-admin-nft')
  hasAdminNFT(@Param('id') id: string): Promise<boolean> {
    return this.usersService.hasAdminNFT(id);
  }

  @Post(':id/nft')
  createNFT(
    @Param('id') id: string,
    @Body() data: {
      policyId: string;
      assetName: string;
      txHash: string;
      isAdmin: boolean;
    }
  ): Promise<NFT> {
    return this.usersService.createNFT(id, data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour un utilisateur' })
  @ApiResponse({
    status: 200,
    description: 'L\'utilisateur a été mis à jour avec succès',
  })
  @ApiResponse({ status: 404, description: 'Utilisateur non trouvé' })
  update(
    @Param('id') id: string,
    @Body() data: {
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
      publicTree?: boolean;
      shareData?: boolean;
    }
  ): Promise<User> {
    return this.usersService.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer un utilisateur' })
  @ApiResponse({
    status: 200,
    description: 'L\'utilisateur a été supprimé avec succès',
  })
  @ApiResponse({ status: 404, description: 'Utilisateur non trouvé' })
  remove(@Param('id') id: string): Promise<User> {
    return this.usersService.remove(id);
  }
}