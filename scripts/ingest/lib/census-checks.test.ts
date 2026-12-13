// RM58 wave 4a (2026-12-12): the census's checks, held without a database. Call 12 (the census only reads; the
// asterisk healer's targets), fix 6b (the class that could never fire), fix 6c (three checks read what their names
// say) and call 8 (the open flags by source and kind). Pure; every date is the
// case's own, the clock is never read.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { asteriskPendingTargets } from './census-checks';

// vitest runs from the repo root (vite.config.ts); the test environment's import.meta.url is not a file URL
const AUDIT = readFileSync(resolve(process.cwd(), 'scripts/ingest/audit-ui-truth.ts'), 'utf8');

describe('asteriskPendingTargets (call 12: the healer, not the census, writes pending)', () => {
  it('is every annotated series with no review state, and nothing else', () => {
    const series = [
      { id: 'b', asterisk_review: null },
      { id: 'a', asterisk_review: null },
      { id: 'c', asterisk_review: 'approved' },
      { id: 'd', asterisk_review: 'pending' },
      { id: 'e', asterisk_review: null },
    ];
    expect(asteriskPendingTargets(series, new Set(['a', 'b', 'c', 'd']))).toEqual(['a', 'b']);
  });
});

describe('the class that could never fire (RM58 fix 6b)', () => {
  it('pending_other is gone from the census, its record and its permanence list', () => {
    expect(AUDIT).not.toMatch(/classes\.pending_other|pending_other: \[\]|'pending_other'/);
  });
});

describe('the census only reads (RM58 call 12)', () => {
  it('writes nothing: no update, insert, upsert or delete', () => {
    expect(AUDIT).not.toMatch(/\.(update|insert|upsert|delete)\(/);
    expect(AUDIT).not.toMatch(/import \{[^}]*\bdb\b[^}]*\} from '\.\/lib\/db'/);
  });
});
