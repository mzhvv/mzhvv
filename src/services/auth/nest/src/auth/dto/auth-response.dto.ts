import { ApiProperty } from '@nestjs/swagger';

import type { AuthResult } from '../types/auth-result.js';
import { UserResponseDto } from '../../users/dto/user-response.dto.js';

export class AuthResponseDto {
  @ApiProperty({
    description: 'Short-lived JWT for the Authorization header',
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NmZmNjQzMi1iYWI2LTRjYzgtODg4ZS00ZTU0NGMzZjA3MjMiLCJzaWQiOiI2OGIwNmMyYy1kZmEzLTQzMWQtOTZjZS1mMTI4NTEzODIyODciLCJ0eXAiOiJhY2Nlc3MiLCJpYXQiOjE3OTYxNzUyMzMsImV4cCI6MTc5NjE3NjEzM30.signature',
  })
  accessToken!: string;

  @ApiProperty({
    description: 'Long-lived JWT used only by /api/v1/auth/refresh',
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NmZmNjQzMi1iYWI2LTRjYzgtODg4ZS00ZTU0NGMzZjA3MjMiLCJzaWQiOiI2OGIwNmMyYy1kZmEzLTQzMWQtOTZjZS1mMTI4NTEzODIyODciLCJ0eXAiOiJyZWZyZXNoIiwiaWF0IjoxNzk2MTc1MjMzLCJleHAiOjE3OTY3ODAwMzN9.signature',
  })
  refreshToken!: string;

  @ApiProperty({ example: 'Bearer', enum: ['Bearer'] })
  tokenType!: 'Bearer';

  @ApiProperty({ description: 'Access token lifetime in seconds', example: 900 })
  expiresIn!: number;

  @ApiProperty({ type: UserResponseDto })
  user!: UserResponseDto;

  static from(result: AuthResult): AuthResponseDto {
    const dto = new AuthResponseDto();
    dto.accessToken = result.accessToken;
    dto.refreshToken = result.refreshToken;
    dto.tokenType = result.tokenType;
    dto.expiresIn = result.expiresIn;
    dto.user = UserResponseDto.from(result.user);
    return dto;
  }
}
