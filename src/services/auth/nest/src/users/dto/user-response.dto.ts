import { ApiProperty } from '@nestjs/swagger';

import { Role } from '../../generated/prisma/client.js';
import type { PublicUser } from '../user.types.js';

export class UserResponseDto {
  @ApiProperty({
    format: 'uuid',
    example: '86ff6432-bab6-4cc8-888e-4e544c3f0723',
    description: 'User id',
  })
  id!: string;

  @ApiProperty({ example: 'admin', description: 'Unique login name' })
  username!: string;

  @ApiProperty({ example: 'admin@example.com', format: 'email' })
  email!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Administrator',
    description: 'Optional human-readable name',
  })
  displayName!: string | null;

  @ApiProperty({ enum: Role, example: Role.ADMIN, description: 'ADMIN can list users' })
  role!: Role;

  @ApiProperty({ example: true, description: 'Disabled accounts cannot log in or refresh' })
  isActive!: boolean;

  @ApiProperty({
    type: String,
    format: 'date-time',
    nullable: true,
    example: '2026-12-02T01:33:53.849Z',
  })
  lastLoginAt!: Date | null;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-12-02T01:33:33.077Z' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-12-02T01:33:53.944Z' })
  updatedAt!: Date;

  /** Explicit mapping: only fields declared here can ever reach the client. */
  static from(user: PublicUser): UserResponseDto {
    const dto = new UserResponseDto();
    dto.id = user.id;
    dto.username = user.username;
    dto.email = user.email;
    dto.displayName = user.displayName;
    dto.role = user.role;
    dto.isActive = user.isActive;
    dto.lastLoginAt = user.lastLoginAt;
    dto.createdAt = user.createdAt;
    dto.updatedAt = user.updatedAt;
    return dto;
  }
}
