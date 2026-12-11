// Measures first render on a throttled link, two builds side by side (RM48's blind read, row 1). Not in the gate: it
// needs a second build. Build the ref to compare into a folder of its own (`git worktree add`, `npm ci`,
// `npm run build`), build this tree, then:
//   BEFORE=<that worktree> npx playwright test -c scripts/measure/first-render.config.ts
// Each line it prints is `RESULT <side> <page> t=<ms to drawn> assets=<requests to /assets/>`; compare the medians.
import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';

const before = process.env.BEFORE;
if (!before) throw new Error('first-render: set BEFORE to the folder of the build to compare against');
const AFTER = resolve(import.meta.dirname, '../..');

export default defineConfig({
  testDir: '.',
  testMatch: 'first-render.spec.ts',
  retries: 0,
  workers: 1,
  reporter: 'line',
  use: { channel: 'chrome', viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' },
  webServer: [
    { command: 'npx vite preview --host 127.0.0.1 --port 47811 --strictPort', cwd: AFTER, url: 'http://127.0.0.1:47811', reuseExistingServer: false },
    { command: 'npx vite preview --host 127.0.0.1 --port 47812 --strictPort', cwd: before, url: 'http://127.0.0.1:47812', reuseExistingServer: false },
  ],
});
