import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    // three.js is ~900 kB minified, but it is only loaded lazily with the universe scene.
    chunkSizeWarningLimit: 1000,
  },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
