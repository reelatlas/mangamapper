// RM78's preview reading: a stored chapter sentence (chapter_anchors.chapters_adapted) split into entries and each
// entry read into the rows the design note proposes (docs/restructure/2026-12-14-rm78/DESIGN.md §2). A script's
// reading of the words, for my eye on the shape: not the conversion, and nothing is written back to the database.
// Plain JavaScript with no imports, so build.ts imports it and the page carries the same text (the build inlines it,
// each `export ` taken off). Run its cases with `npx tsx reading.test.ts`.
//
// The reading, in the order it is tried (the page says the same in its list):
//   a bare chapter or a range is `whole`
//   page numbers fill the pages; five pages or fewer is `few_pages`, more is `partially_adapted`
//   tail, sliver, scrap, glimpse, fragment, a few pages: `few_pages`
//   condensed, abridged, compressed, shortened, most, bulk, majority, main events: `shortened` (my ruling, 2026-12-14)
//   half, part, partial, rest, remainder, opening, start, end, continued and the like: `partially_adapted`
//   grafted, pulled forward, moved, out of order: `moved_scene`
//   re-shown, recap, replay, second showing, previously adapted: re-shown, its first episode the one the words name,
//   else the earliest earlier episode whose list holds the chapter
//   flashback: re-shown only where an earlier episode's list holds the chapter; else a first showing, and its
//   extent must come from other words
//   what none of these settle needs a reading, shown as stored

const NUM = '\\d+(?:\\.\\d+)?';

// The split today's lib uses (allSegments, lib/sliver.ts): a comma or a semicolon outside parentheses, or a spaced dot
export function splitList(s) {
  return String(s ?? '').split(/[,;](?![^()]*\))|\s·\s/).map((x) => (x ?? '').trim()).filter(Boolean);
}

// B's eight shapes (s2b/B/scripts/shapes.py), first match wins, in the design note's words
const SHAPES = [
  ['bare', 'A bare chapter', new RegExp(`^${NUM}$`)],
  ['range', 'A range', new RegExp(`^${NUM}\\s*[-–]\\s*${NUM}$`)],
  ['unit', 'A word and a number', new RegExp(`^[A-Za-z][\\w'’.-]*\\s+${NUM}(?:\\s*[-–]\\s*${NUM})?$`)],
  ['volume', 'Numbered by volume', /^v(?:ol\.?|olume)?\s*\d+\b/i],
  ['pages', 'A chapter and its pages', new RegExp(`^${NUM}(?:\\s*[-–]\\s*${NUM})?\\s*\\((?:[^()]*\\b(?:pp?\\.|pages?|p\\s*\\d)[^()]*)\\)$`, 'i')],
  ['worded', 'A chapter and words', new RegExp(`^${NUM}(?:\\s*[-–]\\s*${NUM})?\\s*\\([^()]*\\)$`)],
  ['around', 'A chapter with words around it', new RegExp(`^(?:[A-Za-z][\\w'’.-]*\\s+)?${NUM}\\b.*\\S`)],
  ['prose', 'Free prose', /./],
];
export const SHAPE_NAMES = Object.fromEntries(SHAPES.map(([k, words]) => [k, words]));
export function shapeOf(e) { for (const [k, , rx] of SHAPES) if (rx.test(e)) return k; return 'prose'; }

const W = {
  moved: /\b(graft(?:ed)?|pulled(?: forward)?|pulls?|moved|transplanted|out[- ]of[- ]order|lifted forward)\b/,
  few: /\b(tail|sliver|scraps?|glimpse|fragments?|a few pages|few pages|one page|1-page|a page|1 panel|one panel)\b/,
  // my ruling of 2026-12-14 (the design note's words): most of the chapter or its main events, cuts and all
  shortened: /\b(condensed|abridged|compressed|shortened|summari[sz]ed|most|bulk|majority|main events)\b/,
  partial: /\b(half|halves|part|partial(?:ly)?|rest|remainder|remaining|opening|start|beginning|ending|end|conclusion|cont|continued|continuation|portion|split|beats|only)\b|\b(?:first|last|final|closing)\s+(?:pages?|part|scenes?)\b|\b1\/2\b/,
  whole: /\b(in full|whole|complete|entire|full chapter)\b/,
  reshown: /\b(re-?shown|recap|replay(?:ed)?|second showing|previously adapted|re-?adapt\w*)\b/,
  flash: /\bflashbacks?\b/,
};
// words that carry structure, not a note
const STOP = new Set(('p pp pg page pages of the a an and to from only its it in ep eps episode ch chapter end on at with is as by '
  + 'first second last final few couple mid up through just this that tail sliver scrap scraps glimpse fragment fragments '
  + 'condensed abridged compressed shortened summarised summarized half halves part partial partially most bulk rest remainder '
  + 'remaining majority main events opening start beginning ending conclusion cont continued continuation portion split beats '
  + 'graft grafted pulled pull pulls forward moved transplanted out order lifted in full whole complete entire '
  + 're shown reshown recap replay replayed second showing previously adapted scene scenes one panel').split(' '));
const leftWords = (s) => (s.toLowerCase().match(/[a-zÀ-￿][a-zÀ-￿'’]*/g) ?? []).filter((w) => !STOP.has(w.replace(/['’]s$/, '')));

const num = (s) => Number(s);
const span = (a, b) => { const out = [a]; for (let c = Math.floor(a) + 1; c < b; c++) out.push(c); if (b !== a) out.push(b); return out; };

// page numbers: `p.2-19`, `pp. 2, 4-19`, `p18-22`, `p.3-end`, `from p.16`, `to p.7`; [from, to], to null at "end"
function pagesOf(w) {
  const out = [];
  let kinds = 0, rest = w;
  const SPEC = /\b(?:pp?|pages?|pg)\.?\s*(\d+(?:\s*[-–]\s*(?:\d+|end))?(?:\s*(?:,|&|and)\s*\d+(?:\s*[-–]\s*(?:\d+|end))?)*)/gi;
  const from = /\bfrom\s+p(?:p|age|g)?\.?\s*(\d+)(?:\s+to\s+the\s+end)?/gi, to = /\bto\s+p(?:p|age|g)?\.?\s*(\d+)/gi;
  let m;
  if (from.test(w)) { kinds++; from.lastIndex = 0; while ((m = from.exec(w))) out.push([num(m[1]), null]); rest = rest.replace(from, ' '); }
  if (to.test(w)) { kinds++; to.lastIndex = 0; while ((m = to.exec(w))) out.push([1, num(m[1])]); rest = rest.replace(to, ' '); }
  let any = false;
  while ((m = SPEC.exec(rest))) {
    any = true;
    for (const part of m[1].split(/\s*(?:,|&|and)\s*/)) {
      const [a, b] = part.split(/\s*[-–]\s*/);
      out.push([num(a), b === undefined ? num(a) : b === 'end' ? null : num(b)]);
    }
  }
  if (any) kinds++;
  rest = rest.replace(SPEC, ' ');
  const count = (rest.match(/\b(\d+)\s+pages?\b/i) ?? [])[1];
  return { stretches: out, mixed: kinds > 1, count: count ? num(count) : null, rest };
}

function extentOf(w, pages) {
  const known = pages.stretches.length && pages.stretches.every(([a, b]) => b != null);
  const total = known ? pages.stretches.reduce((n, [a, b]) => n + (b - a + 1), 0) : null;
  if (W.moved.test(w)) return 'moved_scene';
  if (W.few.test(w)) return 'few_pages';
  if (total != null) return total <= 5 ? 'few_pages' : 'partially_adapted';
  if (pages.stretches.length) return 'partially_adapted';
  if (pages.count != null) return pages.count <= 5 ? 'few_pages' : 'partially_adapted';
  if (W.shortened.test(w)) return 'shortened';
  if (W.partial.test(w)) return 'partially_adapted';
  if (W.whole.test(w)) return 'whole';
  return null;
}

// the words that are not structure: page numbers out, a leading run of structure words out, the rest kept as stored
function noteOf(words, pageRest) {
  let s = pageRest.replace(/\(\s*\)/g, ' ').replace(/\s+/g, ' ').trim();
  for (;;) {
    const m = s.match(/^([^,:;–—-]*)[,:;–—-]\s*(.*)$/);
    if (!m || leftWords(m[1]).length || /\d/.test(m[1])) break;   // a run with a number in it is kept: `171/173-174 not on TV`
    s = m[2];
  }
  s = s.replace(/^[\s,:;–—-]+|[\s,:;–—-]+$/g, '');
  return leftWords(s).length ? s : null;
}

function epNamed(w) { const m = w.match(/\bep(?:isode)?s?\.?\s*(\d+)/i); return m ? num(m[1]) : null; }

// one chapter or a range, read by its words; `target` is the chapter of a range the words are about
function interpret(a, b, words, volume) {
  const lower = words.toLowerCase();
  let target = a === b ? a : null, w = words;
  if (a !== b) {
    const lead = w.match(new RegExp(`^(?:ch\\.?\\s*)?(${NUM})(?:['’]s)?(?![\\d.])[\\s:,]*(.*)$`, 'i'));
    const of = w.match(new RegExp(`\\bof\\s+(?:ch\\.?\\s*)?(${NUM})\\b`, 'i'));
    if (lead && num(lead[1]) >= a && num(lead[1]) <= b) { target = num(lead[1]); w = lead[2]; }
    else if (of && num(of[1]) >= a && num(of[1]) <= b) target = num(of[1]);
  }
  const lw = w.toLowerCase();
  const pages = pagesOf(w);
  if (pages.mixed) return { why: 'page numbers given in more than one form' };
  if (pages.stretches.some(([x, y]) => x > 80 || (y != null && (y > 80 || y < x)))) return { why: 'a page number a chapter does not have' };
  let extent = extentOf(lw, pages);
  const reshown = W.reshown.test(lower), flash = !reshown && W.flash.test(lower);
  if (extent === null && !reshown && !flash) return { why: 'no word says how much of the chapter' };
  if (target === null && !(extent === 'whole' || extent === 'shortened' || (extent === null && (reshown || flash)))) return { why: 'a range whose words do not say which chapter they mean' };
  const note = noteOf(w, pages.rest);
  const first = reshown ? epNamed(lower) : null;
  const rows = [];
  for (const c of span(a, b)) {
    const mine = target === null || c === target;
    const base = { volume, chapter: c, extent: mine ? extent : 'whole', pages_from: null, pages_to: null, reshown: mine && reshown, first_episode: mine ? first : null, note: mine ? note : null, flash: mine && flash };
    if (mine && pages.stretches.length) for (const [x, y] of pages.stretches) rows.push({ ...base, pages_from: x, pages_to: y });
    else rows.push(base);
  }
  return { rows };
}

const HEAD = new RegExp(`^(?:v(?:ol\\.?|olume)?\\s*(\\d+)\\s+ch\\.?\\s*|ch\\.?\\s*)?(${NUM})(?:\\s*[-–]\\s*(${NUM}))?(?![\\d.])\\s*([\\s\\S]*)$`, 'i');
const UNIT = new RegExp(`^(?!v(?:ol\\.?|olume)?\\s*\\d)(?!ch\\b)([A-Za-z][\\w'’.-]*)\\s+(${NUM})(?:\\s*[-–]\\s*(${NUM}))?$`, 'i');
const AB = new RegExp(`^(${NUM})\\s*\\(([^()]*)\\)\\s*[-–]\\s*(${NUM})\\s*(?:\\(([^()]*)\\))?$`);

// one entry: { entry, status: 'plain' | 'read' | 'reading', rows, why }
export function readEntry(entry) {
  const e = String(entry).trim();
  const needs = (why) => ({ entry: e, status: 'reading', rows: [], why });
  const ab = e.match(AB);
  if (ab) {
    const a = num(ab[1]), b = num(ab[3]);
    if (!(b > a) || b - a > 400) return needs('a range that runs backward or too far');
    const left = interpret(a, a, ab[2], null);
    const right = ab[4] ? interpret(b, b, ab[4].replace(new RegExp(`^(?:ch\\.?\\s*)?${ab[3].replace('.', '\\.')}(?:['’]s)?\\s*`), ''), null) : { rows: [{ volume: null, chapter: b, extent: 'whole', pages_from: null, pages_to: null, reshown: false, first_episode: null, note: null, flash: false }] };
    if (!left.rows || !right.rows) return needs(left.why ?? right.why);
    const mid = span(a, b).slice(1, -1).map((c) => ({ volume: null, chapter: c, extent: 'whole', pages_from: null, pages_to: null, reshown: false, first_episode: null, note: null, flash: false }));
    return { entry: e, status: 'read', rows: [...left.rows, ...mid, ...right.rows] };
  }
  // a word before the number (`flashback 50-51`): the word read as the entry's words
  const unit = e.match(UNIT);
  if (unit) {
    const a = num(unit[2]), b = unit[3] ? num(unit[3]) : a;
    if (b < a || b - a > 400) return needs('a range that runs backward or too far');
    const own = interpret(a, b, unit[1], null);
    return own.rows ? { entry: e, status: 'read', rows: own.rows } : needs(own.why);
  }
  const m = e.match(HEAD);
  if (!m) return needs('it does not start with a chapter');
  const volume = m[1] ? num(m[1]) : null, a = num(m[2]), b = m[3] ? num(m[3]) : a;
  if (b < a || b - a > 400) return needs('a range that runs backward or too far');
  let rest = m[4].trim();
  if (!rest) return { entry: e, status: 'plain', rows: span(a, b).map((c) => ({ volume, chapter: c, extent: 'whole', pages_from: null, pages_to: null, reshown: false, first_episode: null, note: null, flash: false })) };
  // a "+" outside the parentheses joins another entry: each side read on its own
  let depth = 0, plus = -1;
  for (let i = 0; i < rest.length; i++) { const ch = rest[i]; if (ch === '(') depth++; else if (ch === ')') depth--; else if (ch === '+' && depth === 0) { plus = i; break; } }
  let more = null;
  if (plus >= 0) { more = rest.slice(plus + 1).trim(); rest = rest.slice(0, plus).trim(); }
  const paren = rest.match(/^\(([^()]*)\)$/);
  const words = rest === '' ? '' : paren ? paren[1] : rest.startsWith('(') ? null : rest;
  if (words === null) return needs('words before and after its parentheses');
  const own = words === '' ? { rows: span(a, b).map((c) => ({ volume, chapter: c, extent: 'whole', pages_from: null, pages_to: null, reshown: false, first_episode: null, note: null, flash: false })) } : interpret(a, b, words, volume);
  if (!own.rows) return needs(own.why);
  let rows = own.rows;
  if (more !== null) {
    const next = readEntry(more);
    if (next.status === 'reading') return needs('the part after "+" ' + (next.why === 'it does not start with a chapter' ? 'does not start with a chapter' : 'needs a reading'));
    rows = [...rows, ...next.rows];
  }
  return { entry: e, status: 'read', rows };
}

// a list: its entries read, each row numbered in the list's order
export function readList(sentence) {
  const entries = splitList(sentence).map(readEntry);
  let seq = 0;
  for (const en of entries) for (const r of en.rows) r.seq = ++seq;
  return entries;
}

// across a series, in episode order: a flashback row is re-shown only where an earlier episode's list holds its
// chapter; a re-shown row whose words name no episode takes the earliest earlier episode that holds it; a row of a
// plain entry whose chapter an earlier episode's list holds keeps its reading and notes that episode as `also`
export function settle(episodes) {
  const firstAt = new Map();
  for (const ep of [...episodes].sort((x, y) => x.episode - y.episode)) {
    for (const en of ep.entries) {
      if (en.status === 'reading') continue;
      for (const r of en.rows) {
        const key = `${r.volume ?? ''}:${r.chapter}`, before = firstAt.get(key);
        if (en.status === 'plain' && before != null && before < ep.episode) r.also = before;
        if (r.flash) { r.flash = false; if (before != null && before < ep.episode) { r.reshown = true; r.first_episode = before; } }
        else if (r.reshown && r.first_episode == null && before != null && before < ep.episode) r.first_episode = before;
      }
      if (en.rows.some((r) => r.extent === null && !r.reshown)) { en.status = 'reading'; en.why = 'a flashback shown for the first time, and no word says how much'; en.rows = []; }
    }
    for (const en of ep.entries) for (const r of en.rows) { const key = `${r.volume ?? ''}:${r.chapter}`; if (!firstAt.has(key) && !r.reshown) firstAt.set(key, ep.episode); }
    let seq = 0;
    for (const en of ep.entries) for (const r of en.rows) r.seq = ++seq;
  }
  return episodes;
}

// the extent an entry is counted under: the one its words set (a mixed entry: its first that is not whole)
export function entryExtent(en) {
  if (en.status !== 'read') return en.status === 'plain' ? 'whole' : null;
  const r = en.rows.find((x) => x.extent !== 'whole' || x.reshown) ?? en.rows[0];
  return r.extent === null ? 'reshown' : r.extent;
}

const WORD = { shortened: 'shortened', partially_adapted: 'part', few_pages: 'a few pages', moved_scene: 'moved scene' };
const pageText = (rs) => { const ps = rs.map((r) => (r.pages_to === r.pages_from ? `${r.pages_from}` : `${r.pages_from}-${r.pages_to ?? 'end'}`)); return (ps.length > 1 || ps[0].includes('-') ? 'pp ' : 'p ') + ps.join(', '); };
// the sentence written from the rows; an entry still to be read is written as stored
export function writeBack(entries) {
  const out = [];
  let run = null;
  const flush = () => { if (run) { out.push(run.head + (run.to !== run.from ? `-${run.to}` : '')); run = null; } };
  for (const en of entries) {
    if (en.status === 'reading') { flush(); out.push(en.entry); continue; }
    const rows = en.rows;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const plain = r.extent === 'whole' && r.pages_from == null && !r.reshown && !r.note;
      const vol = r.volume != null ? `v${r.volume} ch ` : '';
      if (plain) {
        if (run && run.volume === r.volume && r.chapter === Math.floor(run.to) + 1 && Number.isInteger(r.chapter)) { run.to = r.chapter; continue; }
        flush(); run = { head: vol + r.chapter, from: r.chapter, to: r.chapter, volume: r.volume }; continue;
      }
      flush();
      const same = [r];
      while (i + 1 < rows.length && rows[i + 1].chapter === r.chapter && rows[i + 1].volume === r.volume && rows[i + 1].pages_from != null && r.pages_from != null) same.push(rows[++i]);
      const parts = [];
      const known = same.every((x) => x.pages_to != null), total = known ? same.reduce((n, x) => n + (x.pages_to - x.pages_from + 1), 0) : null;
      const implied = r.pages_from == null ? null : total != null ? (total <= 5 ? 'few_pages' : 'partially_adapted') : 'partially_adapted';
      if (r.extent && r.extent !== 'whole' && r.extent !== implied) parts.push(WORD[r.extent]);
      if (r.extent === 'whole' && (r.reshown || r.note)) parts.push('in full');
      if (r.pages_from != null) parts.push(pageText(same));
      if (r.reshown) parts.push('re-shown' + (r.first_episode != null ? ` from ep ${r.first_episode}` : ''));
      if (r.note) parts.push(r.note);
      out.push(`${vol}${r.chapter} (${parts.join(', ')})`);
    }
  }
  flush();
  return out.join(', ');
}
