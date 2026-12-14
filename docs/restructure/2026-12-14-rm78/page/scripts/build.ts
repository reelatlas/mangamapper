import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { entryExtent, readList, settle, shapeOf, splitList, writeBack } from './reading.mjs';
// Builds RM78's preview page: any episode's stored chapter sentence beside the rows the design note proposes
// (docs/restructure/2026-12-14-rm78/DESIGN.md), read by reading.mjs, which the page carries too.
// A preview for my eye on a pulled copy of the data: nothing here is the product's code, nothing is written back.
//   npx tsx build.ts <data dir>     then     python3 -I ~/Projects/claude-kit/tooling/page-kit.py build ../index.html
// It refuses to write the page when the data and today's reader's file do not line up, or a case it names is missing.
const D = process.argv[2];
if (!D) { console.error('usage: build.ts <data dir>'); process.exit(1); }
const HERE = dirname(process.argv[1]);
const L = (n: string) => { const p = `${D}/${n}.jsonl`; if (!existsSync(p)) { console.error(`no ${p}`); process.exit(1); } return readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)); };
const anchors = L('anchors'), seriesRows = L('series'), ann = L('ann'), touch = L('entry-touch');
const stop = (why: string) => { console.error(why); process.exit(1); };

// a series' title: series.jsonl's own where the pull holds it, else titles.jsonl's in the data dir, else its id as words
const SMALL = new Set(['a', 'an', 'the', 'of', 'to', 'in', 'on', 'and', 'or', 'no', 'wa', 'ga', 'wo', 'de', 'ni', 'with', 'who', 'is', 'at', 'for', 'from']);
const meta = new Map(seriesRows.map((s: any) => [s.id, s]));
const titles = new Map<string, string>(existsSync(`${D}/titles.jsonl`) ? L('titles').map((t: any) => [t.id, t.title]) : []);
const realTitle = (id: string): string | undefined => meta.get(id)?.title ?? titles.get(id);
const titleOf = (id: string) => realTitle(id) ?? id.split('-').map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');

// today's reader, an entry at a time, in the order reader-touch.ts wrote it: anchors in file order, entries in list order
const TOUCH: Record<string, string> = { whole: 'w', part: 'p', never: 'n', nothing: 'x' };
const notes = new Map<string, [string, string | null][]>();
for (const a of ann) { const k = `${a.series_id}/${a.episode}`; notes.set(k, [...(notes.get(k) ?? []), [a.kind, a.chapters ?? null]]); }
let ti = 0;
const bySeries = new Map<string, any[]>();
for (const a of anchors) {
  const s = a.chapters_adapted;
  if (s == null || !String(s).trim()) continue;
  const segs = splitList(s);
  let codes = '';
  for (const seg of segs) {
    const t = touch[ti++];
    if (!t || t.seg !== seg) stop(`entry-touch.jsonl does not line up at entry ${ti}: "${t?.seg}" against "${seg}" (${a.series_id} ${a.episode})`);
    if (!TOUCH[t.touch]) stop(`entry-touch.jsonl: a touch this page does not know, "${t.touch}"`);
    codes += TOUCH[t.touch];
  }
  const list = bySeries.get(a.series_id) ?? [];
  list.push([a.episode, a.start_chapter, a.chapter, a.source, String(s), codes, notes.get(`${a.series_id}/${a.episode}`) ?? []]);
  bySeries.set(a.series_id, list);
}
if (ti !== touch.length) stop(`entry-touch.jsonl holds ${touch.length} entries, the lists ${ti}`);

// every list read and settled, series by series, as the page reads them
const series = [...bySeries.entries()].map(([id, eps]) => ({ id, title: titleOf(id), eps: eps.sort((x, y) => x[0] - y[0]) })).sort((x, y) => x.title.localeCompare(y.title));
const hasTitles = series.every((s) => realTitle(s.id) != null);
const read = new Map<string, any[]>();
for (const s of series) read.set(s.id, settle(s.eps.map((e: any[]) => ({ episode: e[0], entries: readList(e[4]) }))));
const c = { lists: 0, entries: 0, plain: 0, read: 0, reading: 0, rows: 0, noted: 0, listsWhole: 0, roundTrip: 0, by: {} as Record<string, number>, also: { rows: 0, before: 0, near: 0, far: 0 }, why: {} as Record<string, number>, shapes: {} as Record<string, number> };
for (const s of series) for (const ep of read.get(s.id)!) {
  c.lists++;
  if (ep.entries.every((en: any) => en.status !== 'reading')) c.listsWhole++;
  const flat = (es: any[]) => JSON.stringify(es.flatMap((en) => (en.status === 'reading' ? [en.entry] : en.rows.map((r: any) => [r.volume, r.chapter, r.extent, r.pages_from, r.pages_to, r.note]))));
  if (flat(readList(writeBack(ep.entries))) === flat(ep.entries)) c.roundTrip++;
  for (const en of ep.entries) {
    c.entries++;
    c.shapes[shapeOf(en.entry)] = (c.shapes[shapeOf(en.entry)] ?? 0) + 1;
    c[en.status as 'plain' | 'read' | 'reading']++;
    c.rows += en.rows.length;
    for (const r of en.rows) if (r.also != null) { const d = ep.episode - r.also; c.also.rows++; c.also[d === 1 ? 'before' : d < 10 ? 'near' : 'far']++; }
    if (en.status === 'read') { const x = entryExtent(en)!; c.by[x] = (c.by[x] ?? 0) + 1; if (en.rows.some((r: any) => r.note)) c.noted++; }
    if (en.status === 'reading') c.why[en.why] = (c.why[en.why] ?? 0) + 1;
  }
}
const wantLists = anchors.filter((a: any) => a.chapters_adapted != null && String(a.chapters_adapted).trim()).length;
if (c.lists !== wantLists || c.entries !== touch.length) stop(`counted ${c.lists} lists and ${c.entries} entries; the data holds ${wantLists} and ${touch.length}`);

// the cases the page opens: the first list holding each shape's example as the design note quotes it, the named ones,
// and one for each of my calls
const firstWhere = (f: (sid: string, ep: any, eps: any) => boolean) => { for (const s of series) for (const ep of read.get(s.id)!) if (f(s.id, ep, ep.entries)) return [s.id, ep.episode]; return null; };
const holding = (entry: string) => firstWhere((_s, _ep, es) => es.some((en: any) => en.entry === entry));
const SHAPE_CASES: [string, string][] = [['A bare chapter', '3'], ['A range', '12-13'], ['A chapter and its pages', '25 (tail pages)'], ['A chapter and words', '32 (first half)'],
  ['A chapter with words around it', '4 (most) + minor ch-5 pulls'], ['Numbered by volume', 'v1 ch 3 (from the respawn)'], ['Free prose', 'NOT adapted'], ['A word and a number', 'flashback 50-51']];
const cases: any[] = [];
for (const [label, entry] of SHAPE_CASES) { const at = holding(entry); if (!at) stop(`no list holds "${entry}"`); cases.push({ label, at, entry }); }
const at = (sid: string, e: number) => (read.get(sid)?.some((x: any) => x.episode === e) ? [sid, e] : stop(`no list at ${sid} ${e}`));
cases.push({ label: 'One Piece 48', at: at('one-piece', 48) }, { label: 'One Piece 504', at: at('one-piece', 504) }, { label: 'My Hero Academia 121', at: at('my-hero-academia', 121) });
const railgun = holding('1-16 (Level Upper main story)');
if (!railgun || railgun[0] !== 'a-certain-scientific-railgun') stop('the Railgun row with "1-16 (Level Upper main story)" is missing');
cases.push({ label: 'Railgun: Level Upper main story', at: railgun });
const twoStretch = holding('599 (pp. 2, 4-19)') ?? stop('no list holds "599 (pp. 2, 4-19)"');
cases.push({ label: 'A chapter in two page ranges', at: twoStretch });

// my calls' cases: each from a different series where the data allows, the long-running series first
const LONG = ['one-piece', 'naruto-shippuden', 'my-hero-academia', 'bleach', 'hunter-x-hunter-2011', 'hunter-x-hunter'];
const ordered = [...series].sort((x, y) => (LONG.includes(x.id) ? LONG.indexOf(x.id) : 99) - (LONG.includes(y.id) ? LONG.indexOf(y.id) : 99));
const used = new Set<string>();
const caseWhere = (f: (es: any[], ep: any, sid: string) => any) => {
  for (const pass of [0, 1]) for (const s of ordered) {
    if (pass === 0 && used.has(s.id)) continue;
    for (const ep of read.get(s.id)!) { const hit = f(ep.entries, ep, s.id); if (hit) { used.add(s.id); return { at: [s.id, ep.episode], hit }; } }
  }
  return null;
};
// a chapter whose every row in its series is a moved scene or a few pages, found series by series
const piecesOnly = (sid: string) => {
  const seen = new Map<number, { kinds: Set<string>; eps: number[] }>();
  for (const ep of read.get(sid)!) for (const en of ep.entries) for (const r of en.rows) { if (r.reshown) continue; const v = seen.get(r.chapter) ?? { kinds: new Set(), eps: [] }; v.kinds.add(r.extent); v.eps.push(ep.episode); seen.set(r.chapter, v); }
  for (const [ch, v] of seen) if (Number.isInteger(ch) && [...v.kinds].every((k) => k === 'few_pages' || k === 'moved_scene')) return { ch, eps: [...new Set(v.eps)] };
  return null;
};
const pieceMemo = new Map<string, any>();
const pieceOf = (sid: string) => { if (!pieceMemo.has(sid)) pieceMemo.set(sid, piecesOnly(sid)); return pieceMemo.get(sid); };
// the most constrained first, so each takes a series of its own
const volumeCase = caseWhere((es) => es.some((en: any) => /^v(?:ol\.?|olume)?\s*\d/i.test(en.entry) && en.status !== 'reading'));
const onlyCase = caseWhere((_es, ep, sid) => { const p = pieceOf(sid); return p && p.eps[0] === ep.episode ? p : null; });
const reshownCase = caseWhere((es) => es.some((en: any) => en.rows.some((r: any) => r.reshown && r.first_episode != null)));
const tailCase = caseWhere((es) => es.some((en: any) => en.status === 'read' && /\btail\b/i.test(en.entry) && en.rows.some((r: any) => r.extent === 'few_pages' && r.pages_from == null)));
const mixedCase = caseWhere((es) => es.some((en: any) => en.status === 'plain') && es.some((en: any) => en.status === 'read' && en.rows.some((r: any) => r.extent === 'partially_adapted' && r.pages_from == null)));
const readingCase = caseWhere((es) => es.some((en: any) => en.status === 'reading' && en.why === 'no word says how much of the chapter'));
if (!volumeCase || !onlyCase || !reshownCase || !tailCase || !mixedCase || !readingCase) stop('a call has no case');
const worded = c.read + c.reading;
const label = (a: any) => `${titleOf(a[0])} ep ${a[1]}`;
const calls = [
  { q: 'The word for the whole chapter', rec: '“Whole chapter”, shown as the bare number, never as a tag', or: '“As written”, which the labels page uses for how faithful a part is', at: mixedCase.at, see: 'whole chapters beside a part' },
  { q: 'A few pages at an episode’s edge: its own kind, or a part with its pages?', rec: 'Its own kind, “A few pages”: five pages or fewer, owned by the neighboring episode (A10, A47 today)', or: 'Partially adapted with pages, and no page numbers means a real part', at: tailCase.at, see: 'a tail with no page numbers' },
  { q: 'The word for material shown again', rec: '“Re-shown”, with the line “First adapted in ep N”', or: '“Second showing” (the census’s word today), or “Recap” (which also names an episode’s format)', at: reshownCase.at, see: 'a re-shown row with its first episode' },
  { q: 'A chapter only ever shown as moved scenes or a few pages', rec: 'Never finished; listed with the chapters not adapted, with a note naming the episodes that show a piece', or: 'Finished by the last episode that shows any of it', at: onlyCase.at, see: `ch ${onlyCase.hit.ch}, shown only in pieces (ep ${onlyCase.hit.eps.join(', ')})` },
  { q: `The reading of the ${worded.toLocaleString('en-US')} entries that carry words (step 3)`, rec: 'Agents read each entry from its own words, no outside source; a checker reads a sample of every kind; an entry the words do not settle is a research row. About 1.5 million agent tokens', or: 'A script’s best guess for all, and research only where the dry run moves a point', at: readingCase.at, see: 'an entry this script cannot settle' },
  { q: 'The order: rows first, the source’s chapter list second', rec: 'As the steps have it; the Media Arts Database needs its own way in and its own card', or: 'Both tables in one migration, the list empty until it is filled', at: volumeCase.at, see: 'a list numbered by volume' },
].map((x) => ({ ...x, label: label(x.at) }));

const template = readFileSync(join(HERE, '..', 'template.html'), 'utf8');
for (const marker of ['/*DATA*/null', '<!--PAGE-KIT-->', '/*READING*/']) if (template.split(marker).length !== 2) stop(`template.html: the marker ${marker} must stand exactly once`);
const reading = readFileSync(join(HERE, 'reading.mjs'), 'utf8').replace(/^export /gm, '');
const text = JSON.stringify({ built: '2026-12-14', titles: hasTitles, series, cases, calls, counts: c });
const page = template.split('<!--PAGE-KIT-->').join('<style data-from="page-kit"></style>').split('/*READING*/').join(reading).split('/*DATA*/null').join(text);
const script = page.slice(page.indexOf('<script>') + 8, page.lastIndexOf('</script>'));
try { new Function(script); } catch (e) { stop(`the page's script does not parse: ${e}`); }   // kit pitfalls K68
writeFileSync(join(HERE, '..', 'index.html'), page);
console.log(`index.html ${Buffer.byteLength(page)} bytes before the page kit | ${series.length} series, ${c.lists} lists, ${c.entries} entries | plain ${c.plain}, read with words ${c.read} (${JSON.stringify(c.by)}), with a note ${c.noted}, need a reading ${c.reading} | rows ${c.rows} | lists read whole ${c.listsWhole}, round trip ${c.roundTrip} | why ${JSON.stringify(c.why)} | shapes ${JSON.stringify(c.shapes)}`);
console.log(`also in ${JSON.stringify(c.also)} | calls ${calls.map((x) => x.label).join(' | ')} | titles ${hasTitles}`);
console.log(`cases ${cases.map((x) => `${x.label} = ${x.at.join(' ')}`).join(' | ')} | calls ${calls.map((x) => x.label).join(' | ')}`);
