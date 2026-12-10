import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';

import { Public } from '../common/decorators/public.decorator.js';
import { ErrorResponseDto } from '../common/dto/error-response.dto.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import { AuthService } from './auth.service.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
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
  @ApiOperation({
    summary: 'Sign in',
    description:
      'Authenticates with a username or email. Returns a short-lived access token and a rotating refresh token.',
  })
  @ApiOkResponse({
    type: AuthResponseDto,
    description: 'Token pair and the authenticated user',
  })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
    description: 'Malformed JSON or validation error',
  })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Invalid credentials or disabled account',
  })
  @ApiTooManyRequestsResponse({
    type: ErrorResponseDto,
    description: 'Login rate limit exceeded (5 requests per minute per IP)',
  })
  async login(@Body() dto: LoginDto, @Req() request: Request): Promise<AuthResponseDto> {
    const result = await this.auth.login(dto, this.getMetadata(request));
    return AuthResponseDto.from(result);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Register',
    description:
      'Creates a regular user with a unique username and email, then returns an authenticated session.',
  })
  @ApiCreatedResponse({ type: AuthResponseDto, description: 'Created user and token pair' })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
    description: 'Malformed JSON or validation error',
  })
  @ApiConflictResponse({
    type: ErrorResponseDto,
    description: 'Username or email is already in use',
  })
  @ApiTooManyRequestsResponse({
    type: ErrorResponseDto,
    description: 'Registration rate limit exceeded (5 requests per minute per IP)',
  })
  async register(@Body() dto: RegisterDto, @Req() request: Request): Promise<AuthResponseDto> {
    const result = await this.auth.register(dto, this.getMetadata(request));
    return AuthResponseDto.from(result);
  }

  @Public()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Rotate refresh token',
    description:
      'Consumes the refresh token exactly once, revokes its session and returns a new token pair. Reusing an already consumed token revokes every session of that user.',
  })
  @ApiOkResponse({
    type: AuthResponseDto,
    description: 'New token pair and the user',
  })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
    description: 'Malformed JSON or validation error',
  })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Invalid, expired, revoked, or already used refresh token',
  })
  @ApiTooManyRequestsResponse({
    type: ErrorResponseDto,
    description: 'Refresh rate limit exceeded (20 requests per minute per IP)',
  })
  async refresh(@Body() dto: RefreshTokenDto, @Req() request: Request): Promise<AuthResponseDto> {
    const result = await this.auth.refresh(dto.refreshToken, this.getMetadata(request));
    return AuthResponseDto.from(result);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Sign out',
    description:
      'Revokes the session referenced by the access token. Its refresh token and access token stop working immediately.',
  })
  @ApiNoContentResponse({ description: 'Session revoked (idempotent)' })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Missing, invalid, expired, or already revoked access token',
  })
  async logout(@CurrentUser() user: AuthenticatedUser): Promise<void> {
    await this.auth.logout(user);
  }

  @Get('me')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Current user',
    description: 'Returns the profile of the authenticated user.',
  })
  @ApiOkResponse({ type: UserResponseDto, description: 'Authenticated user' })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Missing, invalid, expired access token, or inactive session',
  })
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
