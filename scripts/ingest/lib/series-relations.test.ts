// RM58 fix 5 (d-53): the relations healer rewrites series_relations in one
// transaction, a database function called once, never a client-side delete
// followed by batched inserts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPLACE_RELATIONS_FN, replaceSeriesRelations, type RelationRow } from './series-relations';

const ROWS: RelationRow[] = [
  { from_series: 'a', to_series: 'b', kind: 'sequel' },
  { from_series: 'b', to_series: 'a', kind: 'prequel' },
];

function fakeClient(answer: { data: unknown; error: { message: string } | null }) {
  const calls: { fn: string; args: Record<string, unknown> }[] = [];
  return {
    calls,
    rpc(fn: string, args: Record<string, unknown>) {
      calls.push({ fn, args });
      return Promise.resolve(answer);
    },
  };
}

describe('replaceSeriesRelations', () => {
  it('sends every row in one call to the one-transaction function', async () => {
    const c = fakeClient({ data: 2, error: null });
    await expect(replaceSeriesRelations(c, ROWS)).resolves.toBe(2);
    expect(c.calls).toEqual([{ fn: REPLACE_RELATIONS_FN, args: { rows: ROWS } }]);
  });

  it('a failed insert is an error, not a short table', async () => {
    const c = fakeClient({ data: null, error: { message: 'insert or update on table "series_relations" violates foreign key constraint' } });
    await expect(replaceSeriesRelations(c, ROWS)).rejects.toThrow(/the table is as it was/);
  });

  it('a stored count that differs from what was sent is an error', async () => {
    await expect(replaceSeriesRelations(fakeClient({ data: 1, error: null }), ROWS)).rejects.toThrow(/1 rows stored, 2 sent/);
    await expect(replaceSeriesRelations(fakeClient({ data: null, error: null }), ROWS)).rejects.toThrow(/no row count/);
  });

  it('relations.ts writes the table only through it', () => {
    const text = readFileSync(join(import.meta.dirname, '..', 'relations.ts'), 'utf8');
    expect(text).toContain('replaceSeriesRelations(db, all)');
    expect(text).not.toMatch(/from\('series_relations'\)\s*\.(delete|insert|upsert|update)\(/);
  });

  it('the migration defines the function in one body: delete and insert together', () => {
    const dir = join(import.meta.dirname, '..', '..', '..', 'supabase', 'migrations');
    const sql = readFileSync(join(dir, '20261212213000_replace_series_relations.sql'), 'utf8');
    const body = sql.slice(sql.indexOf(`function public.${REPLACE_RELATIONS_FN}(rows jsonb)`), sql.indexOf('$$;'));
    expect(body).toMatch(/delete from public\.series_relations/);
    expect(body).toMatch(/insert into public\.series_relations/);
    expect(sql).toMatch(/revoke all on function public\.replace_series_relations\(jsonb\) from public, anon, authenticated/);
  });
});
