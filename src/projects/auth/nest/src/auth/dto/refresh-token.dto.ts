import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({
    description: 'Refresh token issued by /api/auth/login or /api/auth/refresh',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(4096)
  refreshToken!: string;
}
