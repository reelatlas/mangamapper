// C2 (amended 2026-12-13 — "the point flows forward"; Sean, RM58 wave 4b, docs/restructure/2026-12-12-rm58/wave4b.md
// notes 9 to 12): THE COVERAGE WALK.
//
// The continue is where a reader who stops watching after this episode opens the book, and it flows FORWARD:
//   1. its END, while the END chapter is still OPEN — a first-time remainder is pending (C1: the next canon / mixed
//      row starts on it, or the span marks it page-partial and no row at or before this one closes it; Kenichi 51
//      reads 145);
//   2. else END + 1, stepping over every chapter finished at or before this episode (eyeshield-21 54: 110 was ep 52
//      and 111 is unread until ep 57 → 111; Food Wars 18: 40-44 were eps 15-16 → 45).
// A chapter the episode jumped over NEVER moves the value (Food Wars 15 reads 42, One Piece 425 reads 530): a skip is
// a FACT on the row (rowFacts), with what became of each chapter, and the note words it (continueNote). The 'hole'
// candidate of 2026-09-07 is retired; a stored 'hole' is read, never written.
//
// FINISHED = substantively adapted (T28): a position (START / END — A10 / A47 already judged it), a bare listing in
// chapters_adapted, or an `abridged` annotation. A page-ranged or partial listing TOUCHES (the chapter stays open);
// partial is every share word of the reading brief, in three kinds (OPENING / MIDDLE / CLOSING, amended 2026-12-16):
// a CLOSING share (rest, remainder, end, tail, …) finishes the chapter at its episode, so it never holds an END open;
// sliver / teaser / recap / flashback / graft / restaging / pulled-forward wording and `recap` / `graft` / `partial`
// annotations never finish. NOT READ, so far (RM78 step 4 reads the rows instead): words after a span ("4-5 (ch 5 =
// Club's fight only)", "131-133 (first half)": the span is whole), words on a volume entry ("v20 ch 7 (…)" is a part,
// never closing), a fraction, 序盤 / 終盤, "(ending)", a letter written onto the number ("65b"). Left as they are, on
// purpose: an entry whose head is prose ("59 + 63 (…)") touches its chapters (hunter-x-hunter 44, berserk 21); a
// scrap word outranks a share word in one entry (gangsta 12 "26 (from … flashback to the chapter's end …)" is never); a
// description that happens to open with a share word ("rest day at the inn") would read as one: no stored entry does.
// LEFT by the re-read of 8354fd9a (2026-12-16): a "from" share whose own description holds "to" reads as bounded (errs
// toward open); a worded second half that airs before its first half closes the chapter early (naruto-shippuden 159 /
// 160, no value moves today); parts in two episodes that add up to the whole are still "partly adapted" (hunter-x-hunter
// 36 and 62, record-of-ragnarok 18, naruto-shippuden 155, oshi-no-ko 14: RM78 step 4); "half" inside a description
// reads as a share (naruto-shippuden 302 "Mū's split half": holding it to the brief's positions also unreads
// naruto-shippuden 142 "Taka half" and tokyo-mew-mew 41, both partial rows). An unanchored row contributes nothing: unknown is never finished (A14). Watch order is the episode
// number. Volume-space owners (T24) walk in volumes with the same code. Pure; ONE derivation for the healer, the
// audit and the apply (P2); unit-tested on the rows that ruled it.
import { allSegments, volumeUnit } from './list-segments';

export type CoverageAnchor = {
  episode: number;
  chapter: number | null;
  start_chapter: number | null;
  chapters_adapted: string | null;
  continue_chapter?: number | null;
  continue_kind?: string | null;
  continue_note?: string | null;
  continue_source?: string | null;
  source?: string | null;
};
export type CoverageAnnotation = { episode: number; kind: string; chapters: string | null };
export type Touch = 'whole' | 'part' | 'never';
export type ContinueKind = 'open' | 'walk' | 'default' | 'post_series';
/** the kinds a writer STORES (C6, amended 2026-12-13): 'default' is never stored as a kind — a stored END + 1 (a row
 * whose note says a skip) takes 'walk' (kindFor); 'hole' is retired: read on a stored row, never written */
export const STORED_CONTINUE_KINDS = ['open', 'walk', 'post_series'] as const;
export type StoredContinueKind = (typeof STORED_CONTINUE_KINDS)[number];
/** every kind a stored row may still carry and be read without error: the stored kinds and the retired 'hole' */
export const READ_CONTINUE_KINDS: ReadonlySet<string> = new Set([...STORED_CONTINUE_KINDS, 'hole']);
/** the annotation kinds that say what an episode with no chapters adapts (RM58, 2026-12-13): an episode carrying one
 * is explained, never "not mapped"; a position-less row (A44) with none is listed (positionless_unexplained) */
export const SAYS_WHAT_IT_ADAPTS: ReadonlySet<string> = new Set(['adopted', 'side_source', 'chain_source', 'side_story', 'recap', 'partial', 'graft', 'loose_parallel']);

const SCRAP = /sliver|teaser|cold[- ]open|fragment|panel|scrap|recap|flashback|montage|preview|replay|relocat|graft|restag|re-?staged|re-?shown|retold|clip|condens|motif|echo|allud|callback|homage|mirror|reprise|revisit|nod to|wrap-?up|wrap\b/i;
const WHOLE_WORDS = /\b(complete|in full|whole|entire|full chapter)\b/i;
// "first-time" says a first adaptation, never a share (prince-of-tennis-national-tournament 2: "245 (interlude, first-time)",
// a whole row; 2026-12-16)
const PARTIAL_WORDS = /\bp\.?\s*\d|\bpp\.?|pages?\b|partial|\bhalf\b|opening|closing|\bfirst\b(?![- ]time)|\blast\b|remainder|rest of|beats|\bonly\b|through|\bto p|\bfrom p|\bend of\b|\bstart of\b/i;
// C2 (amended 2026-12-16, batch 26): the share words of the reading brief (docs/restructure/2026-12-16-rm78-step3/checks/
// READING-BRIEF-second.md, "The extent of a row" 1 and 2) and of batch 26's protocol (a part named as a scene), read on
// the entry's OWN words (ownWords). Before them the walk read "13 (part: the man's death …)" whole (ranking-of-kings 2
// moved to 14) and "139 (up to the voyage, …)" whole (golden-kamuy 24). Each was held against every stored sentence
// whose readings' rows say whole (walk_touch_offrows): a word that misread one is narrowed to where it is a share.
// THREE KINDS (C1, 2026-12-16): an OPENING share and a MIDDLE (or unsized) share touch the chapter and leave it open; a
// CLOSING share says the chapter's remainder is adapted here, so nothing is pending after it and it FINISHES the chapter
// at this episode (saysClose, a contribution's `closes`; C1 opens an END only "while a later first-time remainder is pending"). The brief sorts
// them: on a span, "cont., rest, remainder, from" sit on the FIRST chapter (the one a previous episode began) and "part,
// first half, up to, begun" on the LAST; its edge scraps are a head, an opening, start of (the chapter's start) and a
// tail, end of (its end); "an a or b after the number" is a chapter's first or second half.
// A word inside a description names something else ("to start the Living Corpse Reincarnation", "the Dead End Symphony",
// "eighth tail", "emerges from the incense burner"), so the lead words are read as the entry's first word only.
//   - OPENING: up to (anywhere); start, head, begun, beginning, a lone `a` (first word; gintama 357 "648(beginning)" was
//     a few_pages row, a part since 2026-12-20). With them the walk's older opening, first, start of.
const OPENING_ANY = /\bup to\b/i;
const OPENING_LEAD = /^(?:ch\.?\s*\d+\s+)?(?:start|head|begun|beginning)(?![\w-])|^a$/i;
//   - MIDDLE or unsized: a part / parts / partly / pt.N, most, the bulk, cont. (anywhere); a NAMED scene: the entry's
//     first phrase is a scene ("one scene", "final scenes", "scene: Ogata hands Hijikata the Barato skin"), never a scene
//     a description mentions on its way ("… the arm-severing scene is ch 345's own material"). "cont." is the brief's
//     first-chapter word, kept unsized: it says the chapter was begun before, not that it ends here.
const MIDDLE_ANY = /\bpart(?:s|ly)?\b|\bpt\.?\s*\d|\bmost\b|\bbulk\b|\bcont\b/i;
const SCENE_NAMED = /^[^,;:—–()]*\bscenes?\s*(?:$|[,;:—–]|-\s)/i;
//   - CLOSING, as the first words: rest / the rest, remainder, end (and end of), tail, the second half of a pair the
//     walk already reads (second half, 2nd half, latter part / half, back half beside first half and front half;
//     closing pages / closing scene beside opening; a page range that runs to the end, "p.15-end", "p.7-", beside
//     "p.1-6"); anywhere: "finished from ep N", "remaining pages"; a lone `b`. Not "minus its closing pages"
//     (fist-of-the-north-star 110: the first words are not the share) nor "ch 176's closing pages open ep 129".
//     NOT READ: "(ending)" (no stored entry opens with it); a letter written onto the number ("65b"): the one stored
//     sentence with it, beastars 18 "65b, 66b, 67, 68a, 69b", airs 66b and 69b BEFORE their first halves (ep 21:
//     "66 (start)", "69 (part)"), so closing them would finish a chapter whose opening is still to come.
const CLOSING = /^(?:ch\.?\s*\d+\s+)?(?:(?:the\s+)?(?:rest|remainder)|end|tail|(?:second|2nd|back)\s+half|latter\s+(?:part|half)|closing\s+(?:pages?|scenes?)|p\.?\s*\d+\s*[-–]\s*(?:end\b|$))(?![\w-])|\bfinished from\b|\bremaining pages\b|^b$/i;
//   - "from" as the first word closes (the brief's first-chapter word: "11 (from the Shadow clan's fall)"), unless it
//     names the chapter's start ("from its opening": fist-of-the-north-star 134) or the share is bounded at its other end
//     too ("from the duel up to the fall", "from p.3 to p.10", "from p.3-10": a MIDDLE share; "from p.12 to the end"
//     still closes: fairy-tail 256)
const FROM_LEAD = /^(?:ch\.?\s*\d+\s+)?from(?!\s+(?:its|the)\s+(?:opening|start|beginning))(?![\w-])/i;
const FROM_BOUNDED = /\bfrom\b(?!.*\bto\s+(?:the|its|the\s+chapter['’]s)\s+end\b).*?\b(?:up to|to|through|until|till)\b|\bfrom\s+p\.?\s*\d+\s*[-–]\s*\d/i;
// A fraction ("288(1/2)", "190(2/5)") sizes an amount, never a place in the chapter: gintama 34 and 35 both store
// "86(1/2)", the two halves of one chapter, and reading either as the chapter's opening would hold 86 open after both.
// It stays as the walk read it before (whole), its rows listed by walk_touch_offrows.
// a MOVED piece is read as SCRAP reads a relocated or grafted one (never): "pulled forward" ("8 (Bebin-Kage scene pulled
// forward)"), unless the same clause names another episode or chapter as what was pulled ("… which ep 149 pulled forward"
// on fist-of-the-north-star 150, "possibly ch 17 'Camp' pulled forward" on heavens-lost-property 5). Not "moved"
// (naruto-shippuden 117: "350 (… plus the chapter's Konoha half, moved to the end of the episode …)" is adapted whole
// there) and not "interlude" (prince-of-tennis-national-tournament 2: "245 (interlude, first-time)", whole)
const MOVED = /\bpulled forward\b/i;
const MOVED_OTHER = /\b(?:ep|ch)\.?\s*\d+[^,;:—–]*\bpulled forward\b/i;
const movedPiece = (qualifier: string): boolean => { const own = ownWords(qualifier); return MOVED.test(own) && !MOVED_OTHER.test(own); };
/** the words an entry says of its OWN chapter: the parenthesis less its '+ …' clauses, which name another chapter's
 * material (the reading brief: "30 (+ Enzio scene from 29)" leaves 30 whole), and less quoted words, a title or a line
 * ("her joining 'for part of the way'") */
/** quoted words removed: a quote opens where no letter is before it and closes where none is after it; an apostrophe
 * inside a word does not close it (naruto-shippuden 154: "409 (…; 'you'd have to die first')", a whole row: its "first"
 * is a line of dialogue; 2026-12-16) */
const QUOTED = /(?<!\w)['‘"“](?:[^'‘’"“”]|['’](?=\w))*['’"”](?!\w)/g;
const unquoted = (qualifier: string): string => qualifier.replace(QUOTED, ' ');
const ownWords = (qualifier: string): string =>
  unquoted(qualifier.replace(/^\(\s*/, '').replace(/\)\s*$/, ''))
    .replace(/\+[^;]*/g, ' ')
    .replace(EPISODE_HALF, ' ')
    .trim();
/** "Part A" / "Part B" (a capital P and one capital letter) names the EPISODE's halves, not a share of the chapter: gintama
 * 111 "172 (Part B; Part A anime-original)" and 120 "187 (…)", both typed mixed, 172 and 187 named by no other episode */
const EPISODE_HALF = /\bPart [A-Z]\b(?:\s+anime-original)?/g;
/** the entry's own words say a part of its chapter (C2): the walk's partial words, or an opening, middle or closing share */
const saysPart = (qualifier: string): boolean => {
  const own = ownWords(qualifier);
  return PARTIAL_WORDS.test(unquoted(qualifier)) || OPENING_ANY.test(own) || OPENING_LEAD.test(own) || MIDDLE_ANY.test(own) || SCENE_NAMED.test(own) || CLOSING.test(own) || FROM_LEAD.test(own);
};
/** a CLOSING share (C1, 2026-12-16): the chapter's remainder is adapted here, nothing of it is pending */
const saysClose = (qualifier: string): boolean => { const own = ownWords(qualifier); return CLOSING.test(own) || (FROM_LEAD.test(own) && !FROM_BOUNDED.test(own)); };
/** the widest range a sentence's entry may name and still be read as chapters (one constant, shared with lib/episode-chapters-convert.ts: P2) */
export const WIDEST_RANGE = 400;
const rank = (t: Touch): number => (t === 'whole' ? 2 : t === 'part' ? 1 : 0);
/** the integer units a fragment names: ranges expand ('15-17'), a letter-prefixed token is a bonus / scene unit, never a chapter ('B5', 'Scene 3') */
const ints = (s: string): number[] => {
  const out: number[] = [];
  for (const m of s.matchAll(/(?<![A-Za-z])(\d+)(?:\.\d+)?(?:\s*[-–]\s*(\d+))?/g)) {
    const a = Number(m[1]), b = m[2] == null ? a : Number(m[2]);
    if (!Number.isInteger(a)) continue;
    if (b >= a && b - a < WIDEST_RANGE) for (let n = a; n <= b; n++) out.push(n); else out.push(a);
  }
  return out;
};

/** what a chapters_adapted record says about each unit (chapter, or LN volume under T24) it names */
export function spanContributions(chaptersAdapted: string | null | undefined): Map<number, Touch> {
  return new Map([...spanReadings(chaptersAdapted)].map(([n, r]) => [n, r.touch]));
}

/** the same reading with the segment that set each unit's touch (the census names the words it read: walk_touch_offrows) */
/** `share`: the part was read from the entry's own share words or pages (a single chapter's parenthesis), never from a
 * prose head ('59 + 63 (…)') or a bare listing: the skip note's "partly adapted" names only these */
export function spanReadings(chaptersAdapted: string | null | undefined): Map<number, { touch: Touch; segment: string; closes: boolean; share?: boolean }> {
  const out = new Map<number, { touch: Touch; segment: string; closes: boolean; share?: boolean }>();
  let seg = '';
  // a unit written twice keeps the stronger touch; of two parts, a CLOSING one decides (beastars 10: "40 (part), 38, 40 (end)")
  const put = (n: number, t: Touch, closes = false, share = false) => {
    const prev = out.get(n);
    if (prev === undefined || rank(t) > rank(prev.touch)) out.set(n, { touch: t, segment: seg, closes, share });
    else if (rank(t) === rank(prev.touch) && ((closes && !prev.closes) || (share && !prev.share))) out.set(n, { touch: t, segment: seg, closes: closes || prev.closes, share: share || !!prev.share });
  };
  for (seg of allSegments(chaptersAdapted)) {
    const head = seg.replace(/\(.*$/, '').trim();
    const qualifier = seg.slice(head.length).trim();
    // ANOTHER WORK's unit contributes nothing and is never listed: two or more words before the first number name a
    // spin-off, a bonus or a scene ('Elma OL ch 6' on dragon-maid 25, 'Kanna's Daily Life 3'); one unit word before it
    // ('Act 18', 'Lesson 105', 'ch 6', 'Round 8') is the instrument's own numbering
    const pre = (head.match(/^([^\d]*)\d/)?.[1] ?? '').trim();
    if (pre.split(/\s+/).filter(Boolean).length >= 2) continue;
    const vol = volumeUnit(seg);
    if (vol != null) {
      // T24: 'v17' names the volume whole; 'v16 ch 1-3', 'v19 prologue', 'v20 ch 7 (…)' name units inside it
      const inside = head.replace(/^v(?:ol\.?|olume)?\s*\d+/i, '').trim();
      put(vol, SCRAP.test(seg) && !WHOLE_WORDS.test(seg) ? 'never' : inside ? 'part' : 'whole');
      continue;
    }
    if ((SCRAP.test(seg) || movedPiece(qualifier)) && !WHOLE_WORDS.test(seg)) {
      for (const n of ints(head)) put(n, 'never');
      continue;
    }
    // one unit word may precede the number(s): 'Act 18', 'Acts 15-17', 'Lesson 105', 'ch 6', 'File 629'
    const range = head.match(/^(?:[A-Za-z][\w'’.-]*\s+)?(\d+)\s*[-–]\s*(\d+)$/);
    if (range) {
      const a = Number(range[1]), b = Number(range[2]);
      if (b >= a && b - a < WIDEST_RANGE) for (let n = a; n <= b; n++) put(n, 'whole');
      continue;
    }
    const single = head.match(/^(?:[A-Za-z][\w'’.-]*\s+)?(\d+)(?:\.\d+)?$/);
    if (single) {
      const n = Number(single[1]);
      const part = !!qualifier && !WHOLE_WORDS.test(qualifier) && saysPart(qualifier);
      put(n, part ? 'part' : 'whole', part && saysClose(qualifier), part);
      continue;
    }
    for (const n of ints(head)) put(n, 'part'); // prose, 'Scene 3', 'B5 …': touched at most
  }
  return out;
}

/** C2 (2026-12-16, walk_touch_offrows): what a reading's row (episode_chapters.extent, RM78) says the walk should read of
 * its chapter. `whole` and `shortened` say the viewer has seen the chapter: whole. `partially_adapted` says a part of it
 * is here, at any size (`few_pages` retired into it 2026-12-20, RM101): part. `moved_scene` is a piece taken from elsewhere and placed here, which is what the
 * walk's own SCRAP words (graft, relocated, pulled forward) name: never, as the walk reads a scrap or a graft. */
export const EXTENT_TOUCH: Readonly<Record<'whole' | 'shortened' | 'partially_adapted' | 'moved_scene', Touch>> = {
  whole: 'whole', shortened: 'whole', partially_adapted: 'part', moved_scene: 'never',
};

/** the strongest touch among a chapter's rows (a chapter written twice is two rows: the walk keeps the stronger too) */
export const strongestTouch = (ts: Touch[]): Touch => ts.reduce<Touch>((a, t) => (rank(t) > rank(a) ? t : a), 'never');

/** the integer chapters an annotation's `chapters` names (ranges expand; page facts in parentheses are stripped; bonus units like B5 are ignored) */
export function annotationChapters(chapters: string | null | undefined): number[] {
  const clean = String(chapters ?? '').replace(/\([^)]*\)/g, '').replace(/^[^:]*:\s*/, '');
  const out = new Set<number>();
  for (const seg of clean.split(/[,;·]/)) {
    const vol = volumeUnit(seg.trim()); // T24: 'v16 ch 3' names the volume unit
    if (vol != null) { out.add(vol); continue; }
    for (const n of ints(seg)) out.add(n);
  }
  return [...out].sort((x, y) => x - y);
}

/** closes: a CLOSING share of the chapter here (C1, 2026-12-16): it finishes the chapter at this episode */
type Contribution = { episode: number; touch: Touch; isStart: boolean; isEnd: boolean; closes: boolean; share: boolean };

export type CoverageIndex = {
  /** the anchored canon / mixed rows in watch order */
  rows: CoverageAnchor[];
  /** every contribution to a chapter, in watch order */
  byChapter: Map<number, Contribution[]>;
  /** the next anchored canon / mixed row after `episode` (null at the end) */
  nextRow: (episode: number) => CoverageAnchor | null;
  /** finished by a row at or before `episode` in watch order */
  finishedAt: (chapter: number, episode: number) => boolean;
  /** the END chapter of `row` is still open at `episode`: a first-time remainder is pending */
  endOpenAt: (row: CoverageAnchor, episode: number) => boolean;
  /** the first row AFTER `episode` that finishes `chapter` (null = never, so far) */
  finishedLaterBy: (chapter: number, episode: number) => number | null;
  /** the rows at or before `episode` whose contribution finishes `chapter` by then, in watch order */
  finishedBy: (chapter: number, episode: number) => number[];
  /** the units this row names (touch ≠ never) plus its positions */
  listed: (row: CoverageAnchor) => Map<number, Touch>;
  /** the row's START: the stored one, else the one derived for a row that stores its END alone (D, below), else null */
  startOf: (row: CoverageAnchor) => number | null;
  /** an episode typed canon or mixed that holds no chapters and says nothing of what it adapts (RM58, 2026-12-13) */
  notMapped: (episode: number) => boolean;
  /** the not-mapped episodes strictly between two episode numbers */
  unmappedBetween: (from: number, to: number) => number[];
  /** the anchored canon / mixed row before `episode` (null at the start) */
  prevRow: (episode: number) => CoverageAnchor | null;
};

const ANNOTATION_TOUCH: Record<string, Touch | undefined> = { abridged: 'whole', partial: 'part', graft: 'never', recap: 'never' };

export type CoverageOpts = {
  /** the episodes ruled position-less for this series (A44, ANCHOR_SUPPRESSED): never "not mapped" */
  suppressed?: readonly number[];
};

/** build the coverage index for ONE series: `typeOf` reads the episode's type (undefined = no row → treated as canon, the AFL-lag case).
 * NOT MAPPED (RM58, Sean 2026-12-13): an episode typed canon or mixed with no anchor, not in ANCHOR_SUPPRESSED (pass
 * `opts.suppressed`), and carrying no annotation that says what it adapts (SAYS_WHAT_IT_ADAPTS). Episodes are walked
 * as integers between two rows, so a fractional special between them is never read as not mapped. */
export function buildCoverage(anchors: CoverageAnchor[], annotations: CoverageAnnotation[], typeOf: (episode: number) => string | undefined, opts: CoverageOpts = {}): CoverageIndex {
  const rows = anchors
    .filter((a) => a.chapter != null && Number.isFinite(Number(a.episode)))
    .filter((a) => { const t = typeOf(a.episode); return t === undefined || t === 'canon' || t === 'mixed'; })
    .sort((x, y) => x.episode - y.episode);
  const annByEp = new Map<number, CoverageAnnotation[]>();
  for (const a of annotations) annByEp.set(a.episode, [...(annByEp.get(a.episode) ?? []), a]);
  const anchored = new Set(anchors.filter((a) => a.chapter != null).map((a) => Number(a.episode)));
  const suppressed = new Set(opts.suppressed ?? []);
  const explained = new Set(annotations.filter((a) => SAYS_WHAT_IT_ADAPTS.has(a.kind)).map((a) => a.episode));
  const notMapped = (episode: number): boolean => {
    const t = typeOf(episode);
    return (t === 'canon' || t === 'mixed') && !anchored.has(episode) && !suppressed.has(episode) && !explained.has(episode);
  };
  const unmappedBetween = (from: number, to: number): number[] => {
    const out: number[] = [];
    for (let n = Math.floor(from) + 1; n < to; n++) if (notMapped(n)) out.push(n);
    return out;
  };
  const listedOf = new Map<number, Map<number, Touch>>();
  const derivedStart = new Map<number, number>();
  const byChapter = new Map<number, Contribution[]>();
  let prev: CoverageAnchor | null = null;
  for (const r of rows) {
    const readings = spanReadings(r.chapters_adapted);
    const span = new Map([...readings].map(([n, x]) => [n, x.touch]));
    const end = Number(r.chapter);
    let start = r.start_chapter == null ? null : Number(r.start_chapter);
    // D (RM58, Sean 2026-12-13: "a row that stores its last chapter alone — both use the one working"): a row that
    // stores its END alone (no START, no list) holds from the chapter after the previous canon / mixed row's END up
    // to its own END, when that previous row is mapped, no not-mapped episode sits between them, and the previous
    // END is below this END. The app derives the same start for display (src/lib/mapping.ts#canonEpStartCh: the
    // previous canon episode's end + 1, clamped to this END); it is stated here, not imported (P2: scripts never
    // read src/). Food Wars 18 stores END 39 alone after 17's 35-37: it finishes 38 and 39.
    if (start == null && !String(r.chapters_adapted ?? '').trim() && prev && Number(prev.chapter) < end && !unmappedBetween(prev.episode, r.episode).length) {
      start = Math.min(end, Math.floor(Number(prev.chapter)) + 1);
      derivedStart.set(r.episode, start);
      for (let c = start; c < end; c++) span.set(c, 'whole');
    }
    prev = r;
    // positions are substantive by A10 / A47: a START or END the span does not qualify is finished by the position
    // itself (an afg row with no span, an END-only continua pin); only the span's own page range keeps an END open
    if (start != null && !span.has(start)) span.set(start, 'whole');
    if (!span.has(end)) span.set(end, 'whole');
    // annotations, in a FIXED precedence (never the query's row order — kinnikuman 33 carried abridged{95-120} AND
    // partial{98} and flip-flopped between heals): `abridged` first, upgrading only what the row's own span lists (a
    // block-level abridged{116-126} copied onto six rows must not credit every row with the whole block); then
    // partial / graft / recap, which TOUCH the chapters they name and WIN — covered means finished, not touched, and an
    // explicit partial on the END keeps it open
    const anns = [...(annByEp.get(r.episode) ?? [])].sort((x, y) => (ANNOTATION_TOUCH[x.kind] === 'whole' ? 0 : 1) - (ANNOTATION_TOUCH[y.kind] === 'whole' ? 0 : 1));
    const annotated = new Set<number>();
    for (const a of anns) {
      const t = ANNOTATION_TOUCH[a.kind];
      if (!t) continue;
      for (const c of annotationChapters(a.chapters)) {
        if (t === 'whole') { if (span.get(c) === 'part') span.set(c, 'whole'); }
        else if (span.get(c) !== 'never') { span.set(c, t); annotated.add(c); }
      }
    }
    // A47: the END is the last chapter the episode adapted substantively — a chapter listed ABOVE it is a tail the next
    // row owns, a teaser, an echo or a graft, never finished here (sailor-moon 46: '14 (daily-life reset echoed)')
    for (const [c, t] of span) if (c > end && t === 'whole') span.set(c, 'part');
    listedOf.set(r.episode, span);
    for (const [c, touch] of span) {
      // a CLOSING share finishes the chapter here, unless an annotation re-read it (partial / graft / recap win) or it sits
      // above the END (A47: never finished here)
      const closes = touch === 'part' && c <= end && !!readings.get(c)?.closes && readings.get(c)?.touch === 'part' && !annotated.has(c);
      const share = touch === 'part' && !!readings.get(c)?.share;
      byChapter.set(c, [...(byChapter.get(c) ?? []), { episode: r.episode, touch, isStart: c === start, isEnd: c === end, closes, share }]);
    }
  }
  for (const list of byChapter.values()) list.sort((x, y) => x.episode - y.episode);
  const nextRow = (episode: number): CoverageAnchor | null => rows.find((r) => r.episode > episode) ?? null;
  const rowOf = new Map(rows.map((r) => [r.episode, r]));
  const endOpenAt = (row: CoverageAnchor, episode: number): boolean => {
    const end = Number(row.chapter);
    // (a) a later first-time remainder: the next canon / mixed row STARTS on this END and has not aired for this reader
    const g = nextRow(row.episode);
    if (g && g.start_chapter != null && Number(g.start_chapter) === end && g.episode > episode) return true;
    // (b) the span marks the END page-partial and no other row at or before `episode` finishes it
    const own = listedOf.get(row.episode)?.get(end);
    // (C1, 2026-12-16) a CLOSING share of the END here, or at or before `episode` elsewhere, leaves nothing pending
    if (own === 'part') {
      if ((byChapter.get(end) ?? []).some((k) => k.episode === row.episode && k.closes)) return false;
      const others = (byChapter.get(end) ?? []).filter((k) => k.episode !== row.episode && k.episode <= episode);
      return !others.some((k) => k.touch === 'whole' || k.isStart || k.closes);
    }
    return false;
  };
  const finishedBy = (chapter: number, episode: number): number[] =>
    (byChapter.get(chapter) ?? []).filter((k) => {
      if (k.episode > episode) return false;
      if (k.touch === 'whole' || k.isStart || k.closes) return true;
      if (k.isEnd) { const r = rowOf.get(k.episode); return !!r && !endOpenAt(r, episode); }
      return false;
    }).map((k) => k.episode);
  const finishedAt = (chapter: number, episode: number): boolean => finishedBy(chapter, episode).length > 0;
  const finishedLaterBy = (chapter: number, episode: number): number | null => {
    for (const k of byChapter.get(chapter) ?? []) {
      if (k.episode <= episode) continue;
      if (k.touch === 'whole' || k.isStart || k.isEnd || k.closes) return k.episode;
    }
    return null;
  };
  const prevRow = (episode: number): CoverageAnchor | null => { let p: CoverageAnchor | null = null; for (const r of rows) { if (r.episode >= episode) break; p = r; } return p; };
  const startOf = (row: CoverageAnchor): number | null => (row.start_chapter != null ? Number(row.start_chapter) : derivedStart.get(row.episode) ?? null);
  return { rows, byChapter, nextRow, finishedAt, finishedBy, endOpenAt, finishedLaterBy, listed: (row) => listedOf.get(row.episode) ?? new Map(), startOf, notMapped, unmappedBetween, prevRow };
}

export type SkipOutcome = 'previous' | 'later' | 'partly' | 'never';
/** a chapter the row skipped and what became of it: finished by earlier episodes (named), first finished by a later
 * one (named), touched as a part by other episodes, earlier or later, and finished by none (named; 2026-12-16), or
 * never adapted. `acrossUnmapped` marks a skip of the jump into the row that is NOT claimed, since a
 * not-mapped episode sits between the previous mapped row and this one (RM58, 2026-12-13): jump_across_unmapped lists it */
export type Skip = { chapter: number; outcome: SkipOutcome; episodes: number[]; acrossUnmapped?: true };

export type RowFacts = {
  episode: number;
  end: number;
  /** the chapters the row adapts, as the "Ch adapted" cell shows them */
  cell: number[];
  /** every claimed skip, in chapter order */
  skips: Skip[];
  /** the jump into the row across a not-mapped episode: never claimed, each flagged acrossUnmapped */
  unclaimed: Skip[];
  /** chapters between END + 1 and the value that earlier episodes finished, with the episodes that did */
  steppedOver: { chapters: number[]; episodes: number[] };
  /** the END chapter while it is open (C1), else null */
  partial: number | null;
  /** the continue value (C2, amended 2026-12-13) */
  value: number;
};

/** C2 / C5 (amended 2026-12-13; Sean, RM58 wave 4b): the facts of ONE anchored canon / mixed row, from which the
 * value and the note are both read.
 *   - cell: the stored list less its scraps (a unit the row shows only as a scrap, 'never', is not adapted here) and
 *     less anything above the END (A47: never finished here); a row with no list holds START to END (the START
 *     derived for an END-only row, D), or its END alone.
 *   - skips: (1) every integer chapter missing between two consecutive chapters of the cell, unless the two are more
 *     than 100 apart (another numbering: no skip — One Piece 504 holds "1, 589"); (2) every chapter between the
 *     furthest END an earlier row reached and the cell's first, when that distance is at most 100 and the row states
 *     a START or a list. (2) is not claimed across a not-mapped episode: those go to `unclaimed`. A chapter the row
 *     itself shows (even as a scrap) is not a skip. An episode names its own skips every time, also where an earlier
 *     episode named the same chapter (Kenichi 53 names 147 again).
 *   - the value: the END while it is open, else END + 1 stepping over every chapter finished at or before this
 *     episode; a skip never moves it. */
export function rowFacts(row: CoverageAnchor, index: CoverageIndex): RowFacts {
  const ep = row.episode;
  const end = Number(row.chapter);
  const listed = index.listed(row);
  const start = index.startOf(row);
  const hasList = !!String(row.chapters_adapted ?? '').trim();
  const cellSet = new Set<number>();
  if (hasList) {
    const stored = spanContributions(row.chapters_adapted);
    for (const c of [...stored.keys(), ...(start != null ? [start] : []), end]) if (c <= end && listed.get(c) !== 'never') cellSet.add(c);
  } else if (start != null) {
    for (let c = start; c < end; c++) cellSet.add(c);
    cellSet.add(end);
  } else cellSet.add(end);
  const cell = [...cellSet].sort((x, y) => x - y);
  const outcomeOf = (c: number): Skip => {
    const before = index.finishedBy(c, ep).filter((e) => e !== ep);
    if (before.length) return { chapter: c, outcome: 'previous', episodes: [...new Set(before)].sort((x, y) => x - y) };
    const later = index.finishedLaterBy(c, ep);
    if (later != null) return { chapter: c, outcome: 'later', episodes: [later] };
    // a chapter other episodes hold as a part in their own words (a share word or pages), and none finishes (beastars 25:
    // ep 27 holds "102 (part), 103 (part)"); a bare chapter listed above another row's END (A47) or a prose head is not
    // named a part, since nothing says it is one (dagashi-kashi 3 lists 25 bare above its END)
    const parts = (index.byChapter.get(c) ?? []).filter((k) => k.episode !== ep && k.share).map((k) => k.episode);
    return parts.length ? { chapter: c, outcome: 'partly', episodes: [...new Set(parts)].sort((x, y) => x - y) } : { chapter: c, outcome: 'never', episodes: [] };
  };
  const skips: Skip[] = [], unclaimed: Skip[] = [];
  // (1) the gaps inside the cell
  for (let k = 1; k < cell.length; k++) {
    if (cell[k] - cell[k - 1] > 100) continue;
    for (let c = Math.floor(cell[k - 1]) + 1; c < cell[k]; c++) if (!listed.has(c)) skips.push(outcomeOf(c));
  }
  // (2) the jump into the row, past the furthest END any earlier row reached
  const earlier = index.rows.filter((r) => r.episode < ep);
  if (earlier.length && (row.start_chapter != null || hasList)) {
    const top = Math.max(...earlier.map((r) => Number(r.chapter)));
    const first = cell[0];
    if (first - top <= 100) {
      const prev = index.prevRow(ep);
      const across = prev != null && index.unmappedBetween(prev.episode, ep).length > 0;
      for (let c = Math.floor(top) + 1; c < first; c++) {
        if (listed.has(c) || skips.some((s) => s.chapter === c)) continue;
        if (across) unclaimed.push({ ...outcomeOf(c), acrossUnmapped: true }); else skips.push(outcomeOf(c));
      }
    }
  }
  skips.sort((x, y) => x.chapter - y.chapter);
  // the value: from the next INTEGER unit (a fractional END, ajin 19 → 27.5, continues at 28, never 28.5)
  const open = index.endOpenAt(row, ep);
  let walk = Math.floor(end) + 1;
  while (walk <= end + 500 && index.finishedAt(walk, ep)) walk++;
  const value = open ? end : walk;
  const stepped: number[] = [];
  const steppedEps = new Set<number>();
  if (!open) for (let c = Math.floor(end) + 1; c < value; c++) { stepped.push(c); for (const e of index.finishedBy(c, ep)) steppedEps.add(e); }
  return { episode: ep, end, cell, skips, unclaimed, steppedOver: { chapters: stepped, episodes: [...steppedEps].sort((x, y) => x - y) }, partial: open ? end : null, value };
}

/** a list of chapters or episodes as the notes write it (RM58, Sean 2026-12-13): a pair is written out ("40, 41"), a
 * run of three or more takes a hyphen ("35-39") — one formatter for chapters and episodes alike */
export function formatNumbers(xs: number[]): string {
  const s = [...new Set(xs)].sort((a, b) => a - b), out: string[] = [];
  for (let i = 0; i < s.length; i++) {
    let j = i;
    while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
    out.push(j - i >= 2 ? `${s[i]}-${s[j]}` : s.slice(i, j + 1).join(', '));
    i = j;
  }
  return out.join(', ');
}

const OUTCOME_ORDER: SkipOutcome[] = ['previous', 'later', 'partly', 'never'];
/** the phrase for a chapter other episodes hold only as a part (C6; its words ruled by Sean, 2026-12-16) */
export const PARTLY_ADAPTED = 'partly adapted in ep';
const outcomePhrase = (o: SkipOutcome, xs: Skip[]): string => {
  const eps = formatNumbers(xs.flatMap((x) => x.episodes));
  return o === 'previous' ? `previously adapted in ep ${eps}` : o === 'later' ? `not adapted until ep ${eps}` : o === 'partly' ? `${PARTLY_ADAPTED} ${eps}` : 'not adapted in later ep';
};

/** C6 (amended 2026-12-13): the note, worded by Sean's ruling from a row's facts, its parts ordered by the first chapter
 * each names and joined by ' · ':
 *   - a skip with one outcome: "Skips ch 592, previously adapted in ep 508, 509" / "Skips ch 37, not adapted until ep
 *     24" / "Skips ch 529, not adapted in later ep" / "Skips ch 102, 103, partly adapted in ep 27" (ruled by Sean 2026-12-16: other
 *     episodes hold it as a part and none finishes it);
 *   - a skip with more than one, in the order previous, later, partly, never: "Skips ch 80-133: 81-83 previously adapted in
 *     ep 33, 34; 85 not adapted until ep 36; 80, 84, 86-133 not adapted in later ep";
 *   - stepped over: "Ch 40-44 previously adapted in ep 15, 16" (no "Skips");
 *   - the END open: "Ch 46 partially adapted".
 * Only what the row's columns cannot show; '' when there is nothing to say. The words for a scrap ("End of ch",
 * "Scene from ch") are not ruled yet and are not written. */
export function continueNote(f: Pick<RowFacts, 'skips' | 'steppedOver' | 'partial'>, unit: 'ch' | 'vol' = 'ch'): string {
  const Unit = unit === 'ch' ? 'Ch' : 'Vol';
  const parts: [number, string][] = [];
  if (f.skips.length) {
    const groups = OUTCOME_ORDER.map((o) => [o, f.skips.filter((s) => s.outcome === o)] as const).filter(([, xs]) => xs.length);
    const all = formatNumbers(f.skips.map((s) => s.chapter));
    const text = groups.length === 1
      ? `Skips ${unit} ${all}, ${outcomePhrase(groups[0][0], groups[0][1])}`
      : `Skips ${unit} ${all}: ${groups.map(([o, xs]) => `${formatNumbers(xs.map((x) => x.chapter))} ${outcomePhrase(o, xs)}`).join('; ')}`;
    parts.push([Math.min(...f.skips.map((s) => s.chapter)), text]);
  }
  if (f.steppedOver.chapters.length) parts.push([f.steppedOver.chapters[0], `${Unit} ${formatNumbers(f.steppedOver.chapters)} previously adapted in ep ${formatNumbers(f.steppedOver.episodes)}`]);
  if (f.partial != null) parts.push([f.partial, `${Unit} ${f.partial} partially adapted`]);
  return parts.map((p, i) => [p[0], i, p[1]] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((p) => p[2]).join(' · ').slice(0, 600);
}

export type WalkResult = {
  episode: number;
  end: number;
  /** the chapter to open the book at */
  value: number;
  kind: ContinueKind;
  /** false only when the display's derived END + 1 already says it all: kind 'default' and nothing to note */
  stored: boolean;
  facts: RowFacts;
  /** the ruled note ('' when there is nothing to say) */
  note: string;
};

/** derive the continue for ONE anchored canon / mixed row; `finale` = the series is finished and this is its last anchored row */
export function walkContinue(row: CoverageAnchor, index: CoverageIndex, opts: { finale: boolean; unit?: 'ch' | 'vol' }): WalkResult {
  const facts = rowFacts(row, index);
  const end = facts.end;
  let kind: ContinueKind = facts.partial != null ? 'open' : facts.value > Math.floor(end) + 1 ? 'walk' : 'default';
  if (opts.finale) kind = 'post_series';
  const note = continueNote(facts, opts.unit ?? 'ch');
  // a row whose value is END + 1 still carries its note when it skipped (RM58: a skip is a fact on the row), so it is stored
  const stored = kind !== 'default' || note !== '';
  return { episode: row.episode, end, value: facts.value, kind, stored, facts, note };
}

/** the stored VALUE agrees with the walk: the walk's value, or nothing where the walk stores nothing (END + 1 and no note) */
export const continueValueAgrees = (row: CoverageAnchor, w: WalkResult): boolean =>
  row.continue_chapter == null ? !w.stored : Number(row.continue_chapter) === w.value;

/** C2 (amended 2026-09-07) — the two facts the walk cannot see, ruled by Sean with Cursor (the curated-queue split): a curated
 * continue STANDS when (a) it is a named C1 — stored = its own END, the walk says END + 1, and the note says C1 / mid-chapter /
 * straddle (soul-eater 36 the witness) — or (b) it is a researched FINALE (post_series) above a walk that stopped at a unit no
 * anchored row touches (hajime-no-ippo 127: rows 103-126 carry no anchors — the stop is an unknown, A14) — or (c) it is
 * recorded in lib/rulings/curated-continues.ts (a ruled page-level fact, eyeshield 57 → 115). The audit lists a curated
 * disagreement only outside these; the conversion script keeps (a) and (b). */
export const NAMED_C1 = /\bC1\b|mid-?chapter|straddl/i;
export const curatedStandsByRuling = (row: CoverageAnchor, w: WalkResult, index: CoverageIndex | null, ruled?: { chapter: number } | undefined): 'named-c1' | 'finale-above-unknown' | 'ruled' | null => {
  if (row.continue_chapter == null) return null;
  const stored = Number(row.continue_chapter), end = Number(row.chapter);
  // (c) a curated continue recorded in lib/rulings/curated-continues.ts with this value — a page-level fact ruled in
  if (ruled && Number(ruled.chapter) === stored) return 'ruled';
  if (stored === end && w.value === end + 1 && NAMED_C1.test(String(row.continue_note ?? ''))) return 'named-c1';
  // (b) needs the series' index to show the stop is an unknown; with none (a caller that walked one row) it is not shown
  if (index && (row.continue_kind === 'post_series' || w.kind === 'post_series') && stored > w.value && walkStoppedAtUnknown(w, index)) return 'finale-above-unknown';
  return null;
};

/** the walk stopped at a unit NO anchored row touches — an unknown (A14), not a fact about the adaptation */
export const walkStoppedAtUnknown = (w: WalkResult, index: CoverageIndex): boolean => w.kind !== 'open' && !index.byChapter.has(w.value);

/** the kind a stored row should carry for this walk (C6, amended 2026-12-13): the walk's own, or 'walk' for an END + 1 that is
 * stored (a row whose note says a skip, or a curated value) — the labels' "Next chapter" */
export const kindFor = (w: WalkResult): Exclude<ContinueKind, 'default'> => (w.kind === 'default' ? 'walk' : w.kind);

/** the stored continue agrees with the walk in value AND kind (the healer's own test; a curated row is judged on value by the audit) */
export const continueAgrees = (row: CoverageAnchor, w: WalkResult): boolean =>
  continueValueAgrees(row, w) && (row.continue_chapter == null || row.continue_kind === kindFor(w));

/** C2 / C7 (batch 26 wave 5, 2026-12-16): a HEALER row (not curated) the coverage healer has nothing to do on, the one test
 * the healer and the audit's continue_offwalk_healer read. Where the walk stores a value: value, kind and note agree. Where
 * it stores nothing (END + 1, nothing to note): NO value stands. C2: a value equal to END + 1 "is derived by the display
 * and stored only where the row carries a note"; C7: "a healer value stands only where the walk derives it today". Before
 * this, a healer row holding END + 1 [walk] with a stale note passed (continueAgrees reads a stored END + 1 as agreeing
 * with an unstored walk, which is right for a curated row, C6, and wrong for the healer's own). */
export const healerRowSettled = (row: CoverageAnchor, w: WalkResult): boolean =>
  w.stored ? continueAgrees(row, w) && (row.continue_note ?? '') === w.note : row.continue_chapter == null;

/** C7 on a series the healer does not walk (a loose series, A40; one with no instrument, T25): "a healer value stands only
 * where the walk derives it today", and no walk is made there, so a row that is not curated and holds any continue field
 * holds the healer's leftover: the healer clears it whole and continue_offwalk_healer lists it until then. A curated row
 * (manual or source) is never this test's (C7). Before 2026-12-19 the healer skipped such a series whole, so two values the
 * retired parity healer wrote stood for months with no kind and nothing behind them (to-love-ru 32, we-never-learn-bokuben 26). */
export const healerLeftoverOffWalk = (row: Pick<CoverageAnchor, 'continue_chapter' | 'continue_kind' | 'continue_note' | 'continue_source'>): boolean =>
  row.continue_source !== 'manual' && row.continue_source !== 'source' && (row.continue_chapter != null || row.continue_kind != null || row.continue_note != null || row.continue_source != null);

/** C2 / C7: a CURATED row (continue_source manual or source) continue_offwalk_curated lists: its value is not the walk's,
 * and no ruling holds it (curatedStandsByRuling) — the one test the audit and an apply's plan read */
export const curatedListedOffWalk = (row: CoverageAnchor, w: WalkResult, index: CoverageIndex | null, ruled?: { chapter: number } | undefined): boolean =>
  !continueValueAgrees(row, w) && !curatedStandsByRuling(row, w, index, ruled);
