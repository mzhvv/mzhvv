/**
 * Access tokens stay minimal: the user id, session id and token type. The
 * username/role are loaded from the database on every request, together with
 * the session state, so a revoked session or disabled account takes effect
 * immediately instead of waiting for token expiry.
 */
export interface AccessTokenPayload {
  sub: string;
  sid: string;
  typ: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  sid: string;
  typ: 'refresh';
}
