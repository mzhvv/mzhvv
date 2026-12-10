import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, describe, it } from 'node:test';

import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../../dist/app.module.js';
import { configureApp } from '../../dist/bootstrap.js';

const adminPassword = process.env.SEED_ADMIN_PASSWORD;
const user1Password = process.env.SEED_USER1_PASSWORD;

if (!adminPassword || !user1Password) {
  throw new Error('SEED_ADMIN_PASSWORD and SEED_USER1_PASSWORD must be set; run via pnpm test:e2e');
}

let app;

function api() {
  return request(app.getHttpServer());
}

before(async () => {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  app = moduleRef.createNestApplication({ logger: false });
  configureApp(app, { swagger: false });
  await app.init();
});

after(async () => {
  await app.close();
});

describe('Auth API (e2e)', () => {
  let adminToken;
  let adminRefreshToken;
  let userToken;
  let userRefreshToken;

  it('reports a healthy database on the unversioned health endpoint', async () => {
    const response = await api().get('/api/health').expect(200);

    assert.equal(response.body.status, 'ok');
    assert.equal(response.body.database, 'up');
    assert.ok(response.headers['x-request-id']);
  });

  it('logs in the admin and exposes the profile and user list', async () => {
    const login = await api()
      .post('/api/v1/auth/login')
      .send({ login: 'admin', password: adminPassword })
      .expect(200);

    assert.equal(login.body.user.role, 'ADMIN');
    assert.ok(login.body.accessToken);
    assert.ok(login.body.refreshToken);

    adminToken = login.body.accessToken;
    adminRefreshToken = login.body.refreshToken;

    const me = await api()
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    assert.equal(me.body.username, 'admin');
    assert.equal(me.body.passwordHash, undefined);

    const users = await api()
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    assert.ok(Array.isArray(users.body));
    assert.ok(users.body.length >= 4);
    assert.ok(users.body.every((user) => user.passwordHash === undefined));
  });

  it('allows a regular user to read the user list', async () => {
    const login = await api()
      .post('/api/v1/auth/login')
      .send({ login: 'user1', password: user1Password })
      .expect(200);

    userToken = login.body.accessToken;
    userRefreshToken = login.body.refreshToken;

    const users = await api()
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    assert.ok(Array.isArray(users.body));
    assert.ok(users.body.length >= 4);
  });

  it('rejects a wrong password', async () => {
    await api()
      .post('/api/v1/auth/login')
      .send({ login: 'user1', password: 'definitely-not-the-password' })
      .expect(401);
  });

  it('validates the login payload', async () => {
    await api()
      .post('/api/v1/auth/login')
      .send({ login: 'user1', password: 'short', role: 'ADMIN' })
      .expect(400);
  });

  it('registers a USER account, returns an authenticated session and rejects duplicates', async () => {
    const unique = randomUUID();
    const username = `new-${unique.slice(0, 8)}`;
    const email = `${unique}@example.com`;
    const registration = await api()
      .post('/api/v1/auth/register')
      .send({ username, email, password: 'ValidPass#2026' })
      .expect(201);

    assert.equal(registration.body.user.username, username);
    assert.equal(registration.body.user.role, 'USER');
    assert.equal(registration.body.user.passwordHash, undefined);
    assert.ok(registration.body.accessToken);
    assert.ok(registration.body.refreshToken);

    const profile = await api()
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${registration.body.accessToken}`)
      .expect(200);
    assert.equal(profile.body.email, email);

    await api()
      .post('/api/v1/auth/register')
      .send({ username, email: `different-${email}`, password: 'ValidPass#2026' })
      .expect(409);
  });

  it('rotates refresh tokens and revokes the old session immediately', async () => {
    const rotated = await api()
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: adminRefreshToken })
      .expect(200);

    assert.notEqual(rotated.body.refreshToken, adminRefreshToken);

    await api().get('/api/v1/auth/me').set('Authorization', `Bearer ${adminToken}`).expect(401);

    await api().post('/api/v1/auth/refresh').send({ refreshToken: adminRefreshToken }).expect(401);

    await api()
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: rotated.body.refreshToken })
      .expect(401);
  });

  it('logs the user out and invalidates the refresh token', async () => {
    await api().post('/api/v1/auth/logout').set('Authorization', `Bearer ${userToken}`).expect(204);

    await api().post('/api/v1/auth/refresh').send({ refreshToken: userRefreshToken }).expect(401);
  });
});
