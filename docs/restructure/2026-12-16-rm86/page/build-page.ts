// RM86, my call 7: one franchise drawn from today's rows in the model's shape (DESIGN.md beside this folder), and the
// list of what those rows cannot say. Read-only: the database client is opened in its dry-run mode (lib/dry-run.ts), so
// no request but a read leaves this script. Same rows, same page: nothing here reads the clock.
//
//   npx tsx --env-file=<the main checkout's .env.ingest> docs/restructure/2026-12-16-rm86/page/build-page.ts --franchise naruto
//
// Writes <franchise>.html (one self-contained file: data inlined, no network at view time) and <franchise>-gaps.md
// beside this file. Every word on the page is a stored value or a word from DESIGN.md's fixed lists, mapped by the
// tables "What each piece that exists becomes" and "The fixed lists"; a thing the model needs and no row holds goes to
// the gaps file, never onto the page.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.INGEST_DRY_RUN = '1'; // read-only: lib/db.ts wraps its fetch in readOnlyFetch when this is set
const { selectAll } = await import('../../../../scripts/ingest/lib/db');
const { ENTRIES: RELATION_RULINGS } = await import('../../../../scripts/ingest/lib/rulings/relations');
const { SOURCE_CHAINS, annotationWorkLabel } = await import('../../../../scripts/ingest/lib/rulings/source-chains');
const { resolveStored, valueOf } = await import('../../../../scripts/ingest/lib/labels/index');

// ---- the model's words (DESIGN.md; my yes to every recommendation, 2026-12-16) --------------------------------------
/** The top word, written here once: "universe", my ruling of 2026-12-16 over "IP" and "franchise" (DESIGN.md, call 2). */
const FRANCHISE_WORD = 'universe'; // my ruling of 2026-12-16 (DESIGN.md, call 2); the stored key is still `franchise` until step 3

const KINDS = ['manga', 'light novel', 'novel', 'web novel', 'visual novel', 'game', 'original', 'anime series', 'film', 'OVA', 'special', 'recap'] as const;
type Kind = (typeof KINDS)[number];
const STANDINGS = ['main story', 'side story', 'another telling', 'outside the story'] as const;
type Standing = (typeof STANDINGS)[number];
const LINK_KINDS = ['adapts', 'continues', 'side story of', 'spin-off of', 'retells', 'compiles', 'crosses over with'] as const;
type LinkKind = (typeof LINK_KINDS)[number];
/** how a link reads as a sentence, in the one direction the note fixes: from the later or derived work to the one it rests on */
const LINK_VERB: Record<LinkKind, string> = {
  adapts: 'adapts',
  continues: 'continues',
  'side story of': 'is a side story of',
  'spin-off of': 'is a spin-off of',
  retells: 'retells',
  compiles: 'compiles',
  'crosses over with': 'crosses over with',
};
/** watch_order_entries.kind → a work's kind (DESIGN.md: "film · OVA · special · recap") */
const RELATED_KIND: Record<string, Kind> = { movie: 'film', ova: 'OVA', special: 'special', recap: 'recap' };
/** series.source_type → the kind of the work a series adapts (DESIGN.md "A work's kind") */
const SOURCE_KIND: Record<string, Kind> = { manga: 'manga', manhwa: 'manga', manhua: 'manga', webtoon: 'manga', light_novel: 'light novel', novel: 'novel', web_novel: 'web novel', visual_novel: 'visual novel', video_game: 'game' };
/** the opening phrase of a halo row's note (the bucket, EXISTS.md "the bucket of a halo row") */
const BUCKETS = {
  recap: 'recap / compilation',
  original: 'original side story',
  crossover: 'crossover by shared characters only',
  alternative: 'an alternative adaptation',
  own: "adapts the series' own instrument:",
  other: 'adapts another work:',
  none: 'a source with no named instrument',
} as const;
type Bucket = keyof typeof BUCKETS;

// ---- the argument ---------------------------------------------------------------------------------------------------
const argAt = process.argv.indexOf('--franchise');
const FRANCHISE = argAt > 0 ? process.argv[argAt + 1] : undefined;
if (!FRANCHISE) throw new Error('usage: build-page.ts --franchise <franchises.id>');
const HERE = dirname(fileURLToPath(import.meta.url));

// ---- rows -----------------------------------------------------------------------------------------------------------
interface FranchiseRow { id: string; title: string; title_native: string | null; base_series_id: string | null }
interface SeriesRow { id: string; title: string; afl_slug: string | null; source_type: string | null; source_relation: string | null; manga_anilist_id: number | null; start_date: string | null; franchise_id: string | null }
interface ComponentRow { series_id: string; anilist_id: number; season_order: number; episode_start: number | null; episode_end: number | null; label: string | null; kind: string }
interface RelationRow { from_series: string; to_series: string; kind: string }
interface RelatedRow { series_id: string; position: number; title: string; air_date: string | null; kind: string | null; anilist_id: number | null; relation: string | null; standing: string | null; note: string | null }
interface EpisodeRow { series_id: string; number: number; title: string; type: string; air_date: string | null }
interface ChapterRow { series_id: string; episode: number | null; seq: number; work: string | null; volume: number | null; chapter: number | null; extent: string; pages_from: number | null; pages_to: number | null; reshown: boolean; first_episode: number | null }
interface AnchorRow { series_id: string; episode: number; note: string | null; source: string; chapters_adapted: string | null }
interface ArcRow { series_id: string; ordinal: number; label: string; ep_start: number | null; ep_end: number | null; ch_start: number | null; ch_end: number | null }
interface ScopeRow { series_id: string; start_volume: number | null; start_chapter: number | null; end_volume: number | null; end_chapter: number | null; note: string | null }
interface VolumeRow { manga_anilist_id: number; volume: number; chapter_start: number | null; chapter_end: number | null }
interface MuRow { manga_anilist_id: number; title: string | null }
interface AnnotationRow { series_id: string; episode: number; kind: string; chapters: string | null; note: string | null }

const [franchise] = await selectAll<FranchiseRow>('franchises', 'id,title,title_native,base_series_id', (q) => q.eq('id', FRANCHISE));
if (!franchise) throw new Error(`no franchises row with id ${FRANCHISE}`);
const members = (await selectAll<SeriesRow>('series', 'id,title,afl_slug,source_type,source_relation,manga_anilist_id,start_date,franchise_id', (q) => q.eq('franchise_id', FRANCHISE)))
  .sort((a, b) => (a.start_date ?? '').localeCompare(b.start_date ?? '') || a.id.localeCompare(b.id));
const ids = members.map((s) => s.id);
const allSeries = await selectAll<{ id: string; afl_slug: string | null }>('series', 'id,afl_slug');
const components = await selectAll<ComponentRow>('series_components', 'series_id,anilist_id,season_order,episode_start,episode_end,label,kind', (q) => q.in('series_id', ids));
const relRows = [
  ...(await selectAll<RelationRow>('series_relations', 'from_series,to_series,kind', (q) => q.in('from_series', ids))),
  ...(await selectAll<RelationRow>('series_relations', 'from_series,to_series,kind', (q) => q.in('to_series', ids))),
];
const relations = [...new Map(relRows.map((r) => [`${r.from_series}|${r.to_series}|${r.kind}`, r])).values()].sort((a, b) => `${a.from_series}|${a.to_series}|${a.kind}`.localeCompare(`${b.from_series}|${b.to_series}|${b.kind}`));
const related = await selectAll<RelatedRow>('watch_order_entries', 'series_id,position,title,air_date,kind,anilist_id,relation,standing,note', (q) => q.in('series_id', ids));
const episodes = await selectAll<EpisodeRow>('episodes', 'series_id,number,title,type,air_date', (q) => q.in('series_id', ids));
const chapterRows = await selectAll<ChapterRow>('episode_chapters', 'series_id,episode,seq,work,volume,chapter,extent,pages_from,pages_to,reshown,first_episode', (q) => q.in('series_id', ids));
const anchors = await selectAll<AnchorRow>('chapter_anchors', 'series_id,episode,note,source,chapters_adapted', (q) => q.in('series_id', ids));
const arcRows = await selectAll<ArcRow>('series_arcs', 'series_id,ordinal,label,ep_start,ep_end,ch_start,ch_end', (q) => q.in('series_id', ids));
const scopes = await selectAll<ScopeRow>('series_scopes', 'series_id,start_volume,start_chapter,end_volume,end_chapter,note', (q) => q.in('series_id', ids));
const annotations = await selectAll<AnnotationRow>('episode_annotations', 'series_id,episode,kind,chapters,note', (q) => q.in('series_id', ids));

// ---- helpers --------------------------------------------------------------------------------------------------------
const num = (n: number) => n.toLocaleString('en-US');
const plural = (n: number, one: string, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;
/** consecutive numbers as ranges: 53–59, 61–65 */
const ranges = (ns: number[]): string => {
  const s = [...new Set(ns)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < s.length; ) {
    let j = i;
    while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
    out.push(i === j ? `${s[i]}` : `${s[i]}–${s[j]}`);
    i = j + 1;
  }
  return out.join(', ');
};
const labelOf = (table: string, column: string, key: string): string | null => {
  const r = resolveStored(table, column, key);
  if (r.kind !== 'lands') return null;
  return valueOf(r.targets[0].question, r.targets[0].value)?.label ?? null;
};
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---- the gaps (written to <franchise>-gaps.md, never drawn) --------------------------------------------------------
interface Gap { what: string; nearest: string; count: string }
const gaps: Gap[] = [];

// ---- works ----------------------------------------------------------------------------------------------------------
interface Part { label: string; format: string; start: number | null; end: number | null; order: number }
interface Arc { label: string; episodes: string; from: string }
interface Work { id: string; title: string; kind: Kind; standing: Standing | null; date: string | null; meta: string[]; seriesId?: string; mangaId?: number; parts?: Part[]; arcs?: Arc[]; order: number }
const works = new Map<string, Work>();
const animeId = (seriesId: string) => `anime-${seriesId}`;
const mangaWorkId = (id: number) => `manga-${id}`;

// a series → an anime series (DESIGN.md: "a series → a work (an anime series)")
members.forEach((s, i) => {
  const comps = components.filter((c) => c.series_id === s.id).sort((a, b) => a.season_order - b.season_order);
  works.set(animeId(s.id), {
    id: animeId(s.id), title: s.title, kind: 'anime series', standing: null, date: s.start_date, meta: [], seriesId: s.id, order: i,
    parts: comps.map((c) => ({ label: c.label ?? `Part ${c.season_order}`, format: labelOf('series_components', 'kind', c.kind) ?? c.kind, start: c.episode_start, end: c.episode_end, order: c.season_order })),
  });
});

// the source a series adapts, and the works of its reading chain → a manga (one row however many series adapt it)
const mangaIds: number[] = [];
const chainLabelOf = new Map<number, { label: string; note?: string }>();
for (const s of members) {
  for (const w of SOURCE_CHAINS[s.id]?.works ?? []) {
    if (w.anilistMangaId == null) continue;
    if (!mangaIds.includes(w.anilistMangaId)) mangaIds.push(w.anilistMangaId);
    if (!chainLabelOf.has(w.anilistMangaId)) chainLabelOf.set(w.anilistMangaId, { label: w.label, note: w.note });
  }
  if (s.manga_anilist_id != null && !mangaIds.includes(s.manga_anilist_id)) mangaIds.push(s.manga_anilist_id);
}
const volumes = mangaIds.length ? await selectAll<VolumeRow>('volume_boundaries', 'manga_anilist_id,volume,chapter_start,chapter_end', (q) => q.in('manga_anilist_id', mangaIds)) : [];
const muTitles = mangaIds.length ? await selectAll<MuRow>('ingest_mangaupdates', 'manga_anilist_id,title:raw->>title', (q) => q.in('manga_anilist_id', mangaIds)) : [];
const untitledManga: number[] = [];
const chainOnlyManga: string[] = [];
mangaIds.forEach((m, i) => {
  const adapter = members.find((s) => s.manga_anilist_id === m);
  const kind: Kind = adapter?.source_type ? SOURCE_KIND[adapter.source_type] ?? 'manga' : 'manga';
  const title = muTitles.find((r) => r.manga_anilist_id === m)?.title ?? chainLabelOf.get(m)?.label ?? null;
  if (!title) untitledManga.push(m);
  const vols = volumes.filter((v) => v.manga_anilist_id === m);
  if (!adapter && !vols.length) chainOnlyManga.push(chainLabelOf.get(m)?.label ?? `${m}`);
  works.set(mangaWorkId(m), { id: mangaWorkId(m), title: title ?? `AniList manga ${m}`, kind, standing: null, date: null, meta: vols.length ? [plural(vols.length, 'volume')] : [], mangaId: m, order: i });
});

// a film, an OVA, a special, a recap → a work; one work however many series own a row for it
interface Related { key: string; rows: RelatedRow[] }
const relatedByKey = new Map<string, Related>();
for (const r of [...related].sort((a, b) => a.series_id.localeCompare(b.series_id) || a.position - b.position)) {
  const key = r.anilist_id != null ? `${r.anilist_id}` : `${r.series_id}@${r.position}`;
  const g = relatedByKey.get(key) ?? { key, rows: [] };
  g.rows.push(r);
  relatedByKey.set(key, g);
}
const bucketOf = (note: string | null): Bucket | null => {
  for (const [b, phrase] of Object.entries(BUCKETS) as [Bucket, string][]) if ((note ?? '').startsWith(phrase)) return b;
  return null;
};
const relatedWorkId = (key: string) => `related-${key.replace(/[^a-z0-9]+/gi, '-')}`;
const noKind: string[] = [];
const twoOwners: string[] = [];
const sortedRelated = [...relatedByKey.values()].sort((a, b) => (a.rows[0].air_date ?? '9999').localeCompare(b.rows[0].air_date ?? '9999') || a.rows[0].title.localeCompare(b.rows[0].title));
sortedRelated.forEach((g, i) => {
  const first = g.rows[0];
  const kind = first.kind ? RELATED_KIND[first.kind] : undefined;
  if (!kind) { noKind.push(first.title); return; }
  if (new Set(g.rows.map((r) => r.series_id)).size > 1) twoOwners.push(first.title);
  works.set(relatedWorkId(g.key), { id: relatedWorkId(g.key), title: first.title, kind, standing: null, date: first.air_date, meta: first.air_date ? [first.air_date] : [], order: i });
});

// ---- links between works ---------------------------------------------------------------------------------------------
interface Link { from: string; to: string; kind: LinkKind; detail: string | null }
const links: Link[] = [];
const addLink = (l: Link) => {
  if (!links.some((x) => x.from === l.from && x.to === l.to && x.kind === l.kind)) links.push(l);
};

// series_relations: one direction for all. An AniList row says what to_series is to from_series; a ruled row
// (lib/rulings/relations.ts) runs newer/derived → base (I17). Which layer wrote a row has no column: it is read here
// by matching the ruling's pair, resolved slug → id as the writer does.
const idOfSlug = (slug: string) => allSeries.find((s) => s.id === slug)?.id ?? allSeries.find((s) => s.afl_slug === slug)?.id ?? null;
const ruled = new Set(RELATION_RULINGS.map((e) => `${idOfSlug(e.seriesId)}|${idOfSlug(e.value.to)}|${e.value.kind}`));
const startOf = (id: string) => members.find((s) => s.id === id)?.start_date ?? '';
const normalize = (r: RelationRow): { from: string; to: string; kind: LinkKind } | null => {
  const later = startOf(r.from_series) >= startOf(r.to_series) ? r.from_series : r.to_series;
  const earlier = later === r.from_series ? r.to_series : r.from_series;
  if (ruled.has(`${r.from_series}|${r.to_series}|${r.kind}`)) {
    const k: Record<string, LinkKind> = { sequel: 'continues', side_story: 'side story of', spin_off: 'spin-off of', remake: 'retells', alternative: 'retells' };
    return k[r.kind] ? { from: r.from_series, to: r.to_series, kind: k[r.kind] } : null;
  }
  switch (r.kind) {
    case 'sequel': return { from: r.to_series, to: r.from_series, kind: 'continues' };
    case 'prequel': return { from: r.from_series, to: r.to_series, kind: 'continues' };
    case 'side_story': return { from: r.to_series, to: r.from_series, kind: 'side story of' };
    case 'spin_off': return { from: r.to_series, to: r.from_series, kind: 'spin-off of' };
    case 'parent': return { from: r.from_series, to: r.to_series, kind: 'spin-off of' };
    case 'alternative': case 'remake': return { from: later, to: earlier, kind: 'retells' };
    default: return null;
  }
};
let relationRowsSameLink = 0;
const relationSelf: string[] = [];
const relationOutside: string[] = [];
const relationNoWord: string[] = [];
const seenRelationLinks = new Map<string, number>();
for (const r of relations) {
  if (r.from_series === r.to_series) { relationSelf.push(r.from_series); continue; }
  if (!ids.includes(r.from_series) || !ids.includes(r.to_series)) { relationOutside.push(`${r.from_series} → ${r.to_series} (${r.kind})`); continue; }
  const n = normalize(r);
  if (!n) { relationNoWord.push(`${r.from_series} → ${r.to_series} (${r.kind})`); continue; }
  const k = `${n.from}|${n.to}|${n.kind}`;
  seenRelationLinks.set(k, (seenRelationLinks.get(k) ?? 0) + 1);
  addLink({ from: animeId(n.from), to: animeId(n.to), kind: n.kind, detail: null });
}
for (const c of seenRelationLinks.values()) if (c > 1) relationRowsSameLink += c;

// a series adapts its source (series.source_relation, series.manga_anilist_id), over the range series_scopes stores
const parallel: string[] = [];
for (const s of members) {
  if (s.manga_anilist_id == null) continue;
  if (s.source_relation !== 'adaptation') { if (s.source_relation) parallel.push(`${s.title} (${s.source_relation})`); continue; }
  const sc = scopes.find((x) => x.series_id === s.id);
  let detail: string | null = null;
  if (sc) {
    const span = (from: number | null, to: number | null, unit: string) => `${unit} ${from ?? 1}${to != null ? `–${to}` : ' to the end'}`;
    detail = `${span(sc.start_chapter, sc.end_chapter, 'chapters')} · ${span(sc.start_volume, sc.end_volume, 'volumes')}`;
  }
  addLink({ from: animeId(s.id), to: mangaWorkId(s.manga_anilist_id), kind: 'adapts', detail });
}
const scopeEndInNote = scopes.filter((s) => s.end_chapter == null && /\bch \d+/.test(s.note ?? ''));

// a reading chain (SOURCE_CHAINS, I41): each work continues the one before it
const chainNoId: string[] = [];
for (const s of members) {
  const ws = SOURCE_CHAINS[s.id]?.works ?? [];
  for (const w of ws) if (w.anilistMangaId == null) chainNoId.push(w.label);
  for (let i = 1; i < ws.length; i++) {
    const a = ws[i - 1].anilistMangaId;
    const b = ws[i].anilistMangaId;
    if (a != null && b != null) addLink({ from: mangaWorkId(b), to: mangaWorkId(a), kind: 'continues', detail: null });
  }
}

// chain_source notes name a chain work by its label (the I41 gate holds the label): the series adapts that work too
const chainEpisodes = new Map<string, { from: string; to: string; eps: number[] }>();
const sideSource = new Map<string, { label: string; series: Set<string>; eps: number[] }>();
for (const a of [...annotations].sort((x, y) => x.series_id.localeCompare(y.series_id) || x.episode - y.episode)) {
  if (a.kind !== 'chain_source' && a.kind !== 'side_source') continue;
  const labels = (a.chapters ?? '').split(';').map((seg) => annotationWorkLabel(seg)).filter((l): l is string => !!l);
  for (const label of labels) {
    const chainWork = (SOURCE_CHAINS[a.series_id]?.works ?? []).find((w) => w.label.toLowerCase() === label.toLowerCase());
    if (a.kind === 'chain_source' && chainWork?.anilistMangaId != null) {
      const k = `${a.series_id}|${chainWork.anilistMangaId}`;
      const g = chainEpisodes.get(k) ?? { from: animeId(a.series_id), to: mangaWorkId(chainWork.anilistMangaId), eps: [] };
      g.eps.push(a.episode);
      chainEpisodes.set(k, g);
    } else if (a.kind === 'side_source') {
      const g = sideSource.get(label) ?? { label, series: new Set<string>(), eps: [] };
      g.series.add(a.series_id);
      g.eps.push(a.episode);
      sideSource.set(label, g);
    }
  }
}
for (const g of chainEpisodes.values()) {
  const own = members.find((s) => animeId(s.id) === g.from)?.manga_anilist_id;
  if (own != null && mangaWorkId(own) === g.to) continue; // its own source is already the adapts link above
  addLink({ from: g.from, to: g.to, kind: 'adapts', detail: `${new Set(g.eps).size === 1 ? 'episode' : 'episodes'} ${ranges(g.eps)}` });
}

// a related work's links to the series that owns its row: the bucket phrase first, then AniList's relation words
const RELATION_WORD: Record<string, (work: string, owner: string) => { from: string; to: string; kind: LinkKind }> = {
  SIDE_STORY: (w, o) => ({ from: w, to: o, kind: 'side story of' }),
  SEQUEL: (w, o) => ({ from: w, to: o, kind: 'continues' }),
  PREQUEL: (w, o) => ({ from: o, to: w, kind: 'continues' }),
  ALTERNATIVE: (w, o) => ({ from: w, to: o, kind: 'retells' }),
  SUMMARY: (w, o) => ({ from: w, to: o, kind: 'compiles' }),
  SPIN_OFF: (w, o) => ({ from: w, to: o, kind: 'spin-off of' }),
  PARENT: (w, o) => ({ from: o, to: w, kind: 'spin-off of' }),
};
const BUCKET_STANDING: Partial<Record<Bucket, Standing>> = { original: 'side story', alternative: 'another telling' };
const RELATION_STANDING: Record<string, Standing> = { SIDE_STORY: 'side story', ALTERNATIVE: 'another telling' };
const relatedNoLink: string[] = [];
const relatedOtherWork: { title: string; named: string }[] = [];
const relatedTwoWords: string[] = [];
const standingConflicts: { title: string; words: Standing[] }[] = [];
const standingNoWord: string[] = [];
const standingNone: string[] = [];
const relatedNoAdapts: string[] = [];
for (const g of relatedByKey.values()) {
  const wid = relatedWorkId(g.key);
  const work = works.get(wid);
  if (!work) continue;
  const candidates: Standing[] = [];
  let linked = false;
  for (const r of g.rows) {
    const owner = animeId(r.series_id);
    const bucket = bucketOf(r.note);
    if (r.standing === 'filler') candidates.push('outside the story');
    else if (r.standing) standingNoWord.push(`${work.title} (${r.standing})`);
    if (bucket && BUCKET_STANDING[bucket]) candidates.push(BUCKET_STANDING[bucket]!);
    const words = (r.relation ?? '').split('/').filter(Boolean);
    for (const w of words) if (RELATION_STANDING[w]) candidates.push(RELATION_STANDING[w]);
    const bucketLink: Partial<Record<Bucket, LinkKind>> = { recap: 'compiles', original: 'side story of', crossover: 'crosses over with', alternative: 'retells' };
    if (bucket && bucketLink[bucket]) { addLink({ from: wid, to: owner, kind: bucketLink[bucket]!, detail: null }); linked = true; }
    if (bucket === 'own') {
      const m = members.find((s) => s.id === r.series_id)?.manga_anilist_id;
      if (m != null) { addLink({ from: wid, to: mangaWorkId(m), kind: 'adapts', detail: null }); linked = true; }
    }
    if (bucket === 'other') {
      const named = /^adapts another work: (.+?) \(([A-Z_]+)\)/.exec(r.note ?? '');
      relatedOtherWork.push({ title: work.title, named: named ? `${named[1]} (${named[2]})` : '(unparsed)' });
    }
    if (bucket === 'none') relatedNoAdapts.push(work.title);
    const mapped = words.filter((w) => RELATION_WORD[w]);
    if (new Set(mapped.map((w) => RELATION_WORD[w]('w', 'o').kind)).size > 1) relatedTwoWords.push(`${work.title} (${r.relation})`);
    for (const w of mapped) { addLink({ ...RELATION_WORD[w](wid, owner), detail: null }); linked = true; }
  }
  if (!linked) relatedNoLink.push(`${work.title} (${[...new Set(g.rows.map((r) => r.relation ?? 'no relation'))].join(', ')})`);
  const distinct = [...new Set(candidates)];
  if (distinct.length) work.standing = distinct[0];
  else standingNone.push(work.title);
  if (distinct.length > 1) standingConflicts.push({ title: work.title, words: distinct });
}

// ---- standings of the series and the manga (DESIGN.md "A work's standing") -----------------------------------------
// main story: the franchise's base member; a chain's works. side story / another telling: what a series' own
// normalized link says. Nothing else gives a standing; a work left without one goes to the gaps.
if (franchise.base_series_id && works.has(animeId(franchise.base_series_id))) works.get(animeId(franchise.base_series_id))!.standing = 'main story';
for (const s of members) for (const w of SOURCE_CHAINS[s.id]?.works ?? []) if (w.anilistMangaId != null && works.has(mangaWorkId(w.anilistMangaId))) works.get(mangaWorkId(w.anilistMangaId))!.standing = 'main story';
for (const l of links) {
  const w = works.get(l.from);
  if (!w || w.standing || w.kind !== 'anime series' || !works.get(l.to)?.seriesId) continue;
  if (l.kind === 'side story of') w.standing = 'side story';
  if (l.kind === 'retells') w.standing = 'another telling';
}
const seriesNoStanding = [...works.values()].filter((w) => (w.kind === 'anime series' || w.mangaId != null) && !w.standing);

// ---- units: episodes, their chapters, volumes ------------------------------------------------------------------------
const epBySeries = new Map<string, EpisodeRow[]>();
for (const e of [...episodes].sort((a, b) => a.number - b.number)) epBySeries.set(e.series_id, [...(epBySeries.get(e.series_id) ?? []), e]);
const chBySeries = new Map<string, Map<number, ChapterRow[]>>();
for (const c of [...chapterRows].sort((a, b) => (a.episode ?? 0) - (b.episode ?? 0) || a.seq - b.seq)) {
  if (c.episode == null) continue;
  const m = chBySeries.get(c.series_id) ?? new Map<number, ChapterRow[]>();
  m.set(c.episode, [...(m.get(c.episode) ?? []), c]);
  chBySeries.set(c.series_id, m);
}
for (const s of members) {
  const w = works.get(animeId(s.id))!;
  const eps = epBySeries.get(s.id) ?? [];
  const withCh = chBySeries.get(s.id)?.size ?? 0;
  w.meta = [plural(eps.length, 'episode'), `${num(withCh)} with chapters`];
}

// ---- arcs: series_arcs rows, then the filler guide chart's label on each anchor (chapter_anchors.note, source afg) -----
const arcs: { workId: string; arc: Arc }[] = [];
for (const a of [...arcRows].sort((x, y) => x.series_id.localeCompare(y.series_id) || x.ordinal - y.ordinal)) {
  const eps = a.ep_start != null ? `episodes ${a.ep_start}${a.ep_end != null && a.ep_end !== a.ep_start ? `–${a.ep_end}` : ''}` : '';
  const chs = a.ch_start != null ? `chapters ${a.ch_start}${a.ch_end != null ? `–${a.ch_end}` : ' on'}` : '';
  arcs.push({ workId: animeId(a.series_id), arc: { label: a.label, episodes: [eps, chs].filter(Boolean).join(' · '), from: 'arc row' } });
}
for (const s of members) {
  const labelled = anchors.filter((a) => a.series_id === s.id && a.source === 'afg' && a.note).sort((a, b) => a.episode - b.episode);
  const order: string[] = [];
  const eps = new Map<string, number[]>();
  for (const a of labelled) {
    if (!eps.has(a.note!)) { order.push(a.note!); eps.set(a.note!, []); }
    eps.get(a.note!)!.push(a.episode);
  }
  for (const label of order) arcs.push({ workId: animeId(s.id), arc: { label, episodes: `episodes ${ranges(eps.get(label)!)}`, from: 'chart label' } });
}
for (const { workId, arc } of arcs) { const w = works.get(workId)!; w.arcs = [...(w.arcs ?? []), arc]; }
const arcWords = /\barcs?\b/i;
const arcInText = {
  annotations: annotations.filter((a) => arcWords.test(a.note ?? '') || arcWords.test(a.chapters ?? '')).length,
  anchors: anchors.filter((a) => a.source !== 'afg' && (arcWords.test(a.note ?? '') || arcWords.test(a.chapters_adapted ?? ''))).length,
  titles: episodes.filter((e) => arcWords.test(e.title)).length,
};
const seriesNoArcs = members.filter((s) => !arcs.some((a) => a.workId === animeId(s.id)));

// ---- the gaps, in my voice ------------------------------------------------------------------------------------------
const W = (id: string) => works.get(id)?.title ?? id;
if (sideSource.size) {
  const novels = [...sideSource.values()];
  gaps.push({
    what: `A work named only in a note has no row: ${novels.map((n) => `${n.label} (${[...n.series].map((s) => W(animeId(s))).join(', ')} ${n.eps.length === 1 ? 'episode' : 'episodes'} ${ranges(n.eps)})`).join('; ')}`,
    nearest: 'the label before the colon of a `side_source` note (`episode_annotations.chapters`); author and kind of work only in `note`',
    count: `${plural(novels.length, 'name')} on ${plural(novels.reduce((t, n) => t + n.eps.length, 0), 'note')}`,
  });
}
const workColumn = chapterRows.filter((c) => c.work);
if (workColumn.length) {
  const names = [...new Set(workColumn.map((c) => c.work!))];
  gaps.push({
    what: `An episode's chapter row names another work by a typed name that points at no row: ${names.map((n) => `"${n}"`).join(', ')}${names.some((n) => !sideSource.has(n)) ? ', a second name beside the note\'s label for the same work' : ''}`,
    nearest: '`episode_chapters.work`',
    count: plural(workColumn.length, 'row'),
  });
}
if (relatedOtherWork.length) gaps.push({
  what: `A film or special adapts a work named only in its note: ${relatedOtherWork.map((r) => `${r.title} adapts ${r.named}`).join('; ')}`,
  nearest: 'the "adapts another work:" opening of `watch_order_entries.note`',
  count: plural(relatedOtherWork.length, 'work'),
});
if (chainOnlyManga.length || chainNoId.length) gaps.push({
  what: `A reading-chain work is a ruling, not a row: ${[...chainOnlyManga, ...chainNoId].join(', ')} has no volumes and no title row; the page draws it from its AniList id and label`,
  nearest: '`SOURCE_CHAINS` in `scripts/ingest/lib/rulings/source-chains.ts` (I41)',
  count: plural(chainOnlyManga.length + chainNoId.length, 'work'),
});
gaps.push({
  what: `A manga has no row of its own: its title is read from MangaUpdates' staging copy${untitledManga.length ? `, and ${untitledManga.length} has none` : ''}`,
  nearest: '`series.manga_anilist_id`; `ingest_mangaupdates.raw` title',
  count: plural(mangaIds.length, 'manga', 'manga'),
});
if (relationRowsSameLink) gaps.push({
  what: 'A link between two series is stored both ways: AniList\'s row and the ruled row say the same "continues" in opposite directions',
  nearest: '`series_relations` (which layer wrote a row has no column; read here against `lib/rulings/relations.ts`)',
  count: `${plural(relationRowsSameLink, 'row')} for ${plural([...seenRelationLinks.values()].filter((c) => c > 1).length, 'link')}`,
});
if (relationSelf.length) gaps.push({ what: `A series is linked to itself: ${relationSelf.join(', ')}`, nearest: '`series_relations`', count: plural(relationSelf.length, 'row') });
if (relationOutside.length) gaps.push({ what: `A link reaches a series outside this ${FRANCHISE_WORD}: ${relationOutside.join('; ')}`, nearest: '`series_relations`', count: plural(relationOutside.length, 'row') });
if (relationNoWord.length) gaps.push({ what: `A link between series has no word in the list: ${relationNoWord.join('; ')}`, nearest: '`series_relations.kind`', count: plural(relationNoWord.length, 'row') });
if (parallel.length) gaps.push({ what: `A series stands to its source in a way the list has no word for: ${parallel.join(', ')}`, nearest: '`series.source_relation`', count: plural(parallel.length, 'series', 'series') });
if (seriesNoStanding.length) gaps.push({
  what: `A series or a manga has no standing: ${seriesNoStanding.map((w) => `${w.title} (${w.kind})`).join(', ')}. Only the ${FRANCHISE_WORD}'s base and a chain's works say "main story"; a series that continues one says nothing`,
  nearest: '`franchises.base_series_id`; `series_relations` sequel; `SOURCE_CHAINS`',
  count: plural(seriesNoStanding.length, 'work'),
});
if (standingNone.length) gaps.push({
  what: `A film, OVA or special has no standing: ${standingNone.join('; ')}`,
  nearest: '`watch_order_entries.standing` null; the note opens "a source with no named instrument" or "adapts another work:"',
  count: plural(standingNone.length, 'work'),
});
const conflictPairs = [...new Set(standingConflicts.map((c) => c.words.join(' / ')))];
if (standingConflicts.length) gaps.push({
  what: `Two of today's facts give a work two standings (${conflictPairs.join('; ')}); the page shows the first, by the order stored standing, the note's opening, AniList's word${standingConflicts.length <= 3 ? `: ${standingConflicts.map((c) => c.title).join('; ')}` : ''}`,
  nearest: '`watch_order_entries.standing` filler beside "original side story" or AniList\'s SIDE_STORY',
  count: plural(standingConflicts.length, 'work'),
});
if (standingNoWord.length) gaps.push({ what: `A related work's stored standing has no word in the list: ${standingNoWord.join('; ')}`, nearest: '`watch_order_entries.standing` canon or mixed', count: plural(standingNoWord.length, 'row') });
if (relatedNoLink.length) gaps.push({
  what: `A related work has no link to its series but AniList's word the list has no match for: ${relatedNoLink.join('; ')}`,
  nearest: '`watch_order_entries.relation` OTHER',
  count: plural(relatedNoLink.length, 'work'),
});
if (relatedTwoWords.length) gaps.push({ what: `AniList gives one pair two words, so the page draws two links: ${[...new Set(relatedTwoWords)].join('; ')}`, nearest: '`watch_order_entries.relation`', count: plural(relatedTwoWords.length, 'row') });
if (twoOwners.length) gaps.push({ what: `One work is stored once per series that owns it, and drawn once here: ${twoOwners.join('; ')}`, nearest: '`watch_order_entries` keyed by series and position', count: plural(twoOwners.length, 'work') });
if (noKind.length) gaps.push({ what: `A related work has no kind and is left off the page: ${noKind.join('; ')}`, nearest: '`watch_order_entries.kind` null', count: plural(noKind.length, 'row') });
if (relatedNoAdapts.length) gaps.push({
  what: 'A film, OVA or special has no "adapts" link: no row says what it is drawn from',
  nearest: 'the "a source with no named instrument" opening of `watch_order_entries.note`',
  count: plural(new Set(relatedNoAdapts).size, 'work'),
});
if (scopeEndInNote.length) gaps.push({
  what: `Where a series' range of the manga ends is only in a note: ${scopeEndInNote.map((s) => `${W(animeId(s.series_id))}, "${s.note}"`).join('; ')}`,
  nearest: '`series_scopes.end_chapter` null (read as "to the end")',
  count: plural(scopeEndInNote.length, 'series', 'series'),
});
if (seriesNoArcs.length) gaps.push({
  what: `No arc row and no chart label: ${seriesNoArcs.map((s) => s.title).join(', ')}; arcs there are named only in sentences`,
  nearest: `\`episode_annotations\` notes (${num(arcInText.annotations)}), \`chapter_anchors\` notes and chapter sentences (${num(arcInText.anchors)}), episode titles (${num(arcInText.titles)}), across the ${FRANCHISE_WORD}`,
  count: plural(arcInText.annotations + arcInText.anchors + arcInText.titles, 'sentence'),
});
if (arcs.some((a) => a.arc.from === 'chart label')) gaps.push({
  what: 'A chart label sits only on the episodes the chart gives a chapter, so an arc\'s span has holes where its filler episodes are',
  nearest: '`chapter_anchors.note` on source afg rows',
  count: plural(anchors.filter((a) => a.source === 'afg' && a.note).length, 'row'),
});
const unnamedParts = [...works.values()].flatMap((w) => w.parts ?? []).filter((p) => /^Part \d+$/.test(p.label));
if (unnamedParts.length) gaps.push({ what: 'A part has no name of its own; the page calls it by its place', nearest: '`series_components.label` null', count: plural(unnamedParts.length, 'part') });
const reshownNoFirst = chapterRows.filter((c) => c.reshown && c.first_episode == null);
if (reshownNoFirst.length) gaps.push({ what: 'A chapter shown again does not say which episode showed it first, so "shows again" points nowhere', nearest: '`episode_chapters.first_episode` null on a re-shown row', count: plural(reshownNoFirst.length, 'row') });
const unlinked = members.map((s) => ({ s, eps: epBySeries.get(s.id)?.length ?? 0, withCh: chBySeries.get(s.id)?.size ?? 0 })).filter((x) => x.eps && x.withCh < x.eps);
if (unlinked.length) gaps.push({
  what: `An episode has no chapter rows: ${unlinked.map((x) => `${x.s.title} ${num(x.eps - x.withCh)} of ${num(x.eps)}`).join('; ')}`,
  nearest: '`episode_chapters`; the older `chapter_anchors` sentence',
  count: plural(unlinked.reduce((t, x) => t + x.eps - x.withCh, 0), 'episode'),
});

// ---- the page --------------------------------------------------------------------------------------------------------
const kindOrder = (k: Kind) => KINDS.indexOf(k);
const workList = [...works.values()].sort((a, b) => kindOrder(a.kind) - kindOrder(b.kind) || a.order - b.order);
const ref = (id: string) => {
  const w = works.get(id)!;
  return `<a class="ref" href="#${w.id}" data-work="${w.id}">${esc(w.title)}</a> <span class="kind">${esc(w.kind)}</span>`;
};
const sentence = (l: Link) => `<li>${ref(l.from)} <span class="verb">${LINK_VERB[l.kind]}</span> ${ref(l.to)}${l.detail ? ` <span class="detail">${esc(l.detail)}</span>` : ''}</li>`;
const linksSorted = [...links].sort((a, b) => LINK_KINDS.indexOf(a.kind) - LINK_KINDS.indexOf(b.kind) || (works.get(a.from)!.order - works.get(b.from)!.order) || kindOrder(works.get(a.from)!.kind) - kindOrder(works.get(b.from)!.kind) || a.to.localeCompare(b.to));

const workHtml = (w: Work) => {
  const own = linksSorted.filter((l) => l.from === w.id || l.to === w.id);
  const body: string[] = [];
  if (own.length) body.push(`<h4>Links</h4><ul class="sentences">${own.map(sentence).join('')}</ul>`);
  if (w.arcs?.length) body.push(`<h4>Arcs</h4><ul class="rows">${w.arcs.map((a) => `<li><span class="name">${esc(a.label)}</span> <span class="detail">${esc(a.episodes)}</span></li>`).join('')}</ul>`);
  if (w.parts?.length) {
    body.push(`<h4>Parts</h4>${w.parts.map((p, i) => `<div class="part"><p class="part-head"><span class="name">${esc(p.label)}</span> <span class="kind">${esc(p.format)}</span> <span class="detail">${p.start != null ? `episodes ${p.start}–${p.end ?? ''}` : 'no episodes of its own'}</span></p><div class="units" data-series="${esc(w.seriesId!)}" data-part="${i}" data-start="${p.start ?? ''}" data-end="${p.end ?? ''}"></div><div class="unit-detail" hidden></div></div>`).join('')}`);
  }
  if (w.mangaId != null && volumes.some((v) => v.manga_anilist_id === w.mangaId)) body.push(`<h4>Volumes</h4><div class="part"><div class="units" data-manga="${w.mangaId}"></div><div class="unit-detail" hidden></div></div>`);
  if (!body.length) body.push('<p class="detail">No links, parts or units stored.</p>');
  return `<details class="work" id="${w.id}"><summary><span class="title">${esc(w.title)}</span> <span class="kind">${esc(w.kind)}</span>${w.standing ? ` <span class="standing">${w.standing}</span>` : ''}${w.meta.length ? ` <span class="detail">${esc(w.meta.join(' · '))}</span>` : ''}</summary><div class="body">${body.join('')}</div></details>`;
};
const groups = KINDS.filter((k) => workList.some((w) => w.kind === k));
const worksHtml = groups.map((k) => {
  const ws = workList.filter((w) => w.kind === k);
  return `<section class="group"><h3>${esc(k.charAt(0).toUpperCase() + k.slice(1))} <span class="count">${ws.length}</span></h3>${ws.map(workHtml).join('')}</section>`;
}).join('');
const linkGroups = LINK_KINDS.filter((k) => links.some((l) => l.kind === k));
const linksHtml = linkGroups.map((k) => {
  const ls = linksSorted.filter((l) => l.kind === k);
  return `<section class="group"><h3>${esc(k.charAt(0).toUpperCase() + k.slice(1))} <span class="count">${ls.length}</span></h3><ul class="sentences">${ls.map(sentence).join('')}</ul></section>`;
}).join('');
const arcsHtml = arcs.length ? `<section class="block"><h2>Arcs <span class="count">${arcs.length}</span></h2><ul class="rows">${arcs.map(({ workId, arc }) => `<li><span class="name">${esc(arc.label)}</span> ${ref(workId)} <span class="detail">${esc(arc.episodes)}</span></li>`).join('')}</ul></section>` : '';
const standingCounts = STANDINGS.map((s) => [s, workList.filter((w) => w.standing === s).length] as const).filter(([, n]) => n > 0);

// the client's data: units only, keyed small (one self-contained file, nothing fetched at view time)
const TYPE_KEYS = ['canon', 'mixed', 'filler'];
const EXTENT_KEYS = [...new Set(chapterRows.map((c) => c.extent))].sort();
const data = {
  types: Object.fromEntries(TYPE_KEYS.map((t) => [t, labelOf('episodes', 'type', t) ?? t])),
  extents: Object.fromEntries(EXTENT_KEYS.map((e) => [e, labelOf('episode_chapters', 'extent', e) ?? e])),
  reshown: labelOf('episode_chapters', 'reshown', 'true') ?? 'reshown',
  episodes: Object.fromEntries(members.map((s) => [s.id, (epBySeries.get(s.id) ?? []).map((e) => [e.number, e.type, e.title, e.air_date])])),
  chapters: Object.fromEntries(members.map((s) => [s.id, Object.fromEntries([...(chBySeries.get(s.id) ?? new Map<number, ChapterRow[]>()).entries()].map(([ep, rows]) => [ep, rows.map((c) => [c.chapter, c.volume, c.work, c.extent, c.pages_from, c.pages_to, c.reshown, c.first_episode])]))])),
  volumes: Object.fromEntries(mangaIds.map((m) => [m, volumes.filter((v) => v.manga_anilist_id === m).sort((a, b) => a.volume - b.volume).map((v) => [v.volume, v.chapter_start, v.chapter_end])])),
};
const unknownExtents = EXTENT_KEYS.filter((e) => !labelOf('episode_chapters', 'extent', e));
if (unknownExtents.length) gaps.push({ what: `An extent has no agreed label: ${unknownExtents.join(', ')}`, nearest: '`scripts/ingest/lib/labels/`', count: plural(unknownExtents.length, 'word') });

// the tokens the page wears, copied by name from src/index.css (the one shipped palette, syntax; it is dark, and the
// product has no light palette: docs DESIGN_SYSTEM/foundations.md §1.1)
const CSS = `
:root, [data-theme='syntax'] {
  color-scheme: dark;
  --background: 220 13% 8%;
  --foreground: 210 17% 82%;
  --card: 220 13% 10%;
  --popover: 220 13% 14%;
  --primary: 199 89% 70%;
  --secondary: 220 9% 20%;
  --muted: 220 9% 15%;
  --muted-foreground: 210 10% 55%;
  --type-canon: 199 72% 62%;
  --type-mixed: 38 80% 62%;
  --type-filler: 330 62% 64%;
  --syntax-keyword: 270 70% 70%;
  --syntax-number: 36 90% 65%;
  --syntax-key: 185 80% 60%;
  --syntax-string: 142 70% 60%;
  --border: 220 9% 25%;
  --ring: 199 89% 70%;
  --radius: 0.125rem;
  --spacing: 0.25rem;
  --font-mono: 'IBM Plex Mono', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --text-xs: 0.75rem;
  --text-xs--line-height: calc(1 / 0.75);
  --text-sm: 0.875rem;
  --text-sm--line-height: calc(1.25 / 0.875);
  --text-label: var(--text-xs);
  --text-body: var(--text-sm);
  --text-heading-3: 18px;
  --text-heading-3--line-height: 1.25;
  --spacing-loose: calc(var(--spacing) * 6);
  --spacing-region: calc(var(--spacing) * 4);
  --spacing-tight: calc(var(--spacing) * 3);
  --spacing-label: calc(var(--spacing) * 1);
  --spacing-label-block: calc(var(--spacing) * 2);
}
* { box-sizing: border-box; border-color: hsl(var(--border)); }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: hsl(var(--background)); color: hsl(var(--foreground)); font-family: var(--font-mono); font-size: var(--text-body); line-height: var(--text-sm--line-height); }
.container { margin-inline: auto; padding-inline: 2rem; padding-block: var(--spacing-loose); max-width: 1400px; }
@media (width < 640px) { .container { padding-inline: var(--spacing-region); } }
h1 { font-size: var(--text-heading-3); line-height: var(--text-heading-3--line-height); font-weight: 600; margin: 0; color: hsl(var(--syntax-string)); }
h2, h3, h4 { font-size: var(--text-label); line-height: var(--text-xs--line-height); font-weight: 400; margin: 0; color: hsl(var(--muted-foreground)); }
h2 { color: hsl(var(--syntax-key)); padding-bottom: var(--spacing-label-block); border-bottom: 1px dashed hsl(var(--border)); margin-bottom: var(--spacing-tight); }
h3 { margin: var(--spacing-region) 0 var(--spacing-label-block); }
h4 { margin: var(--spacing-tight) 0 var(--spacing-label); }
.sub { margin: var(--spacing-label) 0 0; color: hsl(var(--syntax-key)); font-size: var(--text-label); line-height: var(--text-xs--line-height); }
.desc { margin: var(--spacing-label-block) 0 0; color: hsl(var(--muted-foreground)); }
header { margin-bottom: 0; }
.block { margin-top: var(--spacing-loose); }
.count { color: hsl(var(--syntax-number)); font-variant-numeric: tabular-nums; }
.tally { display: flex; flex-wrap: wrap; gap: var(--spacing-label) var(--spacing-region); margin: var(--spacing-tight) 0 0; padding: 0; list-style: none; font-size: var(--text-label); line-height: var(--text-xs--line-height); color: hsl(var(--muted-foreground)); }
.work { background: hsl(var(--card)); border: 1px dashed hsl(var(--border)); border-radius: var(--radius); margin-bottom: var(--spacing-label-block); }
.work > summary { cursor: pointer; padding: var(--spacing-label-block) var(--spacing-tight); display: block; list-style: none; }
.work > summary::-webkit-details-marker { display: none; }
.work > summary::before { content: '+'; color: hsl(var(--muted-foreground)); margin-right: 1ch; }
.work[open] > summary::before { content: '−'; }
.work[open] > summary { border-bottom: 1px dashed hsl(var(--border)); }
.work > summary:focus-visible, .ref:focus-visible, .cell:focus-visible, .jump:focus-visible { outline: 2px solid hsl(var(--ring)); outline-offset: 2px; }
.title { color: hsl(var(--syntax-string)); font-weight: 600; overflow-wrap: anywhere; }
.kind { color: hsl(var(--muted-foreground)); font-size: var(--text-label); line-height: var(--text-xs--line-height); }
.standing { color: hsl(var(--syntax-keyword)); font-size: var(--text-label); line-height: var(--text-xs--line-height); }
.detail { color: hsl(var(--muted-foreground)); font-size: var(--text-label); line-height: var(--text-xs--line-height); font-variant-numeric: tabular-nums; }
.body { padding: 0 var(--spacing-tight) var(--spacing-tight); }
.sentences, .rows { list-style: none; margin: 0; padding: 0; }
.sentences li, .rows li { padding: var(--spacing-label) 0; overflow-wrap: anywhere; }
.sentences li + li, .rows li + li { border-top: 1px dashed hsl(var(--border) / 0.5); }
.verb { color: hsl(var(--syntax-key)); }
.ref { color: hsl(var(--syntax-string)); text-decoration: none; border-bottom: 1px dashed hsl(var(--syntax-string) / 0.45); }
.ref:hover { border-bottom-style: solid; }
.name { color: hsl(var(--foreground)); }
.part { margin-bottom: var(--spacing-tight); }
.part-head { margin: 0 0 var(--spacing-label-block); display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--spacing-label) var(--spacing-label-block); }
.legend { display: flex; flex-wrap: wrap; gap: var(--spacing-label) var(--spacing-tight); margin: 0 0 var(--spacing-label-block); padding: 0; list-style: none; font-size: var(--text-label); line-height: var(--text-xs--line-height); color: hsl(var(--muted-foreground)); }
.units .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(calc(var(--spacing) * 10), 1fr)); gap: var(--spacing-label); }
.cell { font: inherit; font-size: var(--text-label); line-height: var(--text-xs--line-height); font-variant-numeric: tabular-nums; background: hsl(var(--background)); border: 1px dashed hsl(var(--border)); border-radius: var(--radius); padding: var(--spacing-label) 0; cursor: pointer; color: hsl(var(--foreground)); }
.cell.canon { color: hsl(var(--type-canon)); }
.cell.mixed { color: hsl(var(--type-mixed)); }
.cell.filler { color: hsl(var(--type-filler)); }
.cell.empty { opacity: 0.45; }
.cell[aria-pressed='true'] { background: hsl(var(--popover)); border-style: solid; border-color: currentColor; opacity: 1; }
.t-canon { color: hsl(var(--type-canon)); }
.t-mixed { color: hsl(var(--type-mixed)); }
.t-filler { color: hsl(var(--type-filler)); }
.runs { display: grid; gap: var(--spacing-label); }
.run > summary { cursor: pointer; list-style: none; display: flex; align-items: center; gap: var(--spacing-label-block); padding: var(--spacing-label) 0; }
.run > summary::-webkit-details-marker { display: none; }
.run > summary:focus-visible { outline: 2px solid hsl(var(--ring)); outline-offset: 2px; }
.run[open] > summary { margin-bottom: var(--spacing-label); }
.range { flex: none; width: 9ch; color: hsl(var(--syntax-number)); font-size: var(--text-label); line-height: var(--text-xs--line-height); font-variant-numeric: tabular-nums; }
.strip { flex: 1; min-width: 0; display: flex; gap: 1px; height: calc(var(--spacing) * 3); }
.seg { flex: 1; min-width: 0; }
.seg.canon { background: hsl(var(--type-canon)); }
.seg.mixed { background: hsl(var(--type-mixed)); }
.seg.filler { background: hsl(var(--type-filler)); }
.seg.empty { opacity: 0.45; }
.run .grid { margin-bottom: var(--spacing-label-block); }
.grid > .unit-detail { grid-column: 1 / -1; margin: 0; }
.unit-detail { margin-top: var(--spacing-label-block); background: hsl(var(--popover)); border: 1px dashed hsl(var(--border)); border-radius: var(--radius); padding: var(--spacing-label-block) var(--spacing-tight); }
.unit-detail p { margin: 0; }
.unit-detail .head { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--spacing-label) var(--spacing-label-block); }
.unit-detail .ep-title { color: hsl(var(--syntax-string)); margin-top: var(--spacing-label); overflow-wrap: anywhere; }
.unit-detail h4 { margin-top: var(--spacing-tight); }
.num { color: hsl(var(--syntax-number)); font-variant-numeric: tabular-nums; }
.jump { font: inherit; color: hsl(var(--syntax-string)); background: none; border: 0; border-bottom: 1px dashed hsl(var(--syntax-string) / 0.45); padding: 0; cursor: pointer; }
.columns { display: grid; gap: 0 var(--spacing-loose); }
@media (width >= 1024px) { .columns { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); align-items: start; } }
`;

// the page's script: draws a part's units when its work opens, an episode's chapters when it is picked, and follows a
// link to the work it names
const SCRIPT = `
const D = JSON.parse(document.getElementById('units').textContent);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const join = (parent, ...kids) => { for (const k of kids) if (k) parent.append(k, ' '); return parent; };
function epDetail(box, series, n, jump) {
  const ep = D.episodes[series].find((e) => e[0] === n);
  const rows = (D.chapters[series] || {})[n] || [];
  box.replaceChildren();
  box.hidden = false;
  const head = join(el('p', 'head'), el('span', 'name', 'Episode ' + n), el('span', 't-' + ep[1], D.types[ep[1]] || ep[1]), ep[3] ? el('span', 'detail', ep[3]) : null);
  box.append(head);
  if (ep[2]) box.append(el('p', 'ep-title', ep[2]));
  box.append(el('h4', null, rows.length ? 'Adapts ' + rows.length + (rows.length === 1 ? ' chapter' : ' chapters') : 'No chapters stored'));
  if (!rows.length) return;
  const ul = el('ul', 'rows');
  for (const [ch, vol, work, extent, pf, pt, reshown, first] of rows) {
    const li = el('li');
    const what = work ? work + (vol != null ? ' volume ' + vol : '') + (ch != null ? ' chapter ' + ch : '') : (ch != null ? 'Chapter ' + ch : 'Volume ' + vol);
    join(li, el('span', work ? 'name' : 'num', what), el('span', 'detail', D.extents[extent] || extent));
    if (pf != null) li.append(el('span', 'detail', 'pages ' + pf + (pt != null && pt !== pf ? '–' + pt : '')), ' ');
    if (reshown) {
      li.append(el('span', 'detail', D.reshown + (first != null ? ', first in' : '')), ' ');
      if (first != null) { const b = el('button', 'jump', 'episode ' + first); b.type = 'button'; b.addEventListener('click', () => jump(first)); li.append(b); }
    }
    ul.append(li);
  }
  box.append(ul);
}
// the detail opens under the row of the cell it belongs to, so it is read beside what was picked
function place(grid, cell, box) {
  const row = [...grid.querySelectorAll('.cell')].filter((c) => c.offsetTop === cell.offsetTop);
  row[row.length - 1].after(box);
  box.hidden = false;
}
function press(grid, cell) {
  for (const o of grid.querySelectorAll('.cell')) o.setAttribute('aria-pressed', 'false');
  cell.setAttribute('aria-pressed', 'true');
}
// a part's episodes, BLOCK at a time: a strip of the block's types reads at a glance, and opens to its numbered cells
const BLOCK = 50;
function drawEpisodes(holder) {
  const series = holder.dataset.series;
  const start = Number(holder.dataset.start), end = Number(holder.dataset.end);
  const box = holder.nextElementSibling;
  const chs = D.chapters[series] || {};
  const legend = el('ul', 'legend');
  for (const t of ['canon', 'mixed', 'filler']) legend.append(el('li', 't-' + t, D.types[t]));
  legend.append(el('li', null, 'Faint: ' + D.types.canon.toLowerCase() + ' or ' + D.types.mixed.toLowerCase() + ' with no chapters stored'));
  const eps = D.episodes[series].filter(([n]) => holder.dataset.start === '' || (n >= start && (holder.dataset.end === '' || n <= end)));
  const blocks = new Map();
  for (const ep of eps) {
    const k = Math.floor((ep[0] - 1) / BLOCK);
    if (!blocks.has(k)) blocks.set(k, []);
    blocks.get(k).push(ep);
  }
  const cells = new Map();
  const opener = new Map();
  const list = el('div', 'runs');
  for (const group of blocks.values()) {
    const d = el('details', 'run');
    const s = el('summary');
    s.append(el('span', 'range', group[0][0] + '–' + group[group.length - 1][0]));
    const strip = el('span', 'strip');
    strip.setAttribute('aria-hidden', 'true');
    for (const [n, type] of group) strip.append(el('span', 'seg ' + type + (chs[n] || type === 'filler' ? '' : ' empty')));
    s.append(strip);
    d.append(s);
    const grid = el('div', 'grid');
    const draw = () => {
      if (grid.childElementCount) return;
      for (const [n, type] of group) {
        const b = el('button', 'cell ' + type + (chs[n] || type === 'filler' ? '' : ' empty'), String(n));
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', 'Episode ' + n + ', ' + (D.types[type] || type));
        b.addEventListener('click', () => {
          for (const g of list.querySelectorAll('.grid')) for (const o of g.querySelectorAll('.cell')) o.setAttribute('aria-pressed', 'false');
          b.setAttribute('aria-pressed', 'true');
          epDetail(box, series, n, (m) => pick(m));
          place(grid, b, box);
        });
        cells.set(n, b);
        grid.append(b);
      }
    };
    d.addEventListener('toggle', () => { if (d.open) draw(); else if (grid.contains(box)) box.hidden = true; });
    for (const [n] of group) opener.set(n, () => { d.open = true; draw(); });
    d.append(grid);
    list.append(d);
  }
  const pick = (n) => {
    const open = opener.get(n);
    if (!open) return;
    open();
    const c = cells.get(n);
    c.click();
    c.focus({ preventScroll: true });
    c.scrollIntoView({ block: 'center' });
  };
  holder.append(legend, list);
}
function drawVolumes(holder) {
  const box = holder.nextElementSibling;
  const grid = el('div', 'grid');
  for (const [v, from, to] of D.volumes[holder.dataset.manga]) {
    const b = el('button', 'cell', String(v));
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', 'Volume ' + v);
    b.addEventListener('click', () => {
      press(grid, b);
      box.replaceChildren(join(el('p', 'head'), el('span', 'name', 'Volume ' + v), el('span', 'num', from == null ? 'chapters not stored' : 'chapters ' + from + (to != null ? '–' + to : ' on'))));
      place(grid, b, box);
    });
    grid.append(b);
  }
  holder.append(grid);
}
for (const d of document.querySelectorAll('details.work')) {
  d.addEventListener('toggle', () => {
    if (!d.open) return;
    for (const h of d.querySelectorAll('.units')) {
      if (h.childElementCount) continue;
      if (h.dataset.series) drawEpisodes(h); else drawVolumes(h);
    }
  });
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a.ref');
  if (!a) return;
  const target = document.getElementById(a.dataset.work);
  if (!target) return;
  e.preventDefault();
  target.open = true;
  target.scrollIntoView({ block: 'start' });
  target.querySelector('summary').focus({ preventScroll: true });
});
`;
new Function(SCRIPT); // kit K68: a script the template left unparseable fails here, not in the browser

const episodeCount = members.reduce((t, s) => t + (epBySeries.get(s.id)?.length ?? 0), 0);
const html = `<!doctype html>
<html lang="en" data-theme="syntax">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(franchise.title)}: one ${FRANCHISE_WORD} in the RM86 shape</title>
<style>${CSS}</style>
</head>
<body>
<main class="container">
<header>
<h1>${esc(franchise.title)}</h1>
<p class="sub">${esc(FRANCHISE_WORD.charAt(0).toUpperCase() + FRANCHISE_WORD.slice(1))} · ${plural(works.size, 'work')} · ${plural(links.length, 'link')} · ${plural(episodeCount, 'episode')}</p>
<p class="desc">Every work, link, part, unit and arc here is read from today's stored rows.</p>
<ul class="tally">${standingCounts.map(([s, n]) => `<li><span class="standing">${s}</span> <span class="count">${n}</span></li>`).join('')}</ul>
</header>
<div class="columns">
<section class="block"><h2>Works <span class="count">${works.size}</span></h2>${worksHtml}</section>
<div>
<section class="block"><h2>Links between works <span class="count">${links.length}</span></h2>${linksHtml}</section>
${arcsHtml}
</div>
</div>
</main>
<script type="application/json" id="units">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script>${SCRIPT}</script>
</body>
</html>
`;
writeFileSync(join(HERE, `${FRANCHISE}.html`), html);

const md = `# ${franchise.title}: what today's rows cannot say

GENERATED by \`build-page.ts\` beside this file, from the same rows as \`${FRANCHISE}.html\`; never edited by hand.

My call 7 (RM86, \`../DESIGN.md\`): a page of one real ${FRANCHISE_WORD} drawn from today's rows before step 1 is built. The page draws only what a row holds; this is what the model needs that no row holds, each with the nearest stored fact and its count.

${gaps.map((g) => `- **${g.what}.** Nearest: ${g.nearest}. Count: ${g.count}.`).join('\n')}
`;
writeFileSync(join(HERE, `${FRANCHISE}-gaps.md`), md);

console.log(`${FRANCHISE}: ${works.size} works (${groups.map((k) => `${k} ${workList.filter((w) => w.kind === k).length}`).join(', ')}); ${links.length} links (${linkGroups.map((k) => `${k} ${links.filter((l) => l.kind === k).length}`).join(', ')}); standings ${standingCounts.map(([s, n]) => `${s} ${n}`).join(', ')}; parts ${[...works.values()].reduce((t, w) => t + (w.parts?.length ?? 0), 0)}; episodes ${episodeCount}; episode-to-chapter rows ${chapterRows.length}; volumes ${volumes.length}; arcs ${arcs.length}; gaps ${gaps.length}`);
console.log(`wrote ${FRANCHISE}.html and ${FRANCHISE}-gaps.md`);
