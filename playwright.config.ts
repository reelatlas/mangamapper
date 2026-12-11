// The browser suite every interface passes (docs/interfaces.md §6): e2e/, against `vite preview` of the build, in the
// installed Chrome (`channel: 'chrome'`; no browser is downloaded). Without Chrome the run fails, saying so; it never
// passes on nothing. Run after `npm run build` (the gate does): `npm run e2e`.
import { execFileSync } from 'node:child_process';
import { defineConfig } from '@playwright/test';

// a free port, picked once by the runner and inherited by its workers
process.env.E2E_PORT ??= execFileSync(process.execPath, [
  '-e',
  "const s=require('net').createServer().listen(0,'127.0.0.1',()=>{process.stdout.write(String(s.address().port));s.close()})",
]).toString();
const url = `http://127.0.0.1:${process.env.E2E_PORT}`;

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: true,
  retries: 0,
  reporter: 'line',
  use: {
    baseURL: url,
    channel: 'chrome',
    viewport: { width: 1280, height: 800 },
    // the field's glide and decode wait on animation frames; reduced motion settles each move at once
    reducedMotion: 'reduce',
  },
  webServer: {
    command: `npx vite preview --host 127.0.0.1 --port ${process.env.E2E_PORT} --strictPort`,
    url,
    reuseExistingServer: false,
  },
});
