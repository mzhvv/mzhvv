import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

// Пакет содержит только конфиг для Next-приложений — линтуем его собственные файлы
// минимальным набором правил (ESLint 9 + node-globals).
export default defineConfig([
  globalIgnores(['**/node_modules/**'], 'self/ignores'),
  {
    files: ['**/*.{js,mjs}'],
    extends: [js.configs.recommended],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
  },
]);
