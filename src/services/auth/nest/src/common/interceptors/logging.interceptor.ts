import {
  HttpException,
  Injectable,
  Logger,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { Response } from 'express';
import { tap, type Observable } from 'rxjs';

import type { RequestWithId } from '../types/request-with-id.js';

/**
 * Logs one line per request (method, path, status, duration, request id)
 * without touching request bodies, so credentials never end up in logs.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<RequestWithId>();
    const response = http.getResponse<Response>();
    const startedAt = Date.now();
    const requestId = request.requestId ?? '-';

    return next.handle().pipe(
      tap({
        next: () => {
          this.logger.log(
            `${request.method} ${request.originalUrl} ${response.statusCode} ${
              Date.now() - startedAt
            }ms requestId=${requestId}`,
          );
        },
        error: (error: unknown) => {
          const status = error instanceof HttpException ? error.getStatus() : 500;

          this.logger.warn(
            `${request.method} ${request.originalUrl} ${status} ${
              Date.now() - startedAt
            }ms requestId=${requestId}`,
          );
        },
      }),
    );
  }
}
