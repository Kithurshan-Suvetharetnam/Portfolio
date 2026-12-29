import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const NEXT_BACKEND = 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: NEXT_BACKEND, changeOrigin: true },
      '/admin': { target: NEXT_BACKEND, changeOrigin: true },
      '/_next': { target: NEXT_BACKEND, changeOrigin: true },
    },
  },
  preview: {
    proxy: {
      '/api': { target: NEXT_BACKEND, changeOrigin: true },
      '/admin': { target: NEXT_BACKEND, changeOrigin: true },
      '/_next': { target: NEXT_BACKEND, changeOrigin: true },
    },
  },
});
