import { ApiProperty } from '@nestjs/swagger';

import type { AuthResult } from '../types/auth-result.js';
import { UserResponseDto } from '../../users/dto/user-response.dto.js';

export class AuthResponseDto {
  @ApiProperty({ description: 'Short-lived JWT for the Authorization header' })
  accessToken!: string;

  @ApiProperty({ description: 'Long-lived JWT used only by /api/auth/refresh' })
  refreshToken!: string;

  @ApiProperty({ example: 'Bearer' })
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
