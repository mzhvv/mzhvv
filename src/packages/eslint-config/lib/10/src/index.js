// @ts-check

import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Конфиг для библиотек/реестров React-компонентов (`src/packages/ui/**`).
 *
 * Отличия от `vite`-ветки: нет `react-refresh` — файлы компонентов штатно экспортируют
 * не только компоненты (`Button` + `buttonVariants`), и правило `only-export-components`
 * на них валится. Игноры — только служебные каталоги пакета, без приложенческих.
 */
export default defineConfig([
  globalIgnores(
    ['**/.turbo/**', '**/public/**', '**/dist/**', '**/node_modules/**'],
    'lib/ignores',
  ),

  {
    // Конфиги инструментов исполняются в Node, а не в браузере
    name: 'lib/config-files',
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
    name: 'lib/components',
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
