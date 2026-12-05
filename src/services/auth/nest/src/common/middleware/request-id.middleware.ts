import { randomUUID } from 'node:crypto';

import type { RequestHandler } from 'express';

import type { RequestWithId } from '../types/request-with-id.js';

const MAX_REQUEST_ID_LENGTH = 128;

/**
 * Accepts a caller-provided X-Request-Id (bounded) or generates one, exposes
 * it on the request and echoes it in the response for log correlation.
 */
export const requestIdMiddleware: RequestHandler = (request, response, next) => {
  const incoming = request.headers['x-request-id'];
  const requestId =
    typeof incoming === 'string' && incoming.length > 0 && incoming.length <= MAX_REQUEST_ID_LENGTH
      ? incoming
      : randomUUID();

  (request as RequestWithId).requestId = requestId;
  response.setHeader('x-request-id', requestId);
  next();
};
