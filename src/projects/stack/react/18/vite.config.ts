import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Порты зафиксированы: strictPort не даёт Vite молча уехать на соседний порт.
  server: { port: 5174, strictPort: true },
  preview: { port: 4174, strictPort: true },
  resolve: {
    // Общие пакеты (@workspace/shadcn-ui*) держат собственный react в devDependencies.
    // Без dedupe Vite собирает ВТОРУЮ копию React (19.x) в приложение на React 18.
    dedupe: ['react', 'react-dom'],
    alias: {
      '@app': path.resolve(import.meta.dirname, './src/app'),
      '@entities': path.resolve(import.meta.dirname, './src/entities'),
      '@features': path.resolve(import.meta.dirname, './src/features'),
      '@pages/main': path.resolve(import.meta.dirname, './src/pages/app'),
      '@pages': path.resolve(import.meta.dirname, './src/pages/app'),
      '@shared': path.resolve(import.meta.dirname, './src/shared'),
      '@widgets': path.resolve(import.meta.dirname, './src/widgets'),
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
});
