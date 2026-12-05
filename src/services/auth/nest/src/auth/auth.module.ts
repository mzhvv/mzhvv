import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { SessionRepository } from './repositories/session.repository.js';
import { TokenService } from './services/token.service.js';

@Module({
  imports: [
    // No default secret: every sign/verify call passes the secret explicitly,
    // which keeps the access and refresh token domains separate.
    JwtModule.register({ global: true }),
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, TokenService, SessionRepository],
  exports: [TokenService, SessionRepository],
})
export class AuthModule {}
