import { Injectable } from '@nestjs/common';

import type { Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';

export interface NewSession {
  id: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  userAgent: string | null;
  ipAddress: string | null;
}

export interface SessionWithUser {
  id: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  user: {
    id: string;
    username: string;
    role: Role;
    isActive: boolean;
  };
}

export interface ActiveSession {
  id: string;
  user: {
    id: string;
    username: string;
    role: Role;
    isActive: boolean;
  };
}

const SESSION_USER_SELECT = {
  id: true,
  userId: true,
  refreshTokenHash: true,
  expiresAt: true,
  revokedAt: true,
  user: {
    select: {
      id: true,
      username: true,
      role: true,
      isActive: true,
    },
  },
} as const;

/**
 * All session database access, including the rotation transaction. Keeping
 * Prisma here means AuthService can be unit-tested with a mock repository.
 */
@Injectable()
export class SessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createWithLogin(data: NewSession, loginAt: Date): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.session.create({ data }),
      this.prisma.user.update({
        where: { id: data.userId },
        data: { lastLoginAt: loginAt },
      }),
    ]);
  }

  async findByIdWithUser(id: string): Promise<SessionWithUser | null> {
    return this.prisma.session.findUnique({
      where: { id },
      select: SESSION_USER_SELECT,
    });
  }

  async findActiveBySessionAndUser(
    sessionId: string,
    userId: string,
  ): Promise<ActiveSession | null> {
    return this.prisma.session.findFirst({
      where: {
        id: sessionId,
        userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      select: {
        id: true,
        user: {
          select: {
            id: true,
            username: true,
            role: true,
            isActive: true,
          },
        },
      },
    });
  }

  /**
   * Atomically marks the old session as used and creates its replacement.
   * Returns false when another request already rotated the same token.
   */
  async rotate(currentSessionId: string, next: NewSession): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const revoked = await tx.session.updateMany({
        where: { id: currentSessionId, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      if (revoked.count !== 1) {
        return false;
      }

      await tx.session.create({ data: next });
      return true;
    });
  }

  async revoke(sessionId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeForUser(sessionId: string, userId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { id: sessionId, userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
