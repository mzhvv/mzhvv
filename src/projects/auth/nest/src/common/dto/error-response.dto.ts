import { ApiProperty } from '@nestjs/swagger';

/** Shape produced by AllExceptionsFilter for every non-2xx response. */
export class ErrorResponseDto {
  @ApiProperty({ example: 401, description: 'HTTP status code' })
  statusCode!: number;

  @ApiProperty({
    description: 'Human-readable error message; an array for validation errors',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'Invalid username/email or password',
  })
  message!: string | string[];

  @ApiProperty({ example: 'Unauthorized', required: false })
  error?: string;

  @ApiProperty({ example: '2026-12-02T01:47:01.723Z', format: 'date-time' })
  timestamp!: string;

  @ApiProperty({ example: '/api/v1/auth/login' })
  path!: string;

  @ApiProperty({
    example: '2df8aeaa-b1c8-4478-808c-8cd76701bc2f',
    required: false,
    description: 'Correlates the response with server logs (X-Request-Id)',
  })
  requestId?: string;
}
