// @ts-check

import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  // Собранный реестр, кэш turbo и node_modules не линтуем
  globalIgnores(
    ['**/.turbo/**', '**/public/**', '**/dist/**', '**/node_modules/**'],
    'shadcn-ui/ignores',
  ),

  {
    // ESLint/Prettier-конфиги исполняются в Node, а не в браузере
    name: 'shadcn-ui/config-files',
    files: ['**/*.{js,mjs,cjs}'],
    extends: [js.configs.recommended],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
  },

  {
    // Исходники реестра: React-компоненты и хуки для браузера
    name: 'shadcn-ui/components',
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
