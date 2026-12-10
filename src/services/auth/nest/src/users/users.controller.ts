import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { ErrorResponseDto } from '../common/dto/error-response.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@ApiBearerAuth('access-token')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @ApiOperation({
    summary: 'List users',
    description:
      'Read-only list of seeded accounts sorted by username. Available to any authenticated user; user creation and deletion are intentionally not exposed.',
  })
  @ApiOkResponse({
    type: [UserResponseDto],
    description: 'All seeded users, without password hashes',
  })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Missing, invalid, expired access token, or inactive session',
  })
  async list(): Promise<UserResponseDto[]> {
    const users = await this.users.list();
    return users.map((user) => UserResponseDto.from(user));
  }
}
