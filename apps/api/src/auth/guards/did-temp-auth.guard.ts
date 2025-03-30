import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class DidTempAuthGuard implements CanActivate {
  private readonly logger = new Logger(DidTempAuthGuard.name);

  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    this.logger.log('=== DID TEMP AUTH GUARD CALLED ===');

    const request = context.switchToHttp().getRequest();
    this.logger.log(`Request: ${request.method} ${request.url}`);

    // Log headers (masked for security)
    const headers = { ...request.headers };
    if (headers.authorization) {
      headers.authorization = headers.authorization.substring(0, 15) + '...';
    }
    this.logger.log(`Headers: ${JSON.stringify(headers)}`);

    const token = this.extractTokenFromHeader(request);
    this.logger.log(`Token present: ${!!token}`);

    if (token) {
      this.logger.log(`Token length: ${token.length}`);
      this.logger.log(`Token first 10 chars: ${token.substring(0, 10)}...`);
    }

    if (!token) {
      this.logger.warn('Authorization token missing');
      throw new UnauthorizedException('Token d\'authentification manquant');
    }

    try {
      this.logger.log('Verifying token...');
      this.logger.log(`JWT secret present: ${!!process.env.JWT_ACCESS_SECRET}`);

      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_ACCESS_SECRET || 'your-secret-key',
      });

      this.logger.log(`Token payload: ${JSON.stringify({
        sub: payload.sub,
        did: payload.did,
        email: payload.email ? '[PRESENT]' : '[MISSING]',
        isTemporary: payload.isTemporary
      })}`);

      // Ensure the DID from the token matches the DID in the URL param
      const didParam = request.params.did;
      this.logger.log(`DID from params: ${didParam}`);
      this.logger.log(`DID from token: ${payload.did}`);

      if (didParam && didParam !== payload.did) {
        this.logger.warn(`DID mismatch - param: ${didParam}, token: ${payload.did}`);
        throw new UnauthorizedException('Le DID dans le token ne correspond pas au DID fourni');
      }

      // Make payload available in request
      request['user'] = payload;

      // Log success
      this.logger.log(`DID authenticated successfully: ${payload.did}`);

      return true;
    } catch (error) {
      this.logger.error(`Authentication error: ${error.message}`);
      this.logger.error(`Error name: ${error.name}`);
      this.logger.error(`Error stack: ${error.stack}`);

      throw new UnauthorizedException('Token d\'authentification invalide');
    }
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const authHeader = request.headers.authorization;
    this.logger.log(`Authorization header: ${authHeader ? (authHeader.substring(0, 15) + '...') : 'undefined'}`);

    const [type, token] = authHeader?.split(' ') ?? [];
    this.logger.log(`Auth type: ${type || 'none'}`);

    return type === 'Bearer' ? token : undefined;
  }
}