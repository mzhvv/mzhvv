// @ts-check

import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import { defineConfig, globalIgnores } from 'eslint/config';

/**
 * Flat-конфиг ESLint для приложений на Next.js (App Router).
 *
 * Живёт в отдельном пакете, чтобы конфиг не размазывался по `src/projects/*`:
 * приложение оставляет у себя только ре-экспорт.
 *
 * Игноры относительны cwd — то есть каталогу приложения, где запускается `eslint`.
 */
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts'], 'next/ignores'),
]);
