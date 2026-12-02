import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';

import { Public } from '../common/decorators/public.decorator.js';
import { AuthService } from './auth.service.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import type { RequestMetadata } from './types/auth-result.js';
import type { AuthenticatedUser } from './types/authenticated-user.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in with a username or email' })
  @ApiOkResponse({ type: AuthResponseDto })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials or disabled account' })
  async login(@Body() dto: LoginDto, @Req() request: Request): Promise<AuthResponseDto> {
    const result = await this.auth.login(dto, this.getMetadata(request));
    return AuthResponseDto.from(result);
  }

  @Public()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate a refresh token and issue a new token pair' })
  @ApiOkResponse({ type: AuthResponseDto })
  @ApiUnauthorizedResponse({ description: 'Invalid, expired, or already used refresh token' })
  async refresh(@Body() dto: RefreshTokenDto, @Req() request: Request): Promise<AuthResponseDto> {
    const result = await this.auth.refresh(dto.refreshToken, this.getMetadata(request));
    return AuthResponseDto.from(result);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke the session behind the current access token' })
  @ApiNoContentResponse({ description: 'Session revoked (idempotent)' })
  async logout(@CurrentUser() user: AuthenticatedUser): Promise<void> {
    await this.auth.logout(user);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Current authenticated user' })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiUnauthorizedResponse({ description: 'Missing, invalid, or expired access token' })
  async me(@CurrentUser() user: AuthenticatedUser): Promise<UserResponseDto> {
    const currentUser = await this.auth.me(user.id);
    return UserResponseDto.from(currentUser);
  }

  private getMetadata(request: Request): RequestMetadata {
    const userAgent = request.headers['user-agent'];

    return {
      ipAddress: request.ip ? request.ip.slice(0, 64) : null,
      userAgent: typeof userAgent === 'string' ? userAgent.slice(0, 255) : null,
    };
  }
}
