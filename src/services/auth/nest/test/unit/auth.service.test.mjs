import assert from 'node:assert/strict';
import { before, beforeEach, describe, it } from 'node:test';

import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { compare, hash } from 'bcryptjs';

import { AuthService } from '../../dist/auth/auth.service.js';
import { SessionRepository } from '../../dist/auth/repositories/session.repository.js';
import { TokenService } from '../../dist/auth/services/token.service.js';
import { AppConfig } from '../../dist/config/app-config.service.js';
import { UsersService } from '../../dist/users/users.service.js';

const PASSWORD = 'Admin#2026';
const META = { ipAddress: '127.0.0.1', userAgent: 'node-test' };

/** Minimal async mock with call tracking (no jest dependency). */
function fn(impl = async () => undefined) {
  const mock = async (...args) => {
    mock.calls.push(args);
    return impl(...args);
  };
  mock.calls = [];
  return mock;
}

let passwordHash;
let baseUser;
let publicUser;

before(async () => {
  passwordHash = await hash(PASSWORD, 4);
  baseUser = {
    id: 'user-1',
    username: 'admin',
    email: 'admin@example.com',
    displayName: 'Administrator',
    role: 'ADMIN',
    isActive: true,
    lastLoginAt: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    passwordHash,
  };
  publicUser = {
    id: baseUser.id,
    username: baseUser.username,
    email: baseUser.email,
    displayName: baseUser.displayName,
    role: baseUser.role,
    isActive: baseUser.isActive,
    lastLoginAt: baseUser.lastLoginAt,
    createdAt: baseUser.createdAt,
    updatedAt: baseUser.updatedAt,
  };
});

describe('AuthService (unit, mocked repositories)', () => {
  let service;
  let users;
  let sessions;
  let tokens;

  beforeEach(async () => {
    users = {
      findForAuth: fn(async () => null),
      create: fn(),
      findById: fn(async () => null),
      toPublicUser: (user) => ({
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        isActive: user.isActive,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      }),
    };

    sessions = {
      createWithLogin: fn(),
      findByIdWithUser: fn(async () => null),
      rotate: fn(async () => true),
      revoke: fn(),
      revokeAllForUser: fn(),
      revokeForUser: fn(),
    };

    tokens = {
      issuePair: fn(async () => ({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        tokenType: 'Bearer',
        expiresIn: 900,
      })),
      verifyRefresh: fn(),
      hashToken: () => 'hashed-token',
      matchesHash: () => true,
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: AppConfig, useValue: { refreshTtlSeconds: 3600, bcryptRounds: 4 } },
        { provide: UsersService, useValue: users },
        { provide: SessionRepository, useValue: sessions },
        { provide: TokenService, useValue: tokens },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  it('authenticates valid credentials and persists the session', async () => {
    users.findForAuth = fn(async () => baseUser);

    const result = await service.login({ login: 'admin', password: PASSWORD }, META);

    assert.equal(result.accessToken, 'access-token');
    assert.equal(result.refreshToken, 'refresh-token');
    assert.equal(result.user.username, 'admin');
    assert.equal(result.user.passwordHash, undefined);
    assert.equal(sessions.createWithLogin.calls.length, 1);
    assert.equal(tokens.issuePair.calls.length, 1);
  });

  it('rejects a wrong password without creating a session', async () => {
    users.findForAuth = fn(async () => baseUser);

    await assert.rejects(
      service.login({ login: 'admin', password: 'wrong-password' }, META),
      UnauthorizedException,
    );

    assert.equal(sessions.createWithLogin.calls.length, 0);
  });

  it('rejects an unknown login', async () => {
    users.findForAuth = fn(async () => null);

    await assert.rejects(
      service.login({ login: 'nobody', password: PASSWORD }, META),
      UnauthorizedException,
    );
  });

  it('rejects a disabled account', async () => {
    users.findForAuth = fn(async () => ({ ...baseUser, isActive: false }));

    await assert.rejects(
      service.login({ login: 'admin', password: PASSWORD }, META),
      UnauthorizedException,
    );
  });

  it('registers a regular user with a hashed password and creates a session', async () => {
    const newUser = {
      ...publicUser,
      id: 'new-user',
      username: 'new-user',
      email: 'new@example.com',
      role: 'USER',
    };
    users.create = fn(async () => newUser);

    const result = await service.register(
      { username: ' New-User ', email: 'New@Example.com ', password: PASSWORD },
      META,
    );

    assert.equal(users.create.calls[0][0].username, 'new-user');
    assert.equal(users.create.calls[0][0].email, 'new@example.com');
    assert.equal(await compare(PASSWORD, users.create.calls[0][0].passwordHash), true);
    assert.equal(result.user.role, 'USER');
    assert.equal(result.user.passwordHash, undefined);
    assert.equal(sessions.createWithLogin.calls.length, 1);
    assert.equal(tokens.issuePair.calls.length, 1);
  });

  it('revokes the whole family when a rotated refresh token is reused', async () => {
    tokens.verifyRefresh = fn(async () => ({ sub: 'user-1', sid: 'session-1', typ: 'refresh' }));
    sessions.findByIdWithUser = fn(async () => ({
      id: 'session-1',
      userId: 'user-1',
      refreshTokenHash: 'hashed-token',
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: new Date(),
      user: { id: 'user-1', username: 'admin', role: 'ADMIN', isActive: true },
    }));

    await assert.rejects(service.refresh('refresh-token', META), UnauthorizedException);
    assert.equal(sessions.revokeAllForUser.calls.length, 1);
  });

  it('rotates an active refresh session exactly once', async () => {
    tokens.verifyRefresh = fn(async () => ({ sub: 'user-1', sid: 'session-1', typ: 'refresh' }));
    sessions.findByIdWithUser = fn(async () => ({
      id: 'session-1',
      userId: 'user-1',
      refreshTokenHash: 'hashed-token',
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
      user: { id: 'user-1', username: 'admin', role: 'ADMIN', isActive: true },
    }));
    users.findById = fn(async () => publicUser);
    sessions.rotate = fn(async () => true);

    const result = await service.refresh('refresh-token', META);

    assert.equal(result.user.username, 'admin');
    assert.equal(sessions.rotate.calls.length, 1);
    assert.equal(sessions.rotate.calls[0][0], 'session-1');
  });

  it('revokes the current session on logout', async () => {
    await service.logout({
      id: 'user-1',
      username: 'admin',
      role: 'ADMIN',
      sessionId: 'session-1',
    });

    assert.deepEqual(sessions.revokeForUser.calls[0], ['session-1', 'user-1']);
  });
});

describe('UsersService (registration conflicts)', () => {
  it('maps database uniqueness violations to a conflict response', async () => {
    const duplicateError = new Error('Unique constraint violation');
    duplicateError.code = 'P2002';
    const service = new UsersService({
      create: fn(async () => {
        throw duplicateError;
      }),
    });

    await assert.rejects(
      service.create({
        username: 'existing',
        email: 'existing@example.com',
        passwordHash: 'hashed',
      }),
      ConflictException,
    );
  });
});
