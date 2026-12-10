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
      'Read-only list of accounts sorted by username. Available to any authenticated user; registration is handled by the auth API.',
  })
  @ApiOkResponse({
    type: [UserResponseDto],
    description: 'All users, without password hashes',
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
