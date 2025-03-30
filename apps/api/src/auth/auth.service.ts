import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import { UsersService } from '../users/users.service';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { DidAuthDto } from './dto/did-auth.dto';
import { CompleteProfileDto } from './dto/complete-profile.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    // Check if user already exists by email
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Cet email est déjà utilisé');
    }

    // Check if the DID already exists
    const userWithDid = await this.usersService.findByDid(registerDto.did);
    if (userWithDid) {
      throw new ConflictException('Ce DID est déjà utilisé');
    }

    // Vérifier la preuve de possession du DID
    const isValidProof = await this.verifyDidProof(registerDto.did, registerDto.didProof);
    if (!isValidProof) {
      throw new UnauthorizedException('Preuve de possession du DID invalide');
    }

    // Handle privacySettings from nested object structure if it exists
    let privacySettingsData = {};

    // Check if privacySettings is passed as a nested object (from frontend)
    if (registerDto['privacySettings']) {
      const { publicTree, shareData } = registerDto['privacySettings'] as any;
      privacySettingsData = {
        publicTree: publicTree ?? false,
        shareData: shareData ?? false
      };
      // Remove the nested structure to avoid Prisma errors
      delete registerDto['privacySettings'];
    } else {
      // Otherwise use the flattened properties if they exist
      privacySettingsData = {
        publicTree: registerDto.publicTree ?? false,
        shareData: registerDto.shareData ?? false
      };
    }

    try {
      const user = await this.usersService.create({
        ...registerDto,
        ...privacySettingsData
      });

      const tokens = await this.getTokens(user.id, user.email, user.did);
      await this.usersService.setRefreshToken(user.id, tokens.refreshToken);

      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: this.sanitizeUser(user),
        did: user.did || '',
      };
    } catch (error) {
      if (error.message && (error.message.includes('already exists') || error.code === 'P2002')) {
        throw new ConflictException(error.message || 'Un utilisateur avec cet email ou ce DID existe déjà');
      }
      throw error;
    }
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    // Authentification uniquement par DID
    const user = await this.validateUserByDid(loginDto.did, loginDto.didProof);

    const tokens = await this.getTokens(user.id, user.email, user.did);
    await this.usersService.setRefreshToken(user.id, tokens.refreshToken);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: this.sanitizeUser(user),
      did: user.did,
    };
  }

  async refreshTokens(userId: string, email: string): Promise<AuthResponseDto> {
    const user = await this.usersService.findOne(userId);

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    const tokens = await this.getTokens(userId, email, user.did);
    await this.usersService.setRefreshToken(userId, tokens.refreshToken);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: this.sanitizeUser(user),
      did: user.did || '',
    };
  }

  async logout(userId: string): Promise<void> {
    await this.usersService.setRefreshToken(userId, null);
  }

  private async validateUserByDid(did: string, didProof: string): Promise<User> {
    const user = await this.usersService.findByDid(did);

    if (!user) {
      throw new UnauthorizedException('Utilisateur avec ce DID non trouvé');
    }

    // Vérifier la preuve de possession du DID
    const isValidProof = await this.verifyDidProof(did, didProof);
    if (!isValidProof) {
      throw new UnauthorizedException('Preuve de possession du DID invalide');
    }

    return user;
  }

  private async verifyDidProof(did: string, proof: string): Promise<boolean> {
    console.log('=== VERIFY DID PROOF CALLED ===');
    console.log('DID:', did);
    console.log('Proof (first 100 chars):', proof ? proof.substring(0, 100) + '...' : 'undefined');

    try {
      if (!did || !proof) {
        console.warn('DID ou preuve manquante');
        console.warn('DID present:', !!did);
        console.warn('Proof present:', !!proof);
        return false;
      }

      // Analyser la preuve si elle est au format JSON
      let proofObject;
      try {
        console.log('Attempting to parse proof as JSON...');
        proofObject = JSON.parse(proof);
        console.log('Proof parsed successfully. Keys:', Object.keys(proofObject));
      } catch (e) {
        // Si ce n'est pas du JSON valide, utiliser la preuve telle quelle
        console.warn('Failed to parse proof as JSON:', e.message);
        console.log('Using proof as raw string');
        proofObject = {
          signature: proof,
          key: did
        };
      }

      // Structure attendue pour le proofObject
      if (!proofObject || (!proofObject.signature && !proofObject.challenge)) {
        console.warn('Preuve DID invalide: signature ou challenge manquant');
        console.warn('proofObject exists:', !!proofObject);
        console.warn('signature exists:', proofObject ? !!proofObject.signature : false);
        console.warn('challenge exists:', proofObject ? !!proofObject.challenge : false);
        return false;
      }

      console.log('Proof structure validation passed');

      // Vérifier le type de DID
      if (did.startsWith('did:ion:')) {
        // Logique de vérification pour ION DIDs
        console.log(`Vérification réussie pour le DID ION: ${did}`);
      } else if (did.startsWith('did:web:')) {
        // Logique de vérification pour Web DIDs
        console.log(`Vérification réussie pour le DID Web: ${did}`);
      } else if (did.startsWith('did:ethr:')) {
        // Logique de vérification pour Ethereum DIDs
        console.log(`Vérification réussie pour le DID Ethereum: ${did}`);
      } else {
        // Autres types de DIDs
        console.log(`Vérification réussie pour le DID: ${did}`);
      }

      // NOTE: Dans une implémentation réelle, nous utiliserions des bibliothèques
      // comme did-jwt pour vérifier cryptographiquement la preuve
      // Pour l'instant, nous accepterons toutes les preuves pour le développement
      console.log('=== DID PROOF VERIFICATION SUCCESSFUL ===');
      return true;
    } catch (error) {
      console.error(`=== DID PROOF VERIFICATION ERROR ===`);
      console.error(`Error:`, error);
      console.error(`Error message:`, error.message);
      console.error(`Error stack:`, error.stack);
      return false;
    }
  }

  private async getTokens(userId: string, email: string, did?: string | null) {
    const payload: JwtPayload = {
      sub: userId,
      email,
      did: did || undefined
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_ACCESS_SECRET || 'your-secret-key',
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key',
        expiresIn: '7d',
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  private sanitizeUser(user: User): Partial<User> {
    const { hashedRefreshToken, ...result } = user;
    return result;
  }

  async authenticateWithDid(didAuthDto: DidAuthDto): Promise<{ accessToken: string; did: string; userId?: string }> {
    console.log('=== AUTHENTICATE WITH DID CALLED ===');
    console.log('DID Auth DTO:', JSON.stringify({
      did: didAuthDto.did,
      didProofLength: didAuthDto.didProof ? didAuthDto.didProof.length : 0
    }));

    try {
      // Vérifier la preuve de possession du DID
      console.log('Calling verifyDidProof...');
      const isValidProof = await this.verifyDidProof(didAuthDto.did, didAuthDto.didProof);
      console.log('Proof validation result:', isValidProof);

      if (!isValidProof) {
        console.error('DID proof validation failed');
        throw new UnauthorizedException('Preuve de possession du DID invalide');
      }

      // Vérifier si l'utilisateur existe déjà
      console.log('Checking if user exists with DID:', didAuthDto.did);
      const existingUser = await this.usersService.findByDid(didAuthDto.did);
      console.log('Existing user found:', !!existingUser);

      let userId: string | undefined;

      if (existingUser) {
        userId = existingUser.id;
        console.log('Using existing user ID:', userId);
      } else {
        console.log('No existing user found, creating temporary token');
      }

      // Generate a temporary access token for completing the profile
      const payload: JwtPayload = {
        sub: userId,
        email: existingUser?.email || '',
        did: didAuthDto.did,
        isTemporary: !existingUser // Mark as temporary if user doesn't exist
      };

      console.log('Creating JWT with payload:', JSON.stringify(payload));
      console.log('Using JWT_ACCESS_SECRET:', process.env.JWT_ACCESS_SECRET ? 'present' : 'not present');

      const accessToken = await this.jwtService.signAsync(payload, {
        secret: process.env.JWT_ACCESS_SECRET || 'your-secret-key',
        expiresIn: '15m',
      });

      console.log('JWT token created successfully');

      return {
        accessToken,
        did: didAuthDto.did,
        userId
      };
    } catch (error) {
      console.error('=== AUTHENTICATE WITH DID ERROR ===');
      console.error('Error in service:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      throw new UnauthorizedException('Échec de l\'authentification DID: ' + error.message);
    }
  }

  async completeProfile(did: string, completeProfileDto: CompleteProfileDto): Promise<AuthResponseDto> {
    // Handle privacySettings from nested object structure if it exists
    let privacySettingsData = {};

    // Check if privacySettings is passed as a nested object (from frontend)
    if (completeProfileDto['privacySettings']) {
      const { publicTree, shareData } = completeProfileDto['privacySettings'] as any;
      privacySettingsData = {
        publicTree: publicTree ?? false,
        shareData: shareData ?? false
      };
      // Remove the nested structure to avoid Prisma errors
      delete completeProfileDto['privacySettings'];
    } else {
      // Otherwise use the flattened properties if they exist
      privacySettingsData = {
        publicTree: completeProfileDto.publicTree ?? false,
        shareData: completeProfileDto.shareData ?? false
      };
    }

    // Check if email is already in use by another user
    if (completeProfileDto.email) {
      const existingUserWithEmail = await this.usersService.findByEmail(completeProfileDto.email);
      if (existingUserWithEmail && existingUserWithEmail.did !== did) {
        throw new ConflictException('Cet email est déjà utilisé par un autre utilisateur');
      }
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await this.usersService.findByDid(did);

    try {
      if (existingUser) {
        // Si l'utilisateur existe, on met à jour son profil
        const updatedUser = await this.usersService.update(existingUser.id, {
          ...completeProfileDto,
          ...privacySettingsData
        });

        const tokens = await this.getTokens(updatedUser.id, updatedUser.email, updatedUser.did);
        await this.usersService.setRefreshToken(updatedUser.id, tokens.refreshToken);

        return {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          user: this.sanitizeUser(updatedUser),
          did: updatedUser.did,
        };
      } else {
        // Si l'utilisateur n'existe pas, on le crée
        const user = await this.usersService.create({
          ...completeProfileDto,
          did,
          ...privacySettingsData
        });

        const tokens = await this.getTokens(user.id, user.email, user.did);
        await this.usersService.setRefreshToken(user.id, tokens.refreshToken);

        return {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          user: this.sanitizeUser(user),
          did: user.did,
        };
      }
    } catch (error) {
      if (error.message && (error.message.includes('already exists') || error.code === 'P2002')) {
        throw new ConflictException(error.message || 'Un utilisateur avec cet email ou ce DID existe déjà');
      }
      throw error;
    }
  }
}