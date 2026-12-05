import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { Role } from '../generated/prisma/client.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { ErrorResponseDto } from '../common/dto/error-response.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@ApiBearerAuth('access-token')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'List users',
    description:
      'Read-only list of seeded accounts sorted by username. Requires the ADMIN role; user creation and deletion are intentionally not exposed.',
  })
  @ApiOkResponse({
    type: [UserResponseDto],
    description: 'All seeded users, without password hashes',
  })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Missing, invalid, expired access token, or inactive session',
  })
  @ApiForbiddenResponse({
    type: ErrorResponseDto,
    description: 'Authenticated user is not an ADMIN',
  })
  async list(): Promise<UserResponseDto[]> {
    const users = await this.users.list();
    return users.map((user) => UserResponseDto.from(user));
  }
}
