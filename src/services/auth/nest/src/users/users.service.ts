import { ConflictException, Injectable } from '@nestjs/common';

import type { PublicUser, UserWithPassword } from './user.types.js';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
  constructor(private readonly users: UsersRepository) {}

  findForAuth(login: string): Promise<UserWithPassword | null> {
    return this.users.findByLogin(login);
  }

  async create(data: {
    username: string;
    email: string;
    passwordHash: string;
  }): Promise<PublicUser> {
    try {
      return await this.users.create(data);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Username or email is already in use');
      }

      throw error;
    }
  }

  findById(id: string): Promise<PublicUser | null> {
    return this.users.findById(id);
  }

  list(): Promise<PublicUser[]> {
    return this.users.findAll();
  }

  toPublicUser(user: PublicUser): PublicUser {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
