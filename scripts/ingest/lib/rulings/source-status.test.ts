// RM79 (my word of 2026-12-14): "Discontinued" as a source status. T22's vocabulary, the migration that
// mirrors it, and the AniList map, where CANCELLED reads 'discontinued' since my yes of 2026-12-15.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_RULINGS } from './index';
import { MANGA_STATUS_MAP, MANGA_STATUS_VALUES, SOURCE_STATUS_ENTRIES, SOURCE_STATUS_OVERRIDES, isMangaStatus, mangaStatusFor, mangaStatusOf, sourceStatusDrift, sourceStatusWrite, stagedMangaNode, stagedSourceStatus, stagedSourceStatusDrift, isSourceClosed, untoldLine } from './source-kinds';

// vitest runs from the repo root (vite.config.ts)
const MIGRATIONS = resolve(process.cwd(), 'supabase/migrations');

/** the values of the newest migration that sets series_manga_status_check */
const newestCheck = (): string[] => {
  const files = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort();
  for (const f of files.reverse()) {
    const sql = readFileSync(resolve(MIGRATIONS, f), 'utf8');
    const m = sql.match(/add constraint series_manga_status_check check \(\s*manga_status in \(([^)]*)\)/);
    if (m) return [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
  }
  return [];
};

describe('T22: the source status vocabulary (RM79)', () => {
  it("holds 'discontinued' beside the four of before", () => {
    expect([...MANGA_STATUS_VALUES]).toEqual(['publishing', 'finished', 'hiatus', 'discontinued', 'none']);
    expect(isMangaStatus('discontinued')).toBe(true);
    expect(isMangaStatus('anime_only')).toBe(false);
    expect(isMangaStatus(null)).toBe(false);
  });

  it("is mirrored by the newest migration's series_manga_status_check, value for value", () => {
    expect(newestCheck().sort()).toEqual([...MANGA_STATUS_VALUES].sort());
  });

  it("is reached from AniList by CANCELLED alone (my yes of 2026-12-15); every other status maps as before", () => {
    expect(MANGA_STATUS_MAP).toEqual({ RELEASING: 'publishing', FINISHED: 'finished', HIATUS: 'hiatus', NOT_YET_RELEASED: 'publishing', CANCELLED: 'discontinued' });
    expect(mangaStatusOf({ status: 'CANCELLED' })).toBe('discontinued');
    for (const s of ['RELEASING', 'FINISHED', 'HIATUS', 'NOT_YET_RELEASED', 'SOMETHING_NEW', null]) {
      expect(mangaStatusOf({ status: s })).not.toBe('discontinued');
    }
    expect(mangaStatusOf(null)).toBe('none');
  });
});

// every AniList status a manga node can carry, an unknown one, an empty one, and no node at all: what the code of
// 3cd13122 (before RM79) wrote for each, pinned as literals, but CANCELLED, which reads 'discontinued' since my yes of
// 2026-12-15 (it read 'finished' before)
const TODAY: [string, { status: string | null } | null, string][] = [
  ['RELEASING', { status: 'RELEASING' }, 'publishing'],
  ['FINISHED', { status: 'FINISHED' }, 'finished'],
  ['HIATUS', { status: 'HIATUS' }, 'hiatus'],
  ['NOT_YET_RELEASED', { status: 'NOT_YET_RELEASED' }, 'publishing'],
  ['CANCELLED', { status: 'CANCELLED' }, 'discontinued'],
  ['an unknown status', { status: 'SOMETHING_NEW' }, 'publishing'],
  ['a null status', { status: null }, 'publishing'],
  ['no node', null, 'none'],
];
const NODES = TODAY.map(([, n]) => n);
const SERIES = ['one-piece', 'nana', 'outlaw-star', 'berserk', 'a-series-nobody-ruled', ''];

/** every .ts file under a folder, history/ and research/ left out */
const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? (['history', 'research', 'node_modules'].includes(d.name) ? [] : walk(resolve(dir, d.name))) : d.name.endsWith('.ts') ? [resolve(dir, d.name)] : []);
const SCANNED = [...walk(resolve(process.cwd(), 'scripts/ingest')), ...walk(resolve(process.cwd(), 'supabase/functions/_src'))].filter((f) => !f.endsWith('.test.ts'));
const rel = (f: string) => f.slice(process.cwd().length + 1);

describe('the gate: mangaStatusFor (RM79, P2)', () => {
  it.each(TODAY)('writes for %s the word of the map, for every series the map does not hold', (_name, node, word) => {
    for (const id of [...SERIES, null, undefined]) {
      expect(mangaStatusFor(id, node, {}), `${id} (empty map)`).toBe(word);
      if (id == null || !Object.prototype.hasOwnProperty.call(SOURCE_STATUS_OVERRIDES, id)) expect(mangaStatusFor(id, node), `${id}`).toBe(word);
    }
  });

  it("holds one entry, my ruling on Outlaw Star (RM79), and it wins over AniList's RELEASING", () => {
    expect(SOURCE_STATUS_ENTRIES.map((e) => [e.seriesId, e.ruleId, e.value, e.ruledBy])).toEqual([['outlaw-star', 'T32', 'discontinued', 'Sean']]);
    for (const n of NODES) expect(mangaStatusFor('outlaw-star', n)).toBe('discontinued');
    for (const id of SERIES.filter((x) => x !== 'outlaw-star')) for (const [, n, word] of TODAY) expect(mangaStatusFor(id, n)).toBe(word);
  });

  it("holds a ruled value over AniList's, for any series and any value of the vocabulary", () => {
    for (const v of MANGA_STATUS_VALUES) {
      for (const n of NODES) expect(mangaStatusFor('some-series', n, { 'some-series': v })).toBe(v);
    }
    expect(mangaStatusFor('other', { status: 'RELEASING' }, { 'some-series': 'discontinued' })).toBe('publishing');
  });

  it('fails closed on a ruled value outside the vocabulary: the write is refused, never defaulted', () => {
    for (const bad of ['cancelled', 'Discontinued', 'anime_only', '']) {
      expect(() => mangaStatusFor('some-series', { status: 'FINISHED' }, { 'some-series': bad })).toThrow(/outside the source status vocabulary/);
    }
  });

  it('scans every writer: a .ts file of scripts/ingest (not history/, not research/) or supabase/functions/_src', () => {
    expect(SCANNED.map(rel)).toEqual(expect.arrayContaining(['scripts/ingest/lib/resolve.ts', 'scripts/ingest/lib/chain.ts', 'scripts/ingest/lib/source-status-heal.ts', 'supabase/functions/_src/refresh-anilist.ts']));
    expect(SCANNED.length).toBeGreaterThan(100);
  });

  it('is the only way to mangaStatusOf: no call of it outside lib/rulings/source-kinds.ts', () => {
    const callers = SCANNED.filter((f) => rel(f) !== 'scripts/ingest/lib/rulings/source-kinds.ts' && /\bmangaStatusOf\(/.test(readFileSync(f, 'utf8')));
    expect(callers.map(rel)).toEqual([]);
  });

  /** the scan's two patterns, held once so the case that breaks a write runs the scan's own: a key in an object
   * literal (`manga_status: x`, `manga_status?: x`) and an assignment (`.manga_status = x`, never `==`) */
  const STATUS_LITERAL = /\bmanga_status\??:\s*([^,;}\n]+)/g;
  const STATUS_ASSIGNED = /\.manga_status\s*=(?!=)\s*([^;\n]+)/g;

  it('is what every manga_status written in code is: mangaStatusFor(, the shared lookup (G61), a type, or a ruling record', () => {
    const TYPE = /^(string|null)(\s*\|\s*(string|null))*\s*$/;
    const off: string[] = [];
    const literal: string[] = [];
    const assigned: string[] = [];
    const routed: string[] = [];
    for (const f of SCANNED) {
      const r = rel(f);
      // ruling records are data the writers read, never a write; source-kinds.ts holds the gate and the write patch, so it is read
      if (r.startsWith('scripts/ingest/lib/rulings/') && r !== 'scripts/ingest/lib/rulings/source-kinds.ts') continue;
      const src = readFileSync(f, 'utf8');
      // `told` is a write only where the file took it from the shared lookup
      const fromLookup = (v: string) => v.trim() === 'told' && /const told = stagedSourceStatus\(/.test(src);
      for (const m of src.matchAll(STATUS_LITERAL)) {
        if (m[1].startsWith('mangaStatusFor(') || fromLookup(m[1])) literal.push(r);
        else if (!TYPE.test(m[1])) off.push(`${r}: manga_status: ${m[1].trim()}`);
      }
      for (const m of src.matchAll(STATUS_ASSIGNED)) {
        if (m[1].startsWith('mangaStatusFor(') || fromLookup(m[1])) assigned.push(r);
        else off.push(`${r}: .manga_status = ${m[1].trim()}`);
      }
      // the patch routes: a spread or an update of sourceStatusWrite / standingSourceWrite, their definitions aside
      for (const m of src.matchAll(/(\.\.\.|update\()(sourceStatusWrite|standingSourceWrite)\(/g)) routed.push(`${r}#${m[2]}`);
    }
    expect(off).toEqual([]);
    expect([...new Set(literal)].sort()).toEqual(['scripts/ingest/lib/chain.ts', 'scripts/ingest/lib/resolve.ts', 'scripts/ingest/lib/rulings/source-kinds.ts', 'scripts/ingest/lib/source-status-heal.ts']);
    expect([...new Set(assigned)].sort()).toEqual(['scripts/ingest/lib/chain.ts']);
    expect([...new Set(routed)].sort()).toEqual([
      'scripts/ingest/lib/resolve.ts#sourceStatusWrite',
      'scripts/ingest/lib/resolve.ts#standingSourceWrite',
      'scripts/ingest/lib/source-status-heal.ts#sourceStatusWrite',
    ]);
    // the two stitched paths both take the patch: the volatile one and resolveSeries' branch
    const resolveSrc = readFileSync(resolve(process.cwd(), 'scripts/ingest/lib/resolve.ts'), 'utf8');
    expect(resolveSrc.match(/\.\.\.standingSourceWrite\(/g)).toHaveLength(2);
  });

  it('sees a write that bypasses the gate: the scan flags a bare literal and a bare assignment', () => {
    const probe = "row.manga_status = 'finished'; const x = { manga_status: d.staged };";
    expect([...probe.matchAll(STATUS_ASSIGNED)].map((m) => m[1])).toEqual(["'finished'"]);
    expect([...probe.matchAll(STATUS_LITERAL)].map((m) => m[1].trim())).toEqual(['d.staged']);
  });

  it('is registered with the other rulings: index.ts spreads SOURCE_STATUS_ENTRIES into ALL_RULINGS, whatever its length', () => {
    const index = readFileSync(resolve(process.cwd(), 'scripts/ingest/lib/rulings/index.ts'), 'utf8');
    const alias = index.match(/\bSOURCE_STATUS_ENTRIES as (\w+)\b[^;]*from '\.\/source-kinds'/)?.[1];
    expect(alias, 'SOURCE_STATUS_ENTRIES imported from ./source-kinds').toBeDefined();
    const all = index.match(/export const ALL_RULINGS: RulingEntry\[\] = \[([^\]]*)\]/)?.[1] ?? '';
    expect(all.split(',').map((x) => x.trim())).toContain(`...${alias}`);
    for (const e of SOURCE_STATUS_ENTRIES) expect(ALL_RULINGS).toContain(e);
  });
});

describe('standing rows against the map: sourceStatusDrift (the healer and ruling_violation)', () => {
  const rows = [
    { id: 'a', manga_status: 'publishing' },
    { id: 'b', manga_status: 'discontinued' },
    { id: 'c', manga_status: null },
    { id: 'd', manga_status: 'finished' },
  ];
  it('lists a stored value that is not the ruling, the stored value first', () => {
    expect(sourceStatusDrift(rows, { a: 'discontinued', b: 'discontinued', c: 'hiatus' })).toEqual({
      drift: [{ id: 'a', stored: 'publishing', ruled: 'discontinued' }, { id: 'c', stored: null, ruled: 'hiatus' }],
      refused: [],
      missing: [],
    });
  });
  it('refuses a ruling outside the vocabulary and names a ruled id no row holds', () => {
    expect(sourceStatusDrift(rows, { d: 'cancelled', z: 'discontinued' })).toEqual({
      drift: [],
      refused: [{ id: 'd', stored: 'finished', ruled: 'cancelled' }],
      missing: ['z'],
    });
  });
  it('finds nothing where every stored value is the ruling, or the map is empty', () => {
    expect(sourceStatusDrift(rows, { b: 'discontinued', d: 'finished' })).toEqual({ drift: [], refused: [], missing: [] });
    expect(sourceStatusDrift(rows, {})).toEqual({ drift: [], refused: [], missing: [] });
    expect(sourceStatusDrift([], {})).toEqual({ drift: [], refused: [], missing: [] });
  });
});

// G61 (2026-12-15): a standing row's source status read again from staging, the one lookup the refresh writers, the
// healer, the census and rekeySeries share. Each case gives the map by hand.
describe('stagedSourceStatus: the stored manga id on the head\'s staged edges (G61)', () => {
  const head = (status: string | null, id = 37438) => ({ relations: { edges: [
    { node: { id: 9, status: 'FINISHED' } },
    { node: { id, status } },
  ] } });

  it.each(TODAY.filter(([, n]) => n != null))('reads %s on the node the row names, as mangaStatusFor gives it', (_name, node, word) => {
    expect(stagedSourceStatus('a-series', 37438, head(node!.status), {})).toBe(word);
    expect(sourceStatusWrite('a-series', 37438, head(node!.status), {})).toEqual({ manga_status: word });
  });

  it("reads CANCELLED as 'discontinued' (my yes of 2026-12-15)", () => {
    expect(stagedSourceStatus('made-up-cancelled', 37438, head('CANCELLED'), {})).toBe('discontinued');
  });

  it("is 'none' where the row attaches no manga, staged head or not", () => {
    expect(stagedSourceStatus('a-series', null, head('RELEASING'), {})).toBe('none');
    expect(stagedSourceStatus('a-series', null, null, {})).toBe('none');
  });

  it('cannot tell where the stored id is not on the edges or the head is not staged: nothing is written', () => {
    expect(stagedMangaNode(1234, head('FINISHED'))).toBeUndefined();
    expect(stagedSourceStatus('a-series', 1234, head('FINISHED'), {})).toBeNull();
    expect(stagedSourceStatus('a-series', 37438, null, {})).toBeNull();
    expect(stagedSourceStatus('a-series', 37438, { relations: { edges: [] } }, {})).toBeNull();
    expect(sourceStatusWrite('a-series', 1234, head('FINISHED'), {})).toEqual({});
  });

  it('holds a ruled id over staging, a node found or not', () => {
    const map = { 'a-series': 'discontinued' };
    for (const h of [head('RELEASING'), head('FINISHED'), null]) {
      for (const id of [37438, 1234, null]) expect(stagedSourceStatus('a-series', id, h, map)).toBe('discontinued');
    }
    expect(stagedSourceStatus('other', 37438, head('RELEASING'), map)).toBe('publishing');
  });

  it('fails closed on a ruled value outside the vocabulary', () => {
    expect(() => stagedSourceStatus('a-series', 37438, head('FINISHED'), { 'a-series': 'cancelled' })).toThrow(/outside the source status vocabulary/);
  });
});

describe('standing rows against staging: stagedSourceStatusDrift (the healer and source_status_drift, G61)', () => {
  const edge = (id: number, status: string | null, chapters: number | null = null, volumes: number | null = null) => ({ node: { id, status, chapters, volumes } });
  const HEADS: Record<number, { relations: { edges: ReturnType<typeof edge>[] } }> = {
    1: { relations: { edges: [edge(101, 'FINISHED', 120, 12)] } },
    2: { relations: { edges: [edge(102, 'CANCELLED', 40, 5)] } },
    3: { relations: { edges: [edge(103, 'RELEASING', null, 3)] } },
    4: { relations: { edges: [edge(104, 'FINISHED')] } },
  };
  const headOf = (id: number | null) => (id == null ? undefined : HEADS[id]);
  const rows = [
    { id: 'finished-drift', anilist_id: 1, manga_anilist_id: 101, manga_status: 'publishing' },
    { id: 'cancelled-drift', anilist_id: 2, manga_anilist_id: 102, manga_status: 'publishing' },
    { id: 'agrees', anilist_id: 3, manga_anilist_id: 103, manga_status: 'publishing' },
    { id: 'off-edges', anilist_id: 4, manga_anilist_id: 999, manga_status: 'hiatus' },
    { id: 'unstaged', anilist_id: 77, manga_anilist_id: 105, manga_status: 'publishing' },
    { id: 'no-manga', anilist_id: 4, manga_anilist_id: null, manga_status: 'none' },
    { id: 'no-manga-drift', anilist_id: 4, manga_anilist_id: null, manga_status: 'finished' },
  ];

  it('lists exactly the rows whose stored value differs, the stored value first, and names each it cannot tell', () => {
    expect(stagedSourceStatusDrift(rows, headOf, {})).toEqual({
      drift: [
        { id: 'finished-drift', stored: 'publishing', staged: 'finished' },
        { id: 'cancelled-drift', stored: 'publishing', staged: 'discontinued' },
        { id: 'no-manga-drift', stored: 'finished', staged: 'none' },
      ],
      untold: [{ id: 'off-edges', why: 'off-edges', mangaId: 999 }, { id: 'unstaged', why: 'unstaged', headId: 77 }],
    });
  });

  it('names an untold row in one line, its manga or its head', () => {
    expect(untoldLine({ id: 'off-edges', why: 'off-edges', mangaId: 999 })).toBe("off-edges: manga 999 is not on its head's staged edges, left as stored");
    expect(untoldLine({ id: 'unstaged', why: 'unstaged', headId: 77 })).toBe('unstaged: head 77 not staged, left as stored');
    expect(untoldLine({ id: 'headless', why: 'unstaged', headId: null })).toBe('headless: head none not staged, left as stored');
  });

  it('never judges a series the map holds: its ruled case is sourceStatusDrift\'s (ruling_violation), one fault, one list', () => {
    const map = { 'finished-drift': 'publishing', 'cancelled-drift': 'hiatus', 'off-edges': 'discontinued', unstaged: 'cancelled' };
    const out = stagedSourceStatusDrift(rows, headOf, map);
    expect(out.drift.map((d) => d.id)).toEqual(['no-manga-drift']);
    expect(out.untold).toEqual([]);
    // the same rows the ruled case lists, once (the out-of-vocabulary ruling is refused there)
    expect(sourceStatusDrift(rows, map).drift.map((d) => d.id)).toEqual(['cancelled-drift', 'off-edges']);
  });

  it('finds nothing on rows that follow their staging', () => {
    expect(stagedSourceStatusDrift(rows.filter((r) => ['agrees', 'no-manga'].includes(r.id)), headOf, {}).drift).toEqual([]);
  });

});

describe('isSourceClosed: a source whose count is final (T32, my word of 2026-12-15)', () => {
  it('is true for finished and discontinued, false for every other word of the vocabulary and anything else', () => {
    expect(Object.fromEntries(MANGA_STATUS_VALUES.map((v) => [v, isSourceClosed(v)]))).toEqual({ publishing: false, finished: true, hiatus: false, discontinued: true, none: false });
    for (const x of [null, undefined, '', 'Finished', 'cancelled', 'anime_only']) expect(isSourceClosed(x)).toBe(false);
  });
});

