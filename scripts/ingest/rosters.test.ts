import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LIB_SUPPORT, rosterCheck } from './rosters';

describe('rosterCheck', () => {
  it('every script in scripts/ingest is on a roster or lib support, the repo as it stands', () => {
    const r = rosterCheck(resolve(import.meta.dirname));
    expect(r.msg).toMatch(/ 0 unlisted, 0 history files still rostered, 0 rostered files missing$/);
    expect(r.ok).toBe(true);
  });
  it('names a script on no roster, and leaves test files out', () => {
    const dir = mkdtempSync(join(tmpdir(), 'roster-'));
    for (const f of LIB_SUPPORT) writeFileSync(join(dir, f), '');
    writeFileSync(join(dir, 'new-thing.ts'), '');
    writeFileSync(join(dir, 'new-thing.test.ts'), '');
    mkdirSync(join(dir, 'history'));
    const r = rosterCheck(dir);
    expect(r.ok).toBe(false);
    expect(r.msg).toContain('1 unlisted (new-thing.ts)');
    expect(r.msg).not.toContain('new-thing.test.ts');
  });
});
