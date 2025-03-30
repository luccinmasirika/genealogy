import { Injectable, ExecutionContext, SetMetadata } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';

// Define a constant for the metadata key
export const IS_PUBLIC_KEY = 'isPublic';

// Create a decorator that sets metadata
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // Check if the route is marked as public using the reflector
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // List of routes that should be public (can be accessed without authentication)
    const publicRoutes = [
      // Auth routes
      '/auth/did-auth',
      '/auth/register',
      '/auth/login',
      '/auth/debug-auth',
      '/auth/test-auth',
      // Swagger docs
      '/docs',
      '/docs-json',
      '/docs/swagger-ui',
      // Root path
      '/',
    ];

    const request = context.switchToHttp().getRequest();
    const path = request.route?.path || request.url;

    // Allow access if the route is marked as public with the @Public() decorator
    if (isPublic) {
      return true;
    }

    // Allow access if the route is in the publicRoutes list
    for (const publicRoute of publicRoutes) {
      if (path === publicRoute || path.startsWith(publicRoute)) {
        return true;
      }
    }

    // For all other routes, require authentication
    return super.canActivate(context);
  }
}