// @vitest-environment node
// P4 / P3: the lib hash moves when, and only when, a file a bundle can import
// changes. Test files (R30 call 15) and lib/fixtures (my call 32, 2026-12-16)
// are in no bundle, so changing one asks for no rebuild. Each case builds its
// own small tree and hashes it; nothing reads the repo's own files.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { libHash } from '../lib-hash';

let root: string;
const put = (rel: string, text: string) => {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'lib-hash-'));
  put('scripts/ingest/lib/a.ts', 'export const a = 1;\n');
  put('scripts/ingest/lib/rulings/r.ts', 'export const r = 1;\n');
  put('scripts/ingest/lib/fixtures/fake-db.ts', 'export const fake = 1;\n');
  put('scripts/ingest/lib/a.test.ts', 'it("a", () => {});\n');
  put('supabase/functions/_src/refresh-x.ts', 'export {};\n');
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('libHash: what asks for a rebuild', () => {
  it('a lib file a bundle can import moves the hash (rulings included)', () => {
    const before = libHash(root);
    put('scripts/ingest/lib/a.ts', 'export const a = 2;\n');
    const afterLib = libHash(root);
    expect(afterLib).not.toBe(before);
    put('scripts/ingest/lib/rulings/r.ts', 'export const r = 2;\n');
    expect(libHash(root)).not.toBe(afterLib);
  });
  it('a runner source under _src moves the hash', () => {
    const before = libHash(root);
    put('supabase/functions/_src/refresh-x.ts', 'export const x = 1;\n');
    expect(libHash(root)).not.toBe(before);
  });
  it('a test file does not move it (R30 call 15)', () => {
    const before = libHash(root);
    put('scripts/ingest/lib/a.test.ts', 'it("a, changed", () => {});\n');
    put('scripts/ingest/lib/b.test.ts', 'it("b", () => {});\n');
    expect(libHash(root)).toBe(before);
  });
  it('a file under lib/fixtures, changed or new, does not move it (call 32)', () => {
    const before = libHash(root);
    put('scripts/ingest/lib/fixtures/fake-db.ts', 'export const fake = 2;\n');
    put('scripts/ingest/lib/fixtures/new-fixture.ts', 'export const added = 1;\n');
    expect(libHash(root)).toBe(before);
  });
  it('only that folder: a folder named fixtures under _src, or deeper in lib, still moves it', () => {
    const before = libHash(root);
    put('supabase/functions/_src/fixtures/helper.ts', 'export const h = 1;\n');
    const afterSrc = libHash(root);
    expect(afterSrc).not.toBe(before);
    put('scripts/ingest/lib/rulings/fixtures/r.ts', 'export const r = 1;\n');
    expect(libHash(root)).not.toBe(afterSrc);
  });
  it('a file named fixtures.ts in lib still moves it', () => {
    const before = libHash(root);
    put('scripts/ingest/lib/fixtures.ts', 'export const x = 1;\n');
    expect(libHash(root)).not.toBe(before);
  });
});
