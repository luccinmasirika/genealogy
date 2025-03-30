import { Body, Controller, Post, Req, UseGuards, Get, Param } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthResponseDto } from './dto/auth-response.dto';
import { DidAuthDto } from './dto/did-auth.dto';
import { CompleteProfileDto } from './dto/complete-profile.dto';
import { DidTempAuthGuard } from './guards/did-temp-auth.guard';
import { Public } from './guards/jwt-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Créer un nouveau compte utilisateur avec DID' })
  @ApiResponse({
    status: 201,
    description: 'L\'utilisateur a été créé avec succès',
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Email ou DID déjà utilisé' })
  register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Se connecter avec un DID existant' })
  @ApiResponse({
    status: 200,
    description: 'Connexion réussie',
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 401, description: 'DID invalide ou non trouvé' })
  login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(loginDto);
  }

  @UseGuards(JwtRefreshGuard)
  @Get('refresh')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Rafraîchir le token d\'accès avec un refresh token' })
  @ApiResponse({
    status: 200,
    description: 'Token rafraîchi avec succès',
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Refresh token invalide' })
  refreshTokens(@Req() req): Promise<AuthResponseDto> {
    const user = req.user;
    return this.authService.refreshTokens(user.id, user.email);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Se déconnecter' })
  @ApiResponse({ status: 200, description: 'Déconnexion réussie' })
  async logout(@Req() req): Promise<{ message: string }> {
    await this.authService.logout(req.user.id);
    return { message: 'Déconnexion réussie' };
  }

  @Public()
  @Post('did-auth')
  @ApiOperation({ summary: 'Authentifier un utilisateur avec son DID et une preuve' })
  @ApiResponse({
    status: 200,
    description: 'Authentification réussie',
    schema: {
      properties: {
        accessToken: { type: 'string' },
        did: { type: 'string' },
        userId: { type: 'string', nullable: true }
      }
    }
  })
  @ApiResponse({ status: 401, description: 'DID ou preuve invalide' })
  authenticateWithDid(@Body() didAuthDto: DidAuthDto) {
    console.log('=== DID AUTH ENDPOINT CALLED ===');
    console.log('DID Auth Request Body:', JSON.stringify(didAuthDto));
    console.log('DID:', didAuthDto.did);
    console.log('DID Proof Type:', typeof didAuthDto.didProof);
    console.log('DID Proof Length:', didAuthDto.didProof ? didAuthDto.didProof.length : 0);

    try {
      return this.authService.authenticateWithDid(didAuthDto);
    } catch (error) {
      console.error('=== DID AUTH ERROR ===');
      console.error('Error in controller:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      throw error;
    }
  }

  @Public()
  @Post('debug-auth')
  @ApiOperation({ summary: 'Debug endpoint for authentication testing' })
  @ApiResponse({ status: 200, description: 'Debug info returned' })
  debugAuth(@Body() payload: any) {
    console.log('=== DEBUG AUTH ENDPOINT CALLED ===');
    console.log('Debug payload:', JSON.stringify(payload));

    try {
      // Try to parse proof if it exists
      if (payload.didProof) {
        try {
          const parsedProof = JSON.parse(payload.didProof);
          console.log('Parsed proof keys:', Object.keys(parsedProof));

          // Check for signature and other critical fields
          console.log('Has signature:', !!parsedProof.signature);
          console.log('Has challenge:', !!parsedProof.challenge);
        } catch (e) {
          console.log('Failed to parse proof:', e.message);
        }
      }

      // Return information that might help debug
      return {
        success: true,
        received: {
          did: payload.did,
          didProofType: typeof payload.didProof,
          didProofLength: payload.didProof ? payload.didProof.length : 0,
          timestamp: new Date().toISOString()
        },
        environment: {
          nodeEnv: process.env.NODE_ENV,
          hasJwtSecret: !!process.env.JWT_ACCESS_SECRET
        }
      };
    } catch (error) {
      console.error('Debug endpoint error:', error);
      return {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  @Public()
  @Post('test-auth')
  @ApiOperation({ summary: 'Simple test authentication endpoint' })
  @ApiResponse({ status: 200, description: 'Test authentication successful' })
  testAuth(@Body() payload: any) {
    console.log('=== TEST AUTH ENDPOINT CALLED ===');
    console.log('Test auth payload:', JSON.stringify(payload));

    // This endpoint always succeeds with a simple token
    const testToken = 'test_token_' + Date.now();

    return {
      success: true,
      message: 'Test authentication successful',
      accessToken: testToken,
      did: payload.did || 'test_did',
      userId: 'test_user_id'
    };
  }

  @Post('complete-profile/:did')
  @UseGuards(DidTempAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Compléter le profil utilisateur après authentification par DID' })
  @ApiResponse({
    status: 200,
    description: 'Profil complété avec succès',
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Non autorisé' })
  completeProfile(
    @Param('did') did: string,
    @Body() completeProfileDto: CompleteProfileDto
  ): Promise<AuthResponseDto> {
    return this.authService.completeProfile(did, completeProfileDto);
  }
}