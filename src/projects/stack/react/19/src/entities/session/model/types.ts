/** Tokens of the current auth session; the user itself lives in entities/user. */
export interface Session {
  accessToken: string;
  refreshToken: string;
}
