import {
  Controller,
  Get,
  ServiceUnavailableException,
  VERSION_NEUTRAL,
  Version,
} from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';

import { Public } from './common/decorators/public.decorator.js';
import { ErrorResponseDto } from './common/dto/error-response.dto.js';
import { PrismaService } from './prisma/prisma.service.js';

@ApiTags('system')
@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Version(VERSION_NEUTRAL)
  @Get('health')
  @ApiOperation({
    summary: 'Health check',
    description:
      'Checks that the process is up and PostgreSQL answers a query. Version-neutral: call it without /v1.',
  })
  @ApiOkResponse({
    description: 'Process is up and the database is reachable',
    schema: {
      example: {
        status: 'ok',
        database: 'up',
        uptime: 42,
        timestamp: '2026-12-02T01:47:01.723Z',
      },
    },
  })
  @ApiServiceUnavailableResponse({
    type: ErrorResponseDto,
    description: 'Database is unreachable',
  })
  async health(): Promise<{
    status: 'ok';
    database: 'up';
    uptime: number;
    timestamp: string;
  }> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException('Database is unreachable');
    }

    return {
      status: 'ok',
      database: 'up',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}
