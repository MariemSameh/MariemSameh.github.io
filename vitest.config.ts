import { defineConfig } from 'vitest/config';

// Content integrity tests run in Node, independent of the Angular build.
export default defineConfig({
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
