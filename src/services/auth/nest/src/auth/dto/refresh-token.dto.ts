import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({
    description: 'Refresh token issued by /api/v1/auth/login or /api/v1/auth/refresh',
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NmZmNjQzMi1iYWI2LTRjYzgtODg4ZS00ZTU0NGMzZjA3MjMiLCJzaWQiOiI2OGIwNmMyYy1kZmEzLTQzMWQtOTZjZS1mMTI4NTEzODIyODciLCJ0eXAiOiJyZWZyZXNoIiwiaWF0IjoxNzk2MTc1MjMzLCJleHAiOjE3OTY3ODAwMzN9.signature',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(4096)
  refreshToken!: string;
}
