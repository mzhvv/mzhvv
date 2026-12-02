import { Injectable } from '@nestjs/common';

import type { PublicUser, UserWithPassword } from './user.types.js';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
  constructor(private readonly users: UsersRepository) {}

  findForAuth(login: string): Promise<UserWithPassword | null> {
    return this.users.findByLogin(login);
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
