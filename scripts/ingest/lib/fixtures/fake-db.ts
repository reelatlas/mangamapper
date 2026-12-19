// An in-memory stand-in for lib/db.ts, for the cases that run the writers themselves (syncAnchors, resolveAfgFlags,
// applyContinua) with no database (RM58 lane B round 2). It answers the query chains those writers use, keeps each
// table's primary key, and can be told to fail one operation on one table. selectAll here refuses a walk with no
// order, the way a paged walk past 1,000 rows needs one to neither skip nor double a row (P32). No clock: rows carry
// what the case gives them. A select returns only the columns it names (`*`, or no list, returns all; a list with an
// embedded relation or an alias, which this stand-in does not model, returns all too), a named column a row lacks as
// null, as the database does, so a writer that forgets a column in its select reads null, not the seeded value.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;
type Op = 'select' | 'insert' | 'upsert' | 'update' | 'delete';

const PK: Record<string, string[]> = {
  chapter_anchors: ['series_id', 'episode'],
  episode_annotations: ['series_id', 'episode', 'kind'],
  volume_boundaries: ['manga_anilist_id', 'volume'],
  series: ['id'],
  episodes: ['series_id', 'number'],
  series_external_ids: ['source', 'external_id'],
  ingest_resolve_holds: ['afl_slug'], // RM99: one hold a slug
};
const same = (a: unknown, b: unknown) => a != null && b != null && String(a) === String(b);

export class FakeDb {
  tables: Record<string, Row[]> = {};
  /** return an error for this operation on this table (the case sets it) */
  failOn: (op: Op, table: string) => boolean = () => false;
  /** every write, in order: `${op}:${table}` */
  writes: string[] = [];
  private nextId = 1;

  constructor(seed: Record<string, Row[]> = {}) {
    for (const [t, rows] of Object.entries(seed)) this.tables[t] = rows.map((r) => ({ ...r }));
    for (const f of this.tables.ingest_flags ?? []) this.nextId = Math.max(this.nextId, Number(f.id) + 1);
  }
  rows(table: string): Row[] {
    return (this.tables[table] ??= []);
  }
  from(table: string) {
    return new FakeQuery(this, table);
  }
  /** @internal */ newId() {
    return this.nextId++;
  }
}

class FakeQuery implements PromiseLike<{ data: any; error: { message: string } | null; count?: number }> {
  private op: Op = 'select';
  private filters: ((r: Row) => boolean)[] = [];
  private orders: { col: string; asc: boolean }[] = [];
  private lim: number | null = null;
  private span: [number, number] | null = null;
  private single = false;
  private payload: Row[] = [];
  private patch: Row = {};
  private ignoreDuplicates = false;
  private columns: string[] | null = null;
  ordered = false;
  constructor(private fake: FakeDb, private table: string) {}

  select(cols?: string) {
    const list = cols?.split(',').map((c) => c.trim()).filter(Boolean) ?? [];
    this.columns = !list.length || list.includes('*') || list.some((c) => /[():]/.test(c)) ? null : list;
    return this;
  }
  private project(r: Row): Row {
    return this.columns ? Object.fromEntries(this.columns.map((c) => [c, r[c] ?? null])) : r;
  }
  insert(rows: Row | Row[]) { this.op = 'insert'; this.payload = ([] as Row[]).concat(rows); return this; }
  upsert(rows: Row | Row[], opts?: { ignoreDuplicates?: boolean }) { this.op = 'upsert'; this.payload = ([] as Row[]).concat(rows); this.ignoreDuplicates = !!opts?.ignoreDuplicates; return this; }
  update(patch: Row) { this.op = 'update'; this.patch = patch; return this; }
  delete() { this.op = 'delete'; return this; }
  eq(c: string, v: unknown) { this.filters.push((r) => same(r[c], v)); return this; }
  neq(c: string, v: unknown) { this.filters.push((r) => !same(r[c], v)); return this; }
  lte(c: string, v: unknown) { this.filters.push((r) => r[c] != null && v != null && Number(r[c]) <= Number(v)); return this; } // the MU frontier's G56 reads (RM95)
  in(c: string, vs: unknown[]) { this.filters.push((r) => vs.some((v) => same(r[c], v))); return this; }
  is(c: string, v: null) { this.filters.push((r) => (v === null ? r[c] == null : r[c] === v)); return this; }
  not(c: string, op: string, v: unknown) { this.filters.push((r) => (op === 'is' ? r[c] != null : !same(r[c], v))); return this; }
  order(col: string, o?: { ascending?: boolean }) { this.ordered = true; this.orders.push({ col, asc: o?.ascending !== false }); return this; }
  limit(n: number) { this.lim = n; return this; }
  range(a: number, b: number) { this.span = [a, b]; return this; }
  maybeSingle() { this.single = true; return this; }

  then<A, B = never>(ok?: ((v: any) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    return Promise.resolve(this.run()).then(ok, bad);
  }
  private match(r: Row) { return this.filters.every((f) => f(r)); }
  private key(r: Row) { return (PK[this.table] ?? ['id']).map((k) => String(r[k])).join('|'); }
  private run(): { data: any; error: { message: string } | null; count?: number } {
    if (this.fake.failOn(this.op, this.table)) return { data: null, error: { message: `injected ${this.op} failure on ${this.table}` } };
    const rows = this.fake.rows(this.table);
    if (this.op !== 'select') this.fake.writes.push(`${this.op}:${this.table}`);
    if (this.op === 'select') {
      let out = rows.filter((r) => this.match(r)).map((r) => ({ ...r }));
      for (const o of [...this.orders].reverse()) out.sort((x, y) => (x[o.col] < y[o.col] ? -1 : x[o.col] > y[o.col] ? 1 : 0) * (o.asc ? 1 : -1));
      const count = out.length;
      if (this.span) out = out.slice(this.span[0], this.span[1] + 1);
      if (this.lim != null) out = out.slice(0, this.lim);
      out = out.map((r) => this.project(r));
      if (this.single) return out.length > 1 ? { data: null, error: { message: 'more than one row' } } : { data: out[0] ?? null, error: null };
      return { data: out, error: null, count };
    }
    if (this.op === 'insert' || this.op === 'upsert') {
      for (const p of this.payload) {
        const row = this.table === 'ingest_flags' && p.id == null ? { id: this.fake.newId(), status: 'open', ...p } : { ...p };
        const at = rows.findIndex((r) => this.key(r) === this.key(row));
        if (at >= 0 && this.op === 'insert') return { data: null, error: { message: `duplicate key on ${this.table}` } };
        if (at >= 0 && this.ignoreDuplicates) continue;
        if (at >= 0) rows[at] = { ...rows[at], ...row };
        else rows.push(row);
      }
      return { data: null, error: null };
    }
    if (this.op === 'update') {
      for (const r of rows) if (this.match(r)) Object.assign(r, this.patch);
      return { data: null, error: null };
    }
    this.fake.tables[this.table] = rows.filter((r) => !this.match(r));
    return { data: null, error: null };
  }
}

/** lib/db.ts's three helpers over a FakeDb, for `vi.mock('./db', ...)` */
export function fakeDbModule(fake: () => FakeDb) {
  return {
    get db() { return fake(); },
    selectAll: async (table: string, select: string, apply?: (q: any) => any) => {
      let q: any = fake().from(table).select(select);
      if (apply) q = apply(q);
      if (!q.ordered) throw new Error(`selectAll(${table}): a walk with no order can skip or double a row past one page`);
      const { data, error } = await q;
      if (error) throw new Error(`selectAll(${table}): ${error.message}`);
      return data;
    },
    fileFlag: async (runId: number, seriesKey: string, source: string, kind: string, detail: Row) => {
      const { error } = await fake().from('ingest_flags').insert({ run_id: runId, series_key: seriesKey, source, kind, detail });
      if (error) throw new Error(`fileFlag(${seriesKey}/${kind}): ${error.message}`);
    },
    fileFlagOnce: async (runId: number, seriesKey: string, source: string, kind: string, detail: Row) => {
      const { data } = await fake().from('ingest_flags').select().eq('series_key', seriesKey).eq('kind', kind).eq('status', 'open').limit(1);
      if (data?.length) return;
      const { error } = await fake().from('ingest_flags').insert({ run_id: runId, series_key: seriesKey, source, kind, detail });
      if (error) throw new Error(`fileFlag(${seriesKey}/${kind}): ${error.message}`);
    },
  };
}
