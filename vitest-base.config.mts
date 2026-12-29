import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // The first test of a file also waits for its imports, which can outlast the default 5 seconds
    // while a build runs on the same machine.
    testTimeout: 15_000,
  },
});
