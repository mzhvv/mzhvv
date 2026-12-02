import type { Request } from 'express';

import type { Role } from '../../generated/prisma/enums.js';

export interface AuthenticatedUser {
  id: string;
  username: string;
  role: Role;
  /** Id of the session (refresh-token family) that issued the access token. */
  sessionId: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}
