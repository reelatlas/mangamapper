// Cases for the preview reading (reading.mjs), each an entry as stored and the rows it must give. Run by
// `npx tsx reading.test.ts`; not part of the repo's suite. No case turns on the clock or a file.
import { readEntry, readList, settle, splitList, shapeOf, writeBack } from './reading.mjs';

type R = [number, string | null, string?];   // [chapter, extent, "pages|reshown|first|note" checks as text]
const rowsOf = (e: string) => { const en = readEntry(e); return en.status === 'reading' ? 'reading' : en.rows.map((r: any) => [r.chapter, r.extent, [r.pages_from ?? '', r.pages_to ?? '', r.reshown ? 'r' : '', r.note ?? ''].join('|')]); };
const CASES: [string, 'plain' | 'read' | 'reading', R[] | null][] = [
  ['3', 'plain', [[3, 'whole', '|||']]],
  ['12-13', 'plain', [[12, 'whole', '|||'], [13, 'whole', '|||']]],
  ['v24 ch 2', 'plain', [[2, 'whole', '|||']]],
  ['282 (p.1-4)', 'read', [[282, 'few_pages', '1|4||']]],
  ['618 (pp. 4-19)', 'read', [[618, 'partially_adapted', '4|19||']]],
  ['599 (pp. 2, 4-19)', 'read', [[599, 'partially_adapted', '2|2||'], [599, 'partially_adapted', '4|19||']]],
  ['320 (p.2-end)', 'read', [[320, 'partially_adapted', '2|||']]],
  ['134 (from p.16)', 'read', [[134, 'partially_adapted', '16|||']]],
  ['25 (tail pages)', 'read', [[25, 'few_pages', '|||']]],
  ['58 (last 5 pages)', 'read', [[58, 'few_pages', '|||']]],
  ['32 (first half)', 'read', [[32, 'partially_adapted', '|||']]],
  ['271(1/2)', 'read', [[271, 'partially_adapted', '|||']]],
  ['15-17 (abduction motif condensed)', 'read', [[15, 'shortened', '|||abduction motif condensed'], [16, 'shortened', '|||abduction motif condensed'], [17, 'shortened', '|||abduction motif condensed']]],
  ['3 (second half: Psycho Dive dream, Mea learns of the harem plan)', 'read', [[3, 'partially_adapted', '|||Psycho Dive dream, Mea learns of the harem plan']]],
  ['31-32 (32 first part)', 'read', [[31, 'whole', '|||'], [32, 'partially_adapted', '|||']]],
  ['101-105 (to p.7 of 105)', 'read', [[101, 'whole', '|||'], [102, 'whole', '|||'], [103, 'whole', '|||'], [104, 'whole', '|||'], [105, 'partially_adapted', '1|7||']]],
  ['54 (tail)-57 (57 partial, concluded in ep 17)', 'read', [[54, 'few_pages', '|||'], [55, 'whole', '|||'], [56, 'whole', '|||'], [57, 'partially_adapted', '|||concluded in ep 17']]],
  ['187 in full (Kaioh returns)', 'read', [[187, 'whole', '|||in full (Kaioh returns)']]],
  ['175 (graft; 171/173-174 not on TV)', 'read', [[175, 'moved_scene', '|||171/173-174 not on TV']]],
  ['372-373 (present-day halves: Pain arrives)', 'reading', null],
  ['259 (bulk)', 'read', [[259, 'shortened', '|||']]],
  ['62 (most)', 'read', [[62, 'shortened', '|||']]],
  ['12 (main events)', 'read', [[12, 'shortened', '|||']]],
  ['11 (rest)', 'read', [[11, 'partially_adapted', '|||']]],
  ['1-16 (Level Upper main story)', 'reading', null],
  ['9 (princess reveal)', 'reading', null],
  ['416-420 (page-split)', 'reading', null],
  ['NOT adapted', 'reading', null],
  ['~106-117', 'reading', null],
  ['v13 ch 5 「オットー・スーウェン」 (p 206)', 'reading', null],
  ['4 (most) + minor ch-5 pulls', 'reading', null],
];
const fail: string[] = [];
for (const [e, status, want] of CASES) {
  const got = readEntry(e);
  if (got.status !== status) { fail.push(`${e}: status ${got.status} (${got.why ?? ''}), want ${status}`); continue; }
  if (want && JSON.stringify(rowsOf(e)) !== JSON.stringify(want)) fail.push(`${e}: rows ${JSON.stringify(rowsOf(e))}, want ${JSON.stringify(want)}`);
}
// the split is today's lib's
const sp = splitList('1-3, 4 (p.1-2, 6-19); 5 · 6');
if (JSON.stringify(sp) !== JSON.stringify(['1-3', '4 (p.1-2, 6-19)', '5', '6'])) fail.push(`split: ${JSON.stringify(sp)}`);
if (shapeOf('flashback 50-51') !== 'unit' || shapeOf('v1 ch 3 (from the respawn)') !== 'volume' || shapeOf('25 (tail pages)') !== 'pages') fail.push('shapes');
// a flashback is re-shown only where an earlier episode holds its chapter; else a first showing that needs other words
const eps = settle([{ episode: 10, entries: readList('50-51') }, { episode: 106, entries: readList('flashback 50-51') }, { episode: 107, entries: readList('80 (paths flashback)') }]);
const fb = eps[1].entries[0];
if (fb.status !== 'read' || !fb.rows.every((r: any) => r.reshown && r.first_episode === 10 && r.extent === null)) fail.push(`flashback re-shown: ${JSON.stringify(fb)}`);
const op = settle([{ episode: 1, entries: readList('1') }, { episode: 504, entries: readList('1, 589') }]);
if (op[1].entries[0].rows[0].also !== 1 || op[1].entries[0].rows[0].extent !== 'whole' || op[1].entries[1].rows[0].also !== undefined) fail.push(`also in: ${JSON.stringify(op[1].entries)}`);
if (eps[2].entries[0].status !== 'reading') fail.push('first-time flashback with no extent word should need a reading');
// a list's rows written back read again as the same rows
for (const s of ['12-13, 14 (pp 1-6)', '279-281, 282 (p.1-4)', '96-98', '54 (tail)-57 (57 partial, concluded in ep 17)', '599 (pp. 2, 4-19), 600']) {
  const a = readList(s), back = writeBack(a), b = readList(back);
  const flat = (x: any[]) => JSON.stringify(x.flatMap((en) => en.rows.map((r: any) => [r.chapter, r.extent, r.pages_from, r.pages_to, r.note])));
  if (flat(a) !== flat(b)) fail.push(`round trip ${s} -> ${back}`);
}
if (writeBack(readList('12-13, 14 (pp 1-6)')) !== '12-13, 14 (pp 1-6)') fail.push(`write back: ${writeBack(readList('12-13, 14 (pp 1-6)'))}`);
if (fail.length) { console.error('FAIL\n  ' + fail.join('\n  ')); process.exit(1); }
console.log(`ok: ${CASES.length} entries, the split, the shapes, the flashback pass and 5 round trips`);
