import { ApiProperty } from '@nestjs/swagger';
import { User } from '@prisma/client';

export class AuthResponseDto {
  @ApiProperty({ description: 'Token d\'accès JWT' })
  accessToken: string;

  @ApiProperty({ description: 'Token de rafraîchissement JWT' })
  refreshToken: string;

  @ApiProperty({
    example: {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'John Doe',
      email: 'user@example.com',
    },
    description: 'Informations de l\'utilisateur authentifié'
  })
  user: Partial<User>;

  @ApiProperty({ description: 'Decentralized Identifier (DID)' })
  did: string;
}