// Batch 26 wave 1 (RM89's first pass): my rulings of 2026-12-16 on the wave's table ("yes to all your recommended").
// The curated map (P10): every ruled change is one entry, with the verdict file it comes from and its reason. The values
// are never typed here: apply-w1.ts reads `old` from the database and `new` from the verdict (a list's sentence_after, or
// the repair's new), and readings-w1.ts reads the ten lists' readings from the same files. Anything a verdict proposes that
// is not an entry here is reported, never applied.
// Not here: saint-seiya-knights-of-the-zodiac.json (its own map, rulings-w1-saint-seiya.ts). NOT ruled: every could_not_settle list; every
// flags_for_sean line; every stored note (episode_annotations, chapter_anchors.note) the new sentences contradict.

export const OUT = 'scripts/ingest/research/batch26/out';
export const HELD_FILES = ['saint-seiya-knights-of-the-zodiac.json']; // apart: its own map and apply (rulings-w1-saint-seiya.ts), never read by apply-w1.ts
export const RULED = '2026-12-16';

/** the stored field a ruled change replaces: the position's sentence, its START, its END */
export type RuledField = 'chapters_adapted' | 'start_chapter' | 'end_chapter';
export type Ruling = {
  series: string;
  episode: number;
  field: RuledField;
  /** the verdict file under OUT */
  file: string;
  /** the list (by its episode) whose sentence_after this is, or whose repairs[] hold it */
  list: number;
  /** 'sentence': the list's own sentence_after; 'repair': an entry of the list's repairs */
  kind: 'sentence' | 'repair';
  confidence: 'high' | 'medium';
  why: string;
};

const AOT = 'attack-on-titan.json', BL = 'black-lagoon.json', GK = 'golden-kamuy.json', KK = 'kamisama-kiss.json', ROK = 'ranking-of-kings.json';
const mine = `my ruling of ${RULED}`;

export const RULINGS: Ruling[] = [
  // ---- the ten lists: the sentence replaced by sentence_after; the position's rows then come from the reading
  { series: 'attack-on-titan', episode: 72, field: 'chapters_adapted', file: AOT, list: 72, kind: 'sentence', confidence: 'medium', why: `ch 110 is split: ep 72 opens with the one scene of it ep 71 left out (Zeke and Levi at the forest camp), then takes ch 111 from the Braus family's arrival and ch 112 up to Eren saying he wants to talk; medium; ${mine}` },
  { series: 'attack-on-titan', episode: 89, field: 'chapters_adapted', file: AOT, list: 89, kind: 'sentence', confidence: 'high', why: `the "vol-34 extended-ending pages" are ch 139's own pages, added inside ch 139 in its volume printing, not a separate piece; high (kept over the verifier's medium); ${mine}` },
  { series: 'black-lagoon', episode: 9, field: 'chapters_adapted', file: BL, list: 9, kind: 'sentence', confidence: 'medium', why: `"parts 2-3" are the arc's chapter titles (ch 3 and 4): ep 9 takes ch 3 up to Roberta's knife in the trunk and from ch 4 only Balalaika's mobilization scene, pulled forward; medium; ${mine}` },
  { series: 'black-lagoon', episode: 10, field: 'chapters_adapted', file: BL, list: 10, kind: 'sentence', confidence: 'medium', why: `ep 10 takes only the shares ep 9 leaves: ch 3's last beats and ch 4 from the crash into the container; medium; ${mine}` },
  { series: 'golden-kamuy', episode: 12, field: 'chapters_adapted', file: GK, list: 12, kind: 'sentence', confidence: 'medium', why: `ep 12 adapts ch 55 and the derby run 60-62, ch 59's closing scene (Ogata hands Hijikata the skin) and, after the credits, ch 70's graveyard ambush; medium; ${mine}` },
  { series: 'golden-kamuy', episode: 24, field: 'chapters_adapted', file: GK, list: 24, kind: 'sentence', confidence: 'medium', why: `the span is 135-139 with ch 139 not whole: ep 24 ends at sea and ch 139's arrival at Karafuto opens ep 25; medium; ${mine}` },
  { series: 'kamisama-kiss', episode: 10, field: 'chapters_adapted', file: KK, list: 10, kind: 'sentence', confidence: 'medium', why: `no part of chs 96-101 is ep 10's source (printed after it aired): its flashback half is the volume-thirteen omake, beside ch 25's beats and ch 50's group date; medium; ${mine}` },
  { series: 'kamisama-kiss', episode: 13, field: 'chapters_adapted', file: KK, list: 13, kind: 'sentence', confidence: 'medium', why: `ep 13's chapter material is ch 30's festival (the guests arriving, Nanami's kagura dance), a part of ch 30; the stored "1-30" reads as the whole season; medium; ${mine}` },
  { series: 'ranking-of-kings', episode: 1, field: 'chapters_adapted', file: ROK, list: 1, kind: 'sentence', confidence: 'medium', why: `only Domas's strand of chs 3 and 4 is cut, not the chapters, and the pulled-forward scenes are from chs 8 and 11; medium; ${mine}` },
  { series: 'ranking-of-kings', episode: 2, field: 'chapters_adapted', file: ROK, list: 2, kind: 'sentence', confidence: 'medium', why: `ep 2 carries the rest of ch 5's duel, parts of chs 6, 7, 8, 12 and 13, and ch 11 from the Shadow clan's fall; medium; ${mine}` },
  // ---- the repairs the lists force on another stored value (P8: a repair on a derivation-tier row moves it to manual)
  { series: 'attack-on-titan', episode: 71, field: 'chapters_adapted', file: AOT, list: 72, kind: 'repair', confidence: 'medium', why: `forced by ep 72's ask: ep 71 leaves out ch 110's opening scene and stops inside ch 111 at the Braus family's arrival, so "110-111" read both whole; medium; ${mine}` },
  { series: 'black-lagoon', episode: 9, field: 'end_chapter', file: BL, list: 9, kind: 'repair', confidence: 'medium', why: `forced by ep 9's ask: the furthest chapter ep 9 adapts in running order is ch 3; its ch 4 material is a moved scene, never a position (A4, A44); medium; ${mine}` },
  { series: 'kamisama-kiss', episode: 13, field: 'start_chapter', file: KK, list: 13, kind: 'repair', confidence: 'medium', why: `forced by ep 13's ask: its first adapted chapter is 30, the stored span's chapters being placed in other episodes; medium; ${mine}` },
  { series: 'ranking-of-kings', episode: 2, field: 'start_chapter', file: ROK, list: 2, kind: 'repair', confidence: 'medium', why: `forced by ep 2's ask: ep 2 carries the rest of ch 5's duel before ch 6, and no page sizes it as A10's exception; medium; ${mine}` },
  { series: 'ranking-of-kings', episode: 3, field: 'chapters_adapted', file: ROK, list: 2, kind: 'repair', confidence: 'medium', why: `forced by ep 2's ask ("is ch 8 whole?"): ch 8's deathbed, will and demon are in ep 3, so its sentence gains them; medium; ${mine}` },
];

/** the ten lists whose rows come from the verdict's reading */
export const RULED_LISTS = RULINGS.filter((r) => r.kind === 'sentence');
