// Answers the app's Supabase reads (src/data/catalog/supabaseSource.ts) from the fixture catalog, as PostgREST would:
// the `col=op.value` filters the app sends (eq, neq, gt, is, not.is), `order`, `limit`, a single object when asked
// for one, and a count in `content-range` for a HEAD. Used by the browser suite (`page.route`) and by the proof's
// fixture server (both builds made with `VITE_SUPABASE_URL` at a local server that answers each request through
// `answer()`), so both read the same data; nothing in the product knows it exists.
import { TABLES } from './catalog';

export interface Answer {
  status: number;
  headers: Record<string, string>;
  body: string;
}

type Row = Record<string, unknown>;
const RESERVED = new Set(['select', 'order', 'limit', 'offset', 'columns']);

function keep(row: Row, col: string, filter: string): boolean {
  const negate = filter.startsWith('not.');
  const f = negate ? filter.slice(4) : filter;
  const dot = f.indexOf('.');
  const [op, raw] = [f.slice(0, dot), f.slice(dot + 1)];
  const v = row[col];
  let ok: boolean;
  if (op === 'eq') ok = String(v) === raw;
  else if (op === 'neq') ok = String(v) !== raw;
  else if (op === 'gt') ok = Number(v) > Number(raw);
  else if (op === 'is') ok = raw === 'null' ? v == null : String(v) === raw;
  else throw new Error(`the fixture answers no filter ${op} (${col}=${filter})`);
  return negate ? !ok : ok;
}

/** The answer to one request, or null when it is not a PostgREST read of a known table. */
export function answer(url: string, method: string, accept = ''): Answer | null {
  const u = new URL(url);
  const m = u.pathname.match(/\/rest\/v1\/([a-z_]+)$/);
  if (!m || !(m[1] in TABLES)) return null;
  let rows = TABLES[m[1]];
  for (const [col, filter] of u.searchParams) if (!RESERVED.has(col)) rows = rows.filter((r) => keep(r, col, filter));
  const order = u.searchParams.get('order');
  if (order) {
    const [col, dir] = order.split('.');
    const sign = dir === 'desc' ? -1 : 1;
    rows = [...rows].sort((a, b) => (Number(a[col]) - Number(b[col])) * sign);
  }
  const offset = Number(u.searchParams.get('offset') ?? 0);
  const limit = u.searchParams.get('limit');
  rows = rows.slice(offset, limit ? offset + Number(limit) : undefined);
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    'content-range': rows.length ? `${offset}-${offset + rows.length - 1}/${rows.length}` : `*/0`,
    'access-control-allow-origin': '*',
    'access-control-expose-headers': 'content-range',
  };
  if (method === 'HEAD') return { status: 200, headers, body: '' };
  if (accept.includes('vnd.pgrst.object')) {
    if (rows.length !== 1) return { status: 406, headers, body: JSON.stringify({ code: 'PGRST116' }) };
    return { status: 200, headers, body: JSON.stringify(rows[0]) };
  }
  return { status: 200, headers, body: JSON.stringify(rows) };
}
