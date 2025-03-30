import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class DidAuthDto {
  @ApiProperty({ example: 'did:ion:123...abc', description: 'Decentralized Identifier (DID)', required: true })
  @IsString()
  @IsNotEmpty()
  did: string;

  @ApiProperty({ example: 'signed_message_proof', description: 'Preuve de possession du DID', required: true })
  @IsString()
  @IsNotEmpty()
  didProof: string;
}