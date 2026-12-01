// @ts-check

import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Конфиг для Vite-приложений (`src/projects/stack/react/*`).
 *
 * В отличие от `lib`-ветки включает `react-refresh` (Fast Refresh) — приложению он нужен,
 * библиотеке компонентов мешает. Игноры по умолчанию — `dist`.
 *
 * @param {{ ignores?: string[] }} [options]
 */
export function createAppConfig({ ignores = ['**/dist/**'] } = {}) {
  return defineConfig([
    globalIgnores(ignores, 'app/ignores'),

    {
      name: 'app/config-files',
      files: ['**/*.{js,mjs,cjs}'],
      extends: [js.configs.recommended],
      languageOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        globals: globals.node,
      },
    },

    {
      name: 'app/components',
      files: ['**/*.{ts,tsx}'],
      extends: [
        js.configs.recommended,
        tseslint.configs.recommended,
        reactHooks.configs.flat.recommended,
        reactRefresh.configs.vite,
      ],
      languageOptions: {
        globals: globals.browser,
      },
      linterOptions: {
        reportUnusedDisableDirectives: 'error',
      },
    },
  ]);
}

export default createAppConfig();
