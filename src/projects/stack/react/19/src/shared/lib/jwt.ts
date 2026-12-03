export interface TokenClaims {
  sub?: string;
  sid?: string;
  typ?: string;
  exp?: number;
  iat?: number;
}

/**
 * Decodes a JWT payload for display only (expiry/session id). Signature
 * verification is the backend's job; nothing here trusts the content.
 */
export function decodeToken(token: string | null | undefined): TokenClaims | null {
  if (!token) {
    return null;
  }

  const payload = token.split('.')[1];

  if (!payload) {
    return null;
  }

  try {
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    const parsed: unknown = JSON.parse(window.atob(padded));

    return parsed && typeof parsed === 'object' ? (parsed as TokenClaims) : null;
  } catch {
    return null;
  }
}

export function getTokenExpiry(token: string | null | undefined): Date | null {
  const exp = decodeToken(token)?.exp;

  return typeof exp === 'number' ? new Date(exp * 1000) : null;
}
