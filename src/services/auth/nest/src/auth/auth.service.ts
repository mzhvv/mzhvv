import { randomUUID } from 'node:crypto';

import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { compare, hash } from 'bcryptjs';

import { AppConfig } from '../config/app-config.service.js';
import type { PublicUser } from '../users/user.types.js';
import { UsersService } from '../users/users.service.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import { SessionRepository } from './repositories/session.repository.js';
import { TokenService } from './services/token.service.js';
import type { AuthResult, RequestMetadata } from './types/auth-result.js';
import type { AuthenticatedUser } from './types/authenticated-user.js';

/**
 * A real bcrypt hash of a throwaway value. Compared against when the login
 * does not exist, so a missing account costs the same time as a wrong password
 * and does not leak account existence through timing.
 */
const DUMMY_PASSWORD_HASH = '$2b$12$L0lVtMbEVgV0DkcMdQ8kZOKQ84LiOKb7cy4eaA7SXUBH1J0aNzeKe';

/**
 * Authentication flows. Token mechanics live in TokenService, persistence in
 * SessionRepository/UsersRepository, so this service only orchestrates.
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly config: AppConfig,
    private readonly users: UsersService,
    private readonly sessions: SessionRepository,
    private readonly tokens: TokenService,
  ) {}

  async login(dto: LoginDto, meta: RequestMetadata): Promise<AuthResult> {
    const user = await this.users.findForAuth(dto.login);
    const passwordMatches = await compare(dto.password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);

    if (!user || !passwordMatches || !user.isActive) {
      this.logger.warn(`Failed login attempt from ${meta.ipAddress ?? 'unknown ip'}`);
      throw new UnauthorizedException('Invalid username/email or password');
    }

    return this.createSession(this.users.toPublicUser(user), meta);
  }

  async register(dto: RegisterDto, meta: RequestMetadata): Promise<AuthResult> {
    const user = await this.users.create({
      username: dto.username.trim().toLowerCase(),
      email: dto.email.trim().toLowerCase(),
      passwordHash: await hash(dto.password, this.config.bcryptRounds),
    });

    return this.createSession(user, meta);
  }

  private async createSession(user: PublicUser, meta: RequestMetadata): Promise<AuthResult> {
    const now = new Date();
    const sessionId = randomUUID();
    const pair = await this.tokens.issuePair(user.id, sessionId);

    await this.sessions.createWithLogin(
      {
        id: sessionId,
        userId: user.id,
        refreshTokenHash: this.tokens.hashToken(pair.refreshToken),
        expiresAt: new Date(now.getTime() + this.config.refreshTtlSeconds * 1000),
        userAgent: meta.userAgent,
        ipAddress: meta.ipAddress,
      },
      now,
    );

    return {
      ...pair,
      user: { ...user, lastLoginAt: now },
    };
  }

  async refresh(refreshToken: string, meta: RequestMetadata): Promise<AuthResult> {
    const payload = await this.tokens.verifyRefresh(refreshToken);
    const session = await this.sessions.findByIdWithUser(payload.sid);

    if (!session || session.userId !== payload.sub) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Reuse of an already rotated token is treated as theft: kill the family.
    if (session.revokedAt) {
      await this.sessions.revokeAllForUser(payload.sub);
      this.logger.warn(`Inactive refresh token presented for user ${payload.sub}`);
      throw new UnauthorizedException('Refresh token has been revoked');
    }

    if (session.expiresAt.getTime() <= Date.now()) {
      await this.sessions.revoke(session.id);
      throw new UnauthorizedException('Refresh token has expired');
    }

    if (!this.tokens.matchesHash(refreshToken, session.refreshTokenHash)) {
      await this.sessions.revokeAllForUser(payload.sub);
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.users.findById(session.user.id);

    if (!user || !user.isActive) {
      await this.sessions.revokeAllForUser(payload.sub);
      throw new UnauthorizedException('Account is disabled');
    }

    const nextSessionId = randomUUID();
    const pair = await this.tokens.issuePair(user.id, nextSessionId);
    const rotated = await this.sessions.rotate(session.id, {
      id: nextSessionId,
      userId: user.id,
      refreshTokenHash: this.tokens.hashToken(pair.refreshToken),
      expiresAt: new Date(Date.now() + this.config.refreshTtlSeconds * 1000),
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    });

    if (!rotated) {
      await this.sessions.revokeAllForUser(payload.sub);
      throw new UnauthorizedException('Refresh token reuse detected');
    }

    return { ...pair, user };
  }

  async logout(user: AuthenticatedUser): Promise<void> {
    await this.sessions.revokeForUser(user.sessionId, user.id);
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.users.findById(userId);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Account is not available');
    }

    return user;
  }
}
