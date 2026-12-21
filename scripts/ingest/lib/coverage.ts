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
//
// THE ROWS (RM78 step 4, my rulings of 2026-12-20: docs/restructure/2026-12-20-rm78-step4/RULES.md, its 24 lines; the
// cases: coverage-rows.test.ts, named by line). The table episode_chapters holds one row a chapter an episode touches,
// and the rows are the truth: an episode that has rows is read from them (readChapterRows), and everything above about
// a sentence's words is what remains for an episode that has none yet. Both feed the ONE index: a chapter's showings
// across a series come from rows where an episode has them and from its sentence where it does not.
//   - The chapters list (lines 1 to 3): every chapter the episode adapts whole, shortened or in part, in number order,
//     wherever it stands (a piece from outside START to END, or one marked out of order, is in it); a moved scene, a
//     glimpse and a re-shown chapter are out of it, and the note names them.
//   - START and END stay the stored ones (line 6): the walk derives and moves neither. Skips are counted over the
//     chapters list, as they always were over a sentence's (the blind check of 2026-12-20: the page I ruled on reads
//     jujutsu-kaisen 30's "Skips ch 65-78" between its 64 and its 79, outside START to END).
//   - FINISHED (lines 19, 20, 22): at the first episode that holds the chapter whole or shortened, or the rest of it
//     after a glimpse (line 5); else at the last episode that holds a part, when an earlier one showed story of it. A
//     chapter shown once only, as a part, is not finished. A47's tail above the END is a sentence's reading only.
//   - READ OVER THE ROWS, an interim reading (C1, C2, T28; the dry run of 2026-12-20): the episode's `abridged` and
//     `partial` annotations, with the precedence they have over a sentence (reReadByAnnotations, one code path), for
//     what is finished and for the continue point: a `partial` over a row that says whole reads a part, open at the
//     END and never finished by that row; an `abridged` over a row that says a part counts as adapted (never above
//     the END: A47). The chapters list and the note still speak from the rows. NOT READ over the rows: the
//     sentence's words; a `graft` or `recap` annotation (the rows say a scrap themselves, as a moved scene or
//     re-shown; one over a row that says whole or a part is an open question); an annotation of another kind
//     (rearranged, divergence); and any annotation over a row that is itself a scene, a glimpse or re-shown. The
//     census class `annotation_against_row` lists each row an annotation contradicts, for research to settle; the
//     precedence retires row by row as they agree.
//   - The continue point (lines 7 to 11) is C1 and C2 as they stand: the END while the episode stops partway through
//     it (its own part that is not the chapter's last, or the next episode starting on it, also where its own row says
//     whole), else the next chapter no earlier episode finished. A chapter left open earlier in the episode, a scene,
//     a glimpse, a chapter out of order and a skip never move it.
//   - The note (lines 13 to 18): one phrase a fact of the rows (rowsFacts, continueNote).
// Line 12 (no continue point set by hand) is not applied here: a hand-set row is walked like any other, and
// curatedStandsByRuling and the healer's rule stand until the dry run is read.
import { allSegments, volumeUnit } from './list-segments';
import { isStoryRow, sentenceInVolumes, type EdgeRow } from './episode-edges';
import { isEpisodeChapterExtent, type EpisodeChapterExtent } from './episode-chapters';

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

/** a row of episode_chapters as the walk reads it (RM78 step 4, 2026-12-20): lib/walk-input.ts#readWalkInput hands the
 * stored rows, an episode's in its list's order */
export type CoverageChapterRow = {
  chapter: number | string | null;
  volume: number | null;
  work: string | null;
  extent: string;
  story_weight?: string | null;
  /** absent or empty: not read yet */
  placement?: string | null;
  reshown: boolean;
  first_episode: number | null;
  pages_from: number | null;
  pages_to: number | null;
  certainty?: string | null;
};

/** what ONE row says of its unit, as the walk reads it (RULES.md lines 1 to 5, 19 and 20):
 *   - `whole`: the chapter adapted whole, or the rest of it after a glimpse (line 5); `shortened`: told start to end
 *     with material cut, which counts as adapted (line 20). Both finish the chapter at this episode;
 *   - `part`: one stretch of the chapter (partially_adapted), or, on a position counted in volumes (T24), a unit
 *     inside the volume. It touches the chapter;
 *   - `scene` (a moved scene), `glimpse` (a brief first showing that carries no story) and `reshown` (shown before):
 *     out of the chapters list, never finishing nor opening a chapter; the note names them (lines 2 and 4).
 * Re-shown outranks a glimpse, a glimpse a moved scene: a re-shown moved scene is re-shown (my-hero-academia 169's
 * 425), a moved scene of one panel is a glimpse (jujutsu-kaisen 26's 74). */
export type RowKind = 'whole' | 'shortened' | 'part' | 'scene' | 'glimpse' | 'reshown';
export type ReadRow = EdgeRow & {
  /** the chapter by its own number, as the edges read a row's (lib/episode-edges.ts#edgeRowsOf): 27.5 is not 27, so a
   * bonus chapter told whole never finishes the chapter it follows. (A sentence's "27.5" is read at 27, above: the
   * words' limit, not the rows'.) On a position in volumes, the volume */
  unit: number;
  extent: EpisodeChapterExtent;
  kind: RowKind;
  touch: Touch;
  /** the row's part was read whole: it starts on the page after an earlier glimpse of the chapter (line 5) */
  afterGlimpse: boolean;
  first_episode: number | null;
  pages_from: number | null;
  pages_to: number | null;
  /** worked out with no page read (certainty worked_out): the note says "(best estimate)" (line 17) */
  estimate: boolean;
};

const numberOrNull = (v: unknown): number | null => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));

/** an episode's own rows as the walk reads them, in their list's order: another work's rows are not this series'
 * chapters and are left out, as the census leaves them (lib/census-checks.ts#walkTouchOffRows), and so is a row that
 * names no unit on the position's scale (a volume alone on a position counted in chapters, T24) or holds a word
 * outside the extents. `inVolumes`: the position is counted in volumes (T24), so the unit is the volume and a row that
 * also names a chapter is a unit inside it, a part of the volume as a sentence's 'v16 ch 1-3' is (spanReadings) */
export function readChapterRows(rows: readonly CoverageChapterRow[], inVolumes: boolean): ReadRow[] {
  const out: ReadRow[] = [];
  for (const r of rows) {
    if (r.work != null || !isEpisodeChapterExtent(r.extent)) continue;
    const chapter = numberOrNull(r.chapter), volume = numberOrNull(r.volume);
    const unit = inVolumes ? volume : chapter;
    if (unit == null) continue;
    const inside = inVolumes && chapter != null;
    const kind: RowKind = r.reshown ? 'reshown'
      : r.story_weight === 'glimpse' ? 'glimpse'
      : r.extent === 'moved_scene' ? 'scene'
      : inside || r.extent === 'partially_adapted' ? 'part'
      : r.extent === 'shortened' ? 'shortened' : 'whole';
    out.push({
      unit, extent: r.extent, reshown: !!r.reshown, story_weight: r.story_weight ?? null, placement: r.placement ?? null, kind,
      touch: kind === 'whole' || kind === 'shortened' ? 'whole' : kind === 'part' ? 'part' : 'never', afterGlimpse: false,
      first_episode: numberOrNull(r.first_episode),
      // a page is of the chapter: on a unit inside a volume it says nothing of the volume's pages
      pages_from: inside ? null : numberOrNull(r.pages_from), pages_to: inside ? null : numberOrNull(r.pages_to),
      estimate: r.certainty === 'worked_out',
    });
  }
  return out;
}

/** closes: a CLOSING share of the chapter here (C1, 2026-12-16): it finishes the chapter at this episode.
 * fromRows: the episode's rows said it (RM78 step 4), not its sentence. shows: story of the chapter is shown here, in
 * the list (whole or part) or as a moved scene; a scrap of a sentence, a glimpse and a re-showing show none */
/** reread: on the rows, an annotation and not the row says this touch (the interim precedence of 2026-12-20) */
type Contribution = { episode: number; touch: Touch; isStart: boolean; isEnd: boolean; closes: boolean; share: boolean; fromRows: boolean; shows: boolean; reread: boolean };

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
  /** the row's own rows of episode_chapters as the walk read them (RM78 step 4), in their list's order; null where
   * the episode has none and its sentence was read */
  rowsOf: (row: CoverageAnchor) => readonly ReadRow[] | null;
  /** finished by a row BEFORE `episode` in watch order (RULES.md line 10: "stepping past chapters an earlier episode adapted") */
  finishedBefore: (chapter: number, episode: number) => boolean;
  /** the episodes before `episode` that hold `chapter` as a PART (a row's, or a sentence's reading), in watch order:
   * what "begun in ep N" names (RULES.md line 15; an episode that held it whole, or showed a scene of it, began no part) */
  partsBefore: (chapter: number, episode: number) => number[];
  /** how many canon or mixed episodes stand strictly between two episodes; filler is not counted (RULES.md line 15) */
  toldBetween: (from: number, to: number) => number;
};

const ANNOTATION_TOUCH: Record<string, Touch | undefined> = { abridged: 'whole', partial: 'part', graft: 'never', recap: 'never' };

export type CoverageOpts = {
  /** the episodes ruled position-less for this series (A44, ANCHOR_SUPPRESSED): never "not mapped" */
  suppressed?: readonly number[];
  /** the series' rows of episode_chapters by episode, each episode's in its list's order (RM78 step 4, 2026-12-20;
   * lib/walk-input.ts#readWalkInput). An episode that has rows is read from them; one that has none keeps the reading
   * of its sentence. Both feed the one index */
  chapterRows?: ReadonlyMap<number, readonly CoverageChapterRow[]>;
  /** the series' unit (T24): where an episode has rows and no sentence to say which scale its position is on, a
   * series that counts in volumes reads them in volumes */
  unit?: 'ch' | 'vol';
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
  // RM78 step 4 (2026-12-20): an episode that has rows is read from them
  const readOf = new Map<number, ReadRow[]>();
  const glimpsed = new Map<number, { pages_to: number | null }[]>();
  // every episode's own rows first, and the episodes that hold a first-time PART of each chapter, by a row or, for an
  // episode without rows, by its sentence's words: line 5 asks what comes LATER
  const ownOf = new Map<number, ReadRow[]>();
  const partEpisodes = new Map<number, number[]>();
  const holdsPart = (unit: number, episode: number): void => { partEpisodes.set(unit, [...(partEpisodes.get(unit) ?? []), episode]); };
  for (const r of rows) {
    const stored = opts.chapterRows?.get(Number(r.episode));
    const own = stored?.length ? readChapterRows(stored, String(r.chapters_adapted ?? '').trim() ? sentenceInVolumes(r.chapters_adapted) : opts.unit === 'vol') : [];
    if (own.length) { ownOf.set(r.episode, own); for (const x of own) if (x.kind === 'part') holdsPart(x.unit, r.episode); }
    else for (const [n, x] of spanReadings(r.chapters_adapted)) if (x.touch === 'part') holdsPart(n, r.episode);
  }
  // annotations, in a FIXED precedence (never the query's row order — kinnikuman 33 carried abridged{95-120} AND
  // partial{98} and flip-flopped between heals): `abridged` first, upgrading only what the row's own span lists (a
  // block-level abridged{116-126} copied onto six rows must not credit every row with the whole block); then
  // partial / graft / recap, which TOUCH the chapters they name and WIN — covered means finished, not touched, and an
  // explicit partial on the END keeps it open. ONE re-reading for both feeds (P2): the span of a sentence's entries
  // and the span of an episode's rows are re-read here. On a sentence all four kinds read, as they always did. On ROWS
  // (`onRows`) only the two that say a SHARE read, `abridged` and `partial`: what a `graft` or a `recap` says, that the
  // piece is a scrap, the rows say themselves as a moved scene or re-shown.
  // OPEN QUESTION (RM78 step 4, for the session; the dry run of 2026-12-20): a `graft` or `recap` annotation over a row
  // that says whole or a part is NOT read by the walk (saint-seiya 40: graft{28} beside its one part row of 28); the
  // census class `annotation_against_row` lists it for research.
  // Returns the chapters partial / graft / recap re-read
  const reReadByAnnotations = (span: Map<number, Touch>, episode: number, onRows = false): Set<number> => {
    const anns = [...(annByEp.get(episode) ?? [])].sort((x, y) => (ANNOTATION_TOUCH[x.kind] === 'whole' ? 0 : 1) - (ANNOTATION_TOUCH[y.kind] === 'whole' ? 0 : 1));
    const annotated = new Set<number>();
    for (const a of anns) {
      const t = ANNOTATION_TOUCH[a.kind];
      if (!t || (onRows && t === 'never')) continue;
      for (const c of annotationChapters(a.chapters)) {
        if (t === 'whole') { if (span.get(c) === 'part') span.set(c, 'whole'); }
        else if (span.get(c) !== 'never') { span.set(c, t); annotated.add(c); }
      }
    }
    return annotated;
  };
  let prev: CoverageAnchor | null = null;
  for (const r of rows) {
    const end = Number(r.chapter);
    const own = ownOf.get(r.episode) ?? [];
    if (own.length) {
      // THE ROWS (RULES.md lines 1 to 5, 19, 20): each row says its own episode's share. No word of the sentence is
      // read, and a row above the END keeps what its extent says (a bigger piece from elsewhere is a part, a whole
      // chapter told out of order is whole: lines 3 and 11), where A47 reads a sentence's chapter above the END as a
      // tail. The episode's annotations then re-read the rows' span as they re-read a sentence's (below).
      const start = r.start_chapter == null ? null : Number(r.start_chapter);
      // line 5: the rest of a chapter after a glimpse counts as the whole chapter: a part that starts on the page after
      // an earlier episode's glimpse of it, where no earlier episode shows story of it (demon-slayer 32's 62, p.3-19
      // after ep 31's p.1-2) and no LATER episode holds a first-time part of it: with one, this is a middle stretch
      // and not the rest (the blind check of 2026-12-20: p.1-2 glimpsed, p.3-10 here, p.11-20 an episode later). The
      // rows are walked in watch order, so byChapter holds the earlier episodes alone here
      for (const x of own) {
        if (x.kind !== 'part' || x.pages_from == null || (byChapter.get(x.unit) ?? []).some((k) => k.shows)) continue;
        if ((partEpisodes.get(x.unit) ?? []).some((e) => e > r.episode)) continue;
        if ((glimpsed.get(x.unit) ?? []).some((g) => g.pages_to != null && g.pages_to + 1 === x.pages_from)) { x.afterGlimpse = true; x.kind = 'whole'; x.touch = 'whole'; }
      }
      for (const x of own) if (x.kind === 'glimpse') glimpsed.set(x.unit, [...(glimpsed.get(x.unit) ?? []), { pages_to: x.pages_to }]);
      const span = new Map<number, Touch>();
      for (const x of own) span.set(x.unit, strongestTouch([span.get(x.unit) ?? 'never', x.touch]));
      // START and END stay the stored ones (line 6: the anchor writer's, held to the rows by lib/episode-edges.ts and
      // the census's start_off_rows / end_off_rows / edge_beyond_rows): the walk derives and moves neither. An edge NO
      // row names is read as the position it is, whole, as on a row with no list (A10 / A47 judged it); one a row names
      // only as a scene, a glimpse or a re-showing stays what the row says.
      // OPEN QUESTION (RM78 step 4, for the session): should an edge no row names be in the chapters list at all?
      if (start != null && !span.has(start)) span.set(start, 'whole');
      if (!span.has(end)) span.set(end, 'whole');
      // ANNOTATIONS OVER ROWS, AN INTERIM READING (C1, C2, T28; the session's decision on the dry run of 2026-12-20):
      // an episode's `abridged` and `partial` annotations keep, over its rows, the precedence they have over its
      // sentence, for what is FINISHED and for the continue point. A `partial` over a row that says whole reads the
      // chapter as a part (the converter wrote a bare number as whole: angel-heart 1, naruto-shippuden 220): open at
      // the END as C1 held it, and never finished by that row; an `abridged` over a row that says a part counts the
      // chapter adapted (one-piece-log-fish-man-island-saga 1 to 11). Of 185 points the walk on rows alone would have
      // moved to another chapter, 78 moved only on such a disagreement, and a row's `certainty` does not say which
      // side read a page. Until research settles each row the annotation is the more specific stored fact, and the
      // conservative reading for a reader; the census class `annotation_against_row` lists the disagreements row by
      // row. The chapters list and the note still speak from the rows (rowFacts, rowsFacts).
      const said = new Map(span);
      const annotated = reReadByAnnotations(span, r.episode, true);
      // A47 after the annotations, as on a sentence: an `abridged` annotation never finished a chapter above the END
      // there (the upgrade was read back to a tail), so above the END the row keeps what it says (golden-kamuy 43: two
      // pages of 216 past its END 215 under abridged{216} stay a part, and ep 44's skip of 216 reads "partly adapted")
      for (const [c, t] of span) if (c > end && t === 'whole' && said.get(c) === 'part') span.set(c, 'part');
      readOf.set(r.episode, own);
      listedOf.set(r.episode, span);
      prev = r;
      for (const [c, touch] of span) {
        const scene = own.some((x) => x.unit === c && x.kind === 'scene');
        const shows = touch !== 'never' || scene;
        // a share in the rows' own words (a part, a scene): what a skip's "partly adapted in ep" names. A chapter only
        // an annotation calls a part is not named one, as a sentence's bare chapter under a `partial` never was
        const share = shows && touch !== 'whole' && (scene || own.some((x) => x.unit === c && x.kind === 'part'));
        // re-read: the annotation, not the row, says this touch. A part so read is never the last part that finishes
        const reread = annotated.has(c) && touch !== said.get(c);
        byChapter.set(c, [...(byChapter.get(c) ?? []), { episode: r.episode, touch, isStart: c === start, isEnd: c === end, closes: false, share, fromRows: true, shows, reread }]);
      }
      continue;
    }
    const readings = spanReadings(r.chapters_adapted);
    const span = new Map([...readings].map(([n, x]) => [n, x.touch]));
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
    const annotated = reReadByAnnotations(span, r.episode);
    // A47: the END is the last chapter the episode adapted substantively — a chapter listed ABOVE it is a tail the next
    // row owns, a teaser, an echo or a graft, never finished here (sailor-moon 46: '14 (daily-life reset echoed)')
    for (const [c, t] of span) if (c > end && t === 'whole') span.set(c, 'part');
    listedOf.set(r.episode, span);
    for (const [c, touch] of span) {
      // a CLOSING share finishes the chapter here, unless an annotation re-read it (partial / graft / recap win) or it sits
      // above the END (A47: never finished here)
      const closes = touch === 'part' && c <= end && !!readings.get(c)?.closes && readings.get(c)?.touch === 'part' && !annotated.has(c);
      const share = touch === 'part' && !!readings.get(c)?.share;
      byChapter.set(c, [...(byChapter.get(c) ?? []), { episode: r.episode, touch, isStart: c === start, isEnd: c === end, closes, share, fromRows: false, shows: touch !== 'never', reread: false }]);
    }
  }
  for (const list of byChapter.values()) list.sort((x, y) => x.episode - y.episode);
  // FINISHED ON THE ROWS (RULES.md lines 19, 20 and 22; RM78 step 4, 2026-12-20). A chapter is finished at the first
  // episode that holds it whole or shortened (shortened counts as adapted), else (where NO episode holds it whole: the
  // blind check of 2026-12-20; parts at episodes 1 and 3 and whole at 5 is finished at 5) at the LAST episode that
  // holds a part of it, when an earlier episode showed story of it: another part (two or more episodes hold parts) or a scene moved
  // ahead (demon-slayer 26's 53, after ep 25's p.1-4). A chapter shown once only, as a part, is not finished by that
  // part (my words of 2026-12-20, round 4: "if the chapter ended on something that was partially adapted, then the
  // continue point can start from that same chapter"). An episode without rows counts as a showing through its
  // sentence's reading, so a chapter a waiting list names later is never finished by one partial row (step 3's record),
  // and the last part finishes on the rows only: a sentence's part finishes by its own words, as before (START, a
  // closing share, an END no longer open).
  const partsFinishAt = new Map<number, number>();
  for (const [c, list] of byChapter) {
    const parts = list.filter((k) => k.touch === 'part');
    const last = parts[parts.length - 1];
    // a part an annotation read over a row that says whole finishes nothing: "never finished by that row"
    if (last?.fromRows && !last.reread && !list.some((k) => k.touch === 'whole') && list.some((k) => k.episode < last.episode && k.shows)) partsFinishAt.set(c, last.episode);
  }
  /** the contribution finishes its chapter at its own episode, whatever comes later (an END's part that is no longer
   * open is finishedBy's, below) */
  const settles = (c: number, k: Contribution): boolean =>
    k.touch === 'whole' || (k.fromRows ? k.touch === 'part' && partsFinishAt.get(c) === k.episode : k.isStart || k.closes);
  const nextRow = (episode: number): CoverageAnchor | null => rows.find((r) => r.episode > episode) ?? null;
  const rowOf = new Map(rows.map((r) => [r.episode, r]));
  const endOpenAt = (row: CoverageAnchor, episode: number): boolean => {
    const end = Number(row.chapter);
    // (a) a later first-time remainder: the next canon / mixed row STARTS on this END and has not aired for this reader
    const g = nextRow(row.episode);
    if (g && g.start_chapter != null && Number(g.start_chapter) === end && g.episode > episode) return true;
    // (b) the span marks the END page-partial and no other row at or before `episode` finishes it
    const own = listedOf.get(row.episode)?.get(end);
    // (C1, 2026-12-16) a CLOSING share of the END here, or at or before `episode` elsewhere, leaves nothing pending.
    // On the rows (lines 8 and 9): the END's part is open unless it is the chapter's last part (settles)
    if (own === 'part') {
      if ((byChapter.get(end) ?? []).some((k) => k.episode === row.episode && (k.closes || (k.fromRows && settles(end, k))))) return false;
      const others = (byChapter.get(end) ?? []).filter((k) => k.episode !== row.episode && k.episode <= episode);
      return !others.some((k) => settles(end, k));
    }
    return false;
  };
  /** the contributions at or before `episode` that finish `chapter` by then */
  const finishers = (chapter: number, episode: number): Contribution[] =>
    (byChapter.get(chapter) ?? []).filter((k) => {
      if (k.episode > episode) return false;
      if (settles(chapter, k)) return true;
      if (!k.fromRows && k.isEnd) { const r = rowOf.get(k.episode); return !!r && !endOpenAt(r, episode); }
      return false;
    });
  const finishedBy = (chapter: number, episode: number): number[] => {
    const out = new Set<number>();
    for (const k of finishers(chapter, episode)) {
      out.add(k.episode);
      // a chapter finished by its last part was adapted by every episode that showed a share of it before (line 18:
      // "chapters stepped over name the episodes that adapted them"): dragon-ball-z 210 is eps 17, 18 and 19
      if (k.fromRows && k.touch === 'part') for (const e of byChapter.get(chapter) ?? []) if (e.episode < k.episode && e.shows && e.touch !== 'whole') out.add(e.episode);
    }
    return [...out].sort((x, y) => x - y);
  };
  const finishedAt = (chapter: number, episode: number): boolean => finishers(chapter, episode).length > 0;
  const finishedBefore = (chapter: number, episode: number): boolean => finishers(chapter, episode).some((k) => k.episode < episode);
  const finishedLaterBy = (chapter: number, episode: number): number | null => {
    for (const k of byChapter.get(chapter) ?? []) {
      if (k.episode <= episode) continue;
      if (settles(chapter, k) || (!k.fromRows && k.isEnd)) return k.episode;
    }
    return null;
  };
  const partsBefore = (chapter: number, episode: number): number[] => (byChapter.get(chapter) ?? []).filter((k) => k.episode < episode && k.touch === 'part').map((k) => k.episode);
  // an episode with no row in `episodes` that holds a position is treated as canon (the AFL-lag case, above); a
  // fractional episode is counted only where it holds a position (episodes are walked as integers)
  const told = (n: number): boolean => { const t = typeOf(n); return t === 'canon' || t === 'mixed' || (t === undefined && rowOf.has(n)); };
  const toldBetween = (from: number, to: number): number => {
    let n = 0;
    for (let e = Math.floor(from) + 1; e < to; e++) if (told(e)) n++;
    for (const r of rows) if (!Number.isInteger(r.episode) && r.episode > from && r.episode < to) n++;
    return n;
  };
  const prevRow = (episode: number): CoverageAnchor | null => { let p: CoverageAnchor | null = null; for (const r of rows) { if (r.episode >= episode) break; p = r; } return p; };
  const startOf = (row: CoverageAnchor): number | null => (row.start_chapter != null ? Number(row.start_chapter) : derivedStart.get(row.episode) ?? null);
  return { rows, byChapter, nextRow, finishedAt, finishedBy, endOpenAt, finishedLaterBy, listed: (row) => listedOf.get(row.episode) ?? new Map(), startOf, notMapped, unmappedBetween, prevRow, rowsOf: (row) => readOf.get(row.episode) ?? null, finishedBefore, partsBefore, toldBetween };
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
  /** what the episode's rows say, for the note (RULES.md lines 14 to 17); absent where the episode has no rows and its
   * sentence was read */
  rows?: RowsFacts;
};

/** the chapters one phrase of the note names, and whether every row behind it was worked out with no page read (line 17) */
export type RowPhrase = { chapters: number[]; estimate: boolean };
/** the facts of an episode's rows the note words, one phrase a fact (RULES.md lines 13 to 17) */
export type RowsFacts = {
  /** every chapter the episode holds as a part, whether it leaves it open or finishes it, and the END while it is open
   * (line 14); `begun` names the episode its earlier part stands in where that is further back than BEGUN_WINDOW
   * (line 15), else null. The near group first, then by `begun` */
  parts: (RowPhrase & { begun: number | null })[];
  /** scenes moved here from another chapter */
  scenes: RowPhrase | null;
  glimpses: RowPhrase | null;
  /** chapters shown before, by the episode that first showed them (null: not stored) */
  reshown: (RowPhrase & { from: number | null })[];
  shortened: RowPhrase | null;
};

/** how many canon or mixed episodes back a part's earlier part may stand before the note says where it began (RULES.md
 * line 15, my number of 2026-12-20: "within the last like 5 episodes that are either ... mixed or ... have any canon");
 * filler is not counted */
export const BEGUN_WINDOW = 5;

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
 *     episode; a skip never moves it.
 * ON THE ROWS (RM78 step 4, 2026-12-20; RULES.md lines 1 to 3, 10, 11), where the episode has rows: the cell is every
 * chapter its rows hold whole, shortened or in part, in number order, wherever it stands; the skips are counted over
 * that cell by (1) and (2) as over a sentence's, a piece from outside START to END among it; the value steps past what
 * an EARLIER episode finished. */
export function rowFacts(row: CoverageAnchor, index: CoverageIndex): RowFacts {
  const ep = row.episode;
  const end = Number(row.chapter);
  const listed = index.listed(row);
  const start = index.startOf(row);
  // RM78 step 4 (2026-12-20): the episode's own rows, where it has them; its sentence is then not read
  const own = index.rowsOf(row);
  const hasList = !!own || !!String(row.chapters_adapted ?? '').trim();
  const cellSet = new Set<number>();
  if (own) {
    // lines 1 to 3: every chapter the episode adapts whole, shortened or in part, in number order, wherever it stands
    // (a piece from outside START to END, or marked out of order, is in the list); a scene, a glimpse and a re-shown
    // chapter are 'never' and out of it
    // (the rows' own list: an annotation re-reads a share between whole and part, never a chapter out of it, and a
    // chapter only an annotation names is a touch in the index and never in the list, as with a sentence)
    for (const c of [...own.map((x) => x.unit), ...(start != null ? [start] : []), end]) if (listed.get(c) !== 'never') cellSet.add(c);
  } else if (hasList) {
    const stored = spanContributions(row.chapters_adapted);
    for (const c of [...stored.keys(), ...(start != null ? [start] : []), end]) if (c <= end && listed.get(c) !== 'never') cellSet.add(c);
  } else if (start != null) {
    for (let c = start; c < end; c++) cellSet.add(c);
    cellSet.add(end);
  } else cellSet.add(end);
  const cell = [...cellSet].sort((x, y) => x - y);
  // The skips are counted over the chapters list, on the rows as on a sentence (the blind check of 2026-12-20, the
  // session's decision: the page I ruled on is the rule, and a count kept to the stored START and END dropped
  // jujutsu-kaisen 30's and beastars 27's skips).
  // OPEN QUESTION (RM78 step 4, for the session): a row marked `out_of_order` is in the list and the gap up to it is
  // counted like any other; nothing ruled says a marked piece claims no skip.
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
  // On the rows, a chapter above the END that THIS episode's own row finishes (a whole chapter told out of order, a row
  // past a stored END) never moves its point: the walk steps past what an EARLIER episode adapted (lines 10 and 11). A
  // sentence never finishes a chapter above its END (A47), so its test is the one it always was.
  // OPEN QUESTION (RM78 step 4, for the session): END 107 and a whole row for 108 in the same episode reads 108, the
  // chapter the viewer has just seen whole; line 10's "not yet adapted" alone would read 109.
  const past = (c: number): boolean => (own ? index.finishedBefore(c, ep) : index.finishedAt(c, ep));
  let walk = Math.floor(end) + 1;
  while (walk <= end + 500 && past(walk)) walk++;
  const value = open ? end : walk;
  const stepped: number[] = [];
  const steppedEps = new Set<number>();
  if (!open) for (let c = Math.floor(end) + 1; c < value; c++) { stepped.push(c); for (const e of index.finishedBy(c, ep)) if (!own || e !== ep) steppedEps.add(e); }
  const facts: RowFacts = { episode: ep, end, cell, skips, unclaimed, steppedOver: { chapters: stepped, episodes: [...steppedEps].sort((x, y) => x - y) }, partial: open ? end : null, value };
  if (own) facts.rows = rowsFacts(own, listed, index, ep, open ? end : null);
  return facts;
}

/** lines 14 to 17: what an episode's rows say, for the note. `openEnd`: the END while it is open (C1), named a part
 * also where the episode's own row holds it whole and the next episode starts on it (line 22: each neighbor holds a
 * part, and a row that says whole there is put right). It is not named where the episode's own rows hold that chapter
 * only as re-shown, a glimpse or a scene (line 16, the blind check of 2026-12-20: never "Ch 5 re-shown · Ch 5
 * partially adapted"; the stored END then contradicts its rows, which is the edge classes' to list).
 * OPEN QUESTION (RM78 step 4, for the session; line 22 against the page): the LATER neighbor. Where the episode before
 * ENDs on this START as a part and this episode's own row says whole, line 22 would name the chapter a part here too.
 * The page I ruled on does not: a-certain-scientific-railgun 62 (START 67, its row whole, after ep 61's part of 67)
 * reads "Glimpse of ch 68" and nothing of 67. The whole row is left as it says, and finishes the chapter here */
function rowsFacts(own: readonly ReadRow[], listed: ReadonlyMap<number, Touch>, index: CoverageIndex, ep: number, openEnd: number | null): RowsFacts {
  const sorted = (xs: number[]): number[] => [...new Set(xs)].sort((x, y) => x - y);
  const unitsOf = (kind: RowKind): number[] => sorted(own.filter((x) => x.kind === kind).map((x) => x.unit));
  /** every row behind the phrase was worked out with no page read (line 17); a phrase no row is behind is not one */
  const estimate = (chapters: number[], behind: (x: ReadRow) => boolean): boolean => { const rs = own.filter((x) => chapters.includes(x.unit) && behind(x)); return rs.length > 0 && rs.every((x) => x.estimate); };
  const phrase = (kind: RowKind): RowPhrase | null => { const chapters = unitsOf(kind); return chapters.length ? { chapters, estimate: estimate(chapters, (x) => x.kind === kind) } : null; };
  // THE NOTE SPEAKS FROM THE ROWS (the session's decision on the dry run of 2026-12-20). `listed` is what the walk
  // reads: the rows' strongest share, re-read by a `partial` or an `abridged` annotation for the index.
  //   - a part: a chapter the episode's own ROW holds as a part (a chapter written twice keeps the stronger share),
  //     and the END while the walk holds it open, as the note always said of an open END. A `partial` annotation
  //     over rows that say whole does not make each chapter it names "partially adapted" (d-gray-man 98's
  //     partial{141-144}: "Ch 143 partially adapted", the open END, and nothing of 141 and 142);
  //   - a row that says a part under an `abridged` annotation counts as adapted: it is not named a part, and no phrase
  //     says more (pinned);
  //   - the END is not named while the rows hold it only as a scrap (line 16).
  const reads = (c: number): Touch => listed.get(c) ?? 'never';
  const partial = sorted([...unitsOf('part').filter((c) => reads(c) === 'part'), ...(openEnd != null && reads(openEnd) !== 'never' ? [openEnd] : [])]);
  const groups = new Map<number | null, number[]>();
  for (const c of partial) {
    // line 15: where its earlier PART stands further back than the last BEGUN_WINDOW canon or mixed episodes, the note
    // says where it began (the first episode that held a part of it): the rows just above do not show it. An episode
    // that held the chapter whole began no part (the blind check of 2026-12-20)
    const earlier = index.partsBefore(c, ep);
    const begun = earlier.length && index.toldBetween(earlier[earlier.length - 1], ep) >= BEGUN_WINDOW ? earlier[0] : null;
    groups.set(begun, [...(groups.get(begun) ?? []), c]);
  }
  const parts = [...groups].sort(([a], [b]) => (a ?? -Infinity) - (b ?? -Infinity)).map(([begun, chapters]) => ({ chapters, begun, estimate: estimate(chapters, isStoryRow) }));
  const from = new Map<number | null, number[]>();
  for (const x of own) if (x.kind === 'reshown') from.set(x.first_episode, [...(from.get(x.first_episode) ?? []), x.unit]);
  const reshown = [...from].map(([f, cs]) => ({ chapters: sorted(cs), from: f, estimate: estimate(cs, (x) => x.kind === 'reshown' && x.first_episode === f) }));
  return { parts, scenes: phrase('scene'), glimpses: phrase('glimpse'), reshown, shortened: phrase('shortened') };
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
 * Only what the row's columns cannot show; '' when there is nothing to say.
 * ON THE ROWS (RM78 step 4, RULES.md lines 13 to 18, my rulings of 2026-12-20), where the episode has rows (`rows`):
 *   - a part: "Ch 173, 174 partially adapted", every chapter the episode holds as a part, whether it leaves it open or
 *     finishes it, the open END among them (line 14);
 *   - "Ch 317, 318 partially adapted, begun in ep 56" where the earlier part stands further back than BEGUN_WINDOW
 *     canon or mixed episodes (line 15);
 *   - "Scene from ch 184" / "Scenes from ch 612-614"; "Glimpse of ch 62"; "Ch 276 re-shown from ep 81" ("Ch 425
 *     re-shown" where the first episode is not stored); "Ch 172-176 shortened" (line 16);
 *   - " (best estimate)" after the words of a phrase whose every row was worked out with no page read (line 17);
 *   - skips and chapters stepped over, worded as above, worked out from the rows (line 18).
 * An episode with no rows gets the note it always did: a sentence's scrap is not worded. */
export function continueNote(f: Pick<RowFacts, 'skips' | 'steppedOver' | 'partial' | 'rows'>, unit: 'ch' | 'vol' = 'ch'): string {
  const Unit = unit === 'ch' ? 'Ch' : 'Vol';
  const parts: [number, string][] = [];
  if (f.rows) {
    const R = f.rows;
    const est = (p: RowPhrase): string => (p.estimate ? ' (best estimate)' : '');
    if (R.scenes) parts.push([R.scenes.chapters[0], `${R.scenes.chapters.length > 1 ? 'Scenes' : 'Scene'} from ${unit} ${formatNumbers(R.scenes.chapters)}${est(R.scenes)}`]);
    for (const g of R.reshown) parts.push([g.chapters[0], `${Unit} ${formatNumbers(g.chapters)} re-shown${g.from != null ? ` from ep ${g.from}` : ''}${est(g)}`]);
    if (R.glimpses) parts.push([R.glimpses.chapters[0], `Glimpse of ${unit} ${formatNumbers(R.glimpses.chapters)}${est(R.glimpses)}`]);
    for (const p of R.parts) parts.push([p.chapters[0], `${Unit} ${formatNumbers(p.chapters)} partially adapted${p.begun != null ? `, begun in ep ${p.begun}` : ''}${est(p)}`]);
    if (R.shortened) parts.push([R.shortened.chapters[0], `${Unit} ${formatNumbers(R.shortened.chapters)} shortened${est(R.shortened)}`]);
  }
  if (f.skips.length) {
    const groups = OUTCOME_ORDER.map((o) => [o, f.skips.filter((s) => s.outcome === o)] as const).filter(([, xs]) => xs.length);
    const all = formatNumbers(f.skips.map((s) => s.chapter));
    const text = groups.length === 1
      ? `Skips ${unit} ${all}, ${outcomePhrase(groups[0][0], groups[0][1])}`
      : `Skips ${unit} ${all}: ${groups.map(([o, xs]) => `${formatNumbers(xs.map((x) => x.chapter))} ${outcomePhrase(o, xs)}`).join('; ')}`;
    parts.push([Math.min(...f.skips.map((s) => s.chapter)), text]);
  }
  if (f.steppedOver.chapters.length) parts.push([f.steppedOver.chapters[0], `${Unit} ${formatNumbers(f.steppedOver.chapters)} previously adapted in ep ${formatNumbers(f.steppedOver.episodes)}`]);
  // an episode with no rows: the END open, as before; on the rows it is among the parts above
  if (!f.rows && f.partial != null) parts.push([f.partial, `${Unit} ${f.partial} partially adapted`]);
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
