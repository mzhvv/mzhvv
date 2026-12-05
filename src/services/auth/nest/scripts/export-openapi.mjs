#!/usr/bin/env node
/**
 * Exports the OpenAPI document to openapi.json without starting the server.
 *
 *   pnpm swagger:export
 *
 * Requires a build first (the script does it via the package script).
 */
import 'reflect-metadata';

import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { NestFactory } from '@nestjs/core';

import { AppModule } from '../dist/app.module.js';
import { configureApp, createOpenApiDocument } from '../dist/bootstrap.js';

const app = await NestFactory.create(AppModule, { logger: false });

try {
  // Prefix + URI versioning are part of the generated paths.
  configureApp(app, { swagger: false });

  const document = createOpenApiDocument(app);
  const target = fileURLToPath(new URL('../openapi.json', import.meta.url));

  await writeFile(target, `${JSON.stringify(document, null, 2)}\n`, 'utf8');
  console.log(`OpenAPI written to ${target}`);
} finally {
  await app.close();
}
