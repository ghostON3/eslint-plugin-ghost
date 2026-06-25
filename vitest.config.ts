import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      reportsDirectory: './.coverage',
      thresholds: { lines: 0, functions: 0, branches: 0, statements: 0 },
      exclude: ['**/node_modules/**', '**/*.d.ts'],
    },
  },
});
