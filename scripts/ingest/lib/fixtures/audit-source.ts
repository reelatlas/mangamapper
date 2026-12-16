// The UI-truth census's own source text (scripts/ingest/audit-ui-truth.ts), for the census tests that hold its
// classes and its calls by their words; read, never run (it reads the database). Vitest runs from the repo root
// (vite.config.ts); the test environment's import.meta.url is not a file URL.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const AUDIT = readFileSync(resolve(process.cwd(), 'scripts/ingest/audit-ui-truth.ts'), 'utf8');
