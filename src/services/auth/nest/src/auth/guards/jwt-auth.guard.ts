import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator.js';
import { SessionRepository } from '../repositories/session.repository.js';
import { TokenService } from '../services/token.service.js';
import type { AuthenticatedRequest } from '../types/authenticated-user.js';
import { extractBearerToken } from '../utils/extract-bearer-token.js';

/**
 * Global authentication guard. Every route is protected unless it is marked
 * with @Public().
 *
 * The token itself only proves who the session belongs to. The session and the
 * user are loaded on every request, so revoking a session (logout, refresh
 * rotation, theft detection) or disabling an account takes effect immediately.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: TokenService,
    private readonly sessions: SessionRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractBearerToken(request.headers.authorization);

    if (!token) {
      throw new UnauthorizedException('Missing bearer token');
    }

    const payload = await this.tokens.verifyAccess(token);
    const session = await this.sessions.findActiveBySessionAndUser(payload.sid, payload.sub);

    if (!session || !session.user.isActive) {
      throw new UnauthorizedException('Session is not active');
    }

    request.user = {
      id: session.user.id,
      username: session.user.username,
      role: session.user.role,
      sessionId: session.id,
    };

    return true;
  }
}
