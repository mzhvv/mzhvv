import { Injectable } from '@nestjs/common';

import { Role } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PUBLIC_USER_SELECT, type PublicUser, type UserWithPassword } from './user.types.js';

/**
 * Encapsulates all user queries. Prisma stays out of the domain services and
 * controllers, which keeps business logic testable with a mock repository.
 */
@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByLogin(login: string): Promise<UserWithPassword | null> {
    const normalized = login.trim().toLowerCase();

    if (!normalized) {
      return null;
    }

    return this.prisma.user.findFirst({
      where: {
        OR: [{ username: normalized }, { email: normalized }],
      },
    });
  }

  create(data: { username: string; email: string; passwordHash: string }): Promise<PublicUser> {
    return this.prisma.user.create({
      data: { ...data, role: Role.USER },
      select: PUBLIC_USER_SELECT,
    });
  }

  async findById(id: string): Promise<PublicUser | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: PUBLIC_USER_SELECT,
    });
  }

  async findAll(): Promise<PublicUser[]> {
    return this.prisma.user.findMany({
      select: PUBLIC_USER_SELECT,
      orderBy: { username: 'asc' },
    });
  }
}
