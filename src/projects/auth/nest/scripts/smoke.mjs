#!/usr/bin/env node
/**
 * End-to-end smoke test against a running API.
 *
 *   pnpm start          # in another terminal
 *   pnpm smoke
 *
 * Uses the seeded accounts and their passwords from .env.
 */

const baseUrl = (process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:3001').replace(/\/$/, '');
const adminPassword = process.env.SEED_ADMIN_PASSWORD;
const user1Password = process.env.SEED_USER1_PASSWORD;

if (!adminPassword || !user1Password) {
  console.error('SEED_ADMIN_PASSWORD and SEED_USER1_PASSWORD must be set (run via pnpm smoke).');
  process.exit(1);
}

let checks = 0;

function check(condition, message) {
  checks += 1;

  if (!condition) {
    throw new Error(`FAILED: ${message}`);
  }

  console.log(`  ✓ ${message}`);
}

async function call(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let json = null;

  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    // Non-JSON response (e.g. Swagger HTML) — keep null.
  }

  return { status: response.status, body: json };
}

async function main() {
  console.log(`Smoke test against ${baseUrl}`);

  const health = await call('/api/health');
  check(
    health.status === 200 && health.body?.database === 'up',
    'health check reports the database is up',
  );

  const adminLogin = await call('/api/v1/auth/login', {
    method: 'POST',
    body: { login: 'admin', password: adminPassword },
  });
  check(adminLogin.status === 200, 'admin can log in');
  check(
    Boolean(adminLogin.body?.accessToken && adminLogin.body?.refreshToken),
    'login returns both tokens',
  );
  check(adminLogin.body?.user?.role === 'ADMIN', 'admin has the ADMIN role');

  const adminToken = adminLogin.body.accessToken;

  const me = await call('/api/v1/auth/me', { token: adminToken });
  check(
    me.status === 200 && me.body?.username === 'admin',
    'GET /api/v1/auth/me returns the current user',
  );

  const users = await call('/api/v1/users', { token: adminToken });
  check(
    users.status === 200 && Array.isArray(users.body) && users.body.length >= 4,
    'admin can list users',
  );
  check(
    users.body.every((user) => user.passwordHash === undefined),
    'user list never exposes password hashes',
  );

  const userLogin = await call('/api/v1/auth/login', {
    method: 'POST',
    body: { login: 'user1', password: user1Password },
  });
  check(userLogin.status === 200, 'user1 can log in');

  const userToken = userLogin.body.accessToken;
  const userRefresh = userLogin.body.refreshToken;

  const forbidden = await call('/api/v1/users', { token: userToken });
  check(forbidden.status === 403, 'user1 is forbidden from the admin user list');

  const wrongPassword = await call('/api/v1/auth/login', {
    method: 'POST',
    body: { login: 'user1', password: 'definitely-not-the-password' },
  });
  check(wrongPassword.status === 401, 'wrong password is rejected');

  const rotated = await call('/api/v1/auth/refresh', {
    method: 'POST',
    body: { refreshToken: adminLogin.body.refreshToken },
  });
  check(
    rotated.status === 200 && rotated.body?.refreshToken !== adminLogin.body.refreshToken,
    'refresh rotates the token pair',
  );

  const staleAccess = await call('/api/v1/auth/me', { token: adminToken });
  check(
    staleAccess.status === 401,
    'access token from the rotated session is rejected immediately',
  );

  const reuse = await call('/api/v1/auth/refresh', {
    method: 'POST',
    body: { refreshToken: adminLogin.body.refreshToken },
  });
  check(reuse.status === 401, 'reusing a rotated refresh token is rejected');

  const revokedFamily = await call('/api/v1/auth/refresh', {
    method: 'POST',
    body: { refreshToken: rotated.body.refreshToken },
  });
  check(revokedFamily.status === 401, 'reuse detection revokes the whole token family');

  const logout = await call('/api/v1/auth/logout', { method: 'POST', token: userToken });
  check(logout.status === 204, 'logout returns 204');

  const afterLogout = await call('/api/v1/auth/refresh', {
    method: 'POST',
    body: { refreshToken: userRefresh },
  });
  check(afterLogout.status === 401, 'refresh token no longer works after logout');

  console.log(`\nAll ${checks} checks passed.`);
}

main().catch((error) => {
  console.error(`\n${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
