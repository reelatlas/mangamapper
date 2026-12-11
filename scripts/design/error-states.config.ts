// RM57's shots of every V1 state (scripts/design/error-states.spec.ts): the build served as the suite serves it, in the
// installed Chrome, one worker so the shots never race. Not in the gate.
import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'error-states.spec.ts',
  retries: 0,
  workers: 1,
  reporter: 'line',
  timeout: 180_000,
  use: { baseURL: 'http://127.0.0.1:47814', channel: 'chrome', reducedMotion: 'reduce', colorScheme: 'dark' },
  webServer: {
    command: 'npx vite preview --host 127.0.0.1 --port 47814 --strictPort',
    cwd: resolve(import.meta.dirname, '../..'),
    url: 'http://127.0.0.1:47814',
    reuseExistingServer: false,
  },
});
