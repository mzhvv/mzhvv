import type { PublicUser } from '../../users/user.types.js';

export interface RequestMetadata {
  ipAddress: string | null;
  userAgent: string | null;
}

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: PublicUser;
}
