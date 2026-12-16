import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./test/setup.ts'],
    testTimeout: 30_000,
    hookTimeout: 60_000,
    // Each milestone's tests can run on their own: pnpm test:m1 ... test:m4.
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'pglite://memory',
      DOCS_BASE_URL: 'https://docs.example.com',
      ASK_RATE_LIMIT_PER_MINUTE: '10',
    },
  },
});
