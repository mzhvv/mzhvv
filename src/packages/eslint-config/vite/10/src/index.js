// @ts-check

import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const COMMON_IGNORES = ['**/.turbo/**', '**/public/**', '**/dist/**', '**/node_modules/**'];

/**
 * Базовый конфиг для пакетов реестра shadcn и вообще для React-компонентов.
 * Без `react-refresh`: файлы реестра экспортируют не только компоненты.
 */
export default defineConfig([
  globalIgnores(COMMON_IGNORES, 'workspace/ignores'),

  {
    // ESLint/Prettier-конфиги исполняются в Node, а не в браузере
    name: 'workspace/config-files',
    files: ['**/*.{js,mjs,cjs}'],
    extends: [js.configs.recommended],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
  },

  {
    // Исходники: React-компоненты и хуки для браузера
    name: 'workspace/components',
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
  },
]);

/**
 * Конфиг для Vite-приложения: базовые правила + `react-refresh` (Fast Refresh).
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
