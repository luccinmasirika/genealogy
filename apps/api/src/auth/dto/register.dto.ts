import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, IsDateString, IsBoolean } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'John', description: 'Prénom de l\'utilisateur' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe', description: 'Nom de famille de l\'utilisateur' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: 'user@example.com', description: 'Email de l\'utilisateur' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'did:ion:123...abc', description: 'Decentralized Identifier (DID)' })
  @IsString()
  @IsNotEmpty()
  did: string;

  @ApiProperty({ example: 'ION', description: 'Type de DID (ION, Web, etc.)', default: 'ION' })
  @IsString()
  @IsOptional()
  didType?: string;

  @ApiProperty({ example: 'signed_message_proof', description: 'Preuve de possession du DID' })
  @IsString()
  @IsNotEmpty()
  didProof: string;

  @ApiProperty({ example: '1990-01-01', description: 'Date de naissance de l\'utilisateur' })
  @IsDateString()
  @IsNotEmpty()
  dateOfBirth: string;

  @ApiProperty({ example: 'Jane Doe', description: 'Nom de la mère', required: false })
  @IsString()
  @IsOptional()
  motherName?: string;

  @ApiProperty({ example: 'Jack Doe', description: 'Nom du père', required: false })
  @IsString()
  @IsOptional()
  fatherName?: string;

  @ApiProperty({ example: 'New York', description: 'Lieu de naissance' })
  @IsString()
  @IsNotEmpty()
  placeOfBirth: string;

  @ApiProperty({ example: 'DID', description: 'Type d\'identité (DID)' })
  @IsString()
  @IsNotEmpty()
  typeOfIdentity: string;

  @ApiProperty({ example: 'parent', description: 'Rôle familial' })
  @IsString()
  @IsNotEmpty()
  familyRole: string;

  @ApiProperty({ example: false, description: 'Rendre l\'arbre généalogique public', default: false })
  @IsBoolean()
  @IsOptional()
  publicTree?: boolean;

  @ApiProperty({ example: false, description: 'Autoriser le partage des données', default: false })
  @IsBoolean()
  @IsOptional()
  shareData?: boolean;
}