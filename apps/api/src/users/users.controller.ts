import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from '@prisma/client';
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
  async findAll(): Promise<Partial<User>[]> {
    const users = await this.usersService.findAll();
    return users.map(user => {
      const { hashedRefreshToken, ...result } = user;
      return result;
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un utilisateur par son ID' })
  @ApiResponse({
    status: 200,
    description: 'Retourne l\'utilisateur trouvé',
  })
  @ApiResponse({ status: 404, description: 'Utilisateur non trouvé' })
  async findOne(@Param('id') id: string): Promise<Partial<User> | null> {
    const user = await this.usersService.findOne(id);
    if (!user) return null;

    const { hashedRefreshToken, ...result } = user;
    return result;
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour un utilisateur' })
  @ApiResponse({
    status: 200,
    description: 'L\'utilisateur a été mis à jour avec succès',
  })
  @ApiResponse({ status: 404, description: 'Utilisateur non trouvé' })
  async update(
    @Param('id') id: string,
    @Body() data: {
      firstName?: string;
      lastName?: string;
      email?: string;
      did?: string;
      didType?: string;
      dateOfBirth?: string;
      motherName?: string;
      fatherName?: string;
      placeOfBirth?: string;
      familyRole?: string;
      publicTree?: boolean;
      shareData?: boolean;
    },
  ): Promise<Partial<User>> {
    const user = await this.usersService.update(id, data);
    const { hashedRefreshToken, ...result } = user;
    return result;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer un utilisateur' })
  @ApiResponse({
    status: 200,
    description: 'L\'utilisateur a été supprimé avec succès',
  })
  @ApiResponse({ status: 404, description: 'Utilisateur non trouvé' })
  async remove(@Param('id') id: string): Promise<Partial<User>> {
    const user = await this.usersService.remove(id);
    const { hashedRefreshToken, ...result } = user;
    return result;
  }
}