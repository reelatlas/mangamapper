import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { TABLE_KEYS, tableKey, walkPages, type Page } from './paged-read';

type Row = { id: number; v?: string };
const pager = (pages: Row[][], count: number | null) => async (from: number, _to: number, first: boolean): Promise<Page<Row>> => ({ data: pages[from / 2] ?? [], error: null, count: first ? count : undefined });

describe('walkPages (RM102, P32)', () => {
  it('reads every page to a short one', async () => {
    const rows = await walkPages('t', ['id'], pager([[{ id: 1 }, { id: 2 }], [{ id: 3 }, { id: 4 }], [{ id: 5 }]], 5), 2);
    expect(rows.map((r) => r.id)).toEqual([1, 2, 3, 4, 5]);
  });
  it('refuses a key read twice, at the right total', async () => {
    // the fault of 2026-12-20: row 3 missed and row 2 handed to two pages, five rows for a count of five
    await expect(walkPages('t', ['id'], pager([[{ id: 1 }, { id: 2 }], [{ id: 2 }, { id: 4 }], [{ id: 5 }]], 5), 2)).rejects.toThrow(/read twice.*RM102/);
  });
  it('refuses a total that is not the count', async () => {
    await expect(walkPages('t', ['id'], pager([[{ id: 1 }, { id: 2 }], [{ id: 3 }]], 5), 2)).rejects.toThrow(/walk incomplete.*P32/);
  });
  it('a two-column key repeats only when both columns do', async () => {
    const two = async (from: number, _to: number, first: boolean) => ({ data: ([[{ s: 'a', e: 1 }, { s: 'a', e: 2 }], [{ s: 'b', e: 1 }]] as { s: string; e: number }[][])[from / 2] ?? [], error: null, count: first ? 3 : undefined });
    expect(await walkPages('t', ['s', 'e'], two, 2)).toHaveLength(3);
  });
  it('rows that leave a key column out are read without the repeat check', async () => {
    const noKey = async (from: number, _to: number, first: boolean) => ({ data: ([[{ v: 'x' }, { v: 'x' }], [{ v: 'x' }]] as { v: string }[][])[from / 2] ?? [], error: null, count: first ? 3 : undefined });
    expect(await walkPages('t', ['id'], noKey, 2)).toHaveLength(3);
  });
  it('countRequired refuses a first page with no count; without it the walk returns unchecked (RM103)', async () => {
    const pages = [[{ id: 1 }, { id: 2 }], [{ id: 3 }]];
    await expect(walkPages('t', ['id'], pager(pages, null), 2, { countRequired: true })).rejects.toThrow('selectAll(t): the server gave no count, so the walk cannot be proven whole (P32)');
    expect(await walkPages('t', ['id'], pager(pages, null), 2)).toHaveLength(3);
    expect(await walkPages('t', ['id'], pager(pages, 3), 2, { countRequired: true })).toHaveLength(3);
  });
  it('carries the server error', async () => {
    await expect(walkPages('t', ['id'], async () => ({ data: null, error: { message: 'boom' } }))).rejects.toThrow('selectAll(t): boom');
  });
});

describe('TABLE_KEYS (RM102)', () => {
  it('refuses a table with no key', () => {
    expect(() => tableKey('no_such_table')).toThrow(/no primary key registered.*RM102/);
    expect(tableKey('chapter_anchors')).toEqual(['series_id', 'episode']);
  });
  it('holds a key for every table a script, a lib file or an edge source pages by name', () => {
    const roots = ['scripts', 'supabase/functions/_src'];
    const files: string[] = [];
    const walk = (dir: string) => { for (const f of readdirSync(dir)) { const p = join(dir, f); if (f === 'node_modules') continue; if (statSync(p).isDirectory()) walk(p); else if (/\.(ts|mts)$/.test(f)) files.push(p); } };
    for (const r of roots) walk(r);
    const missing = new Set<string>();
    let calls = 0;
    for (const f of files) {
      for (const m of readFileSync(f, 'utf8').matchAll(/selectAll(?:<[^(]*>)?\(\s*'([a-z_]+)'/g)) { calls += 1; if (!TABLE_KEYS[m[1]]) missing.add(`${m[1]} (${f})`); }
    }
    expect(calls).toBeGreaterThan(300);
    expect([...missing]).toEqual([]);
  });
});
