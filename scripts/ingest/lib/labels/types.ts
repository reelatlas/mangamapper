// The shape of the labels registry (RM58 wave 4b stage 1): the one home for the
// words that classify an episode, a series and a related work. A REGISTRY, not an
// enum, as lib/rulings/source-kinds.ts is: one declarative record a question, its
// values the words Sean settled on 2026-12-13 (moved on his answers to the label calls of
// 2026-12-14, stage 2a), and every stored word that lands on
// a value today named with its real table and column (S29: a stored key is kept
// apart from its label, and an old key is read as the new one by one function).
// Pure: no database import, so the app can read the same records the writers do (P2).

/** the real tables a stored word is read from */
export type StoredTable =
  | 'episodes'
  | 'episode_annotations'
  | 'chapter_anchors'
  | 'series'
  | 'series_components'
  | 'watch_order_entries'
  | 'series_relations'
  | 'episode_correspondence'
  | 'series_arcs'
  | 'volume_boundaries'
  | 'episode_chapters'
  // RM96: a position's sources, one row a source (20261217100100)
  | 'episode_chapters_read_from';

/** who moves a stored word onto its label: a rule, a look by a person, or a fix of a wrong value */
export type Who = 'rule' | 'look' | 'fix';

/** where a value was agreed: on the labels page, in one of the numbered calls of the evaluation, in one of the label
 * calls of 2026-12-14 (W2 to W19: docs/restructure/2026-12-12-rm58/page5/words.py), or in a roadmap item (RM79) */
export type AgreedAt = 'labels page' | `call ${number}` | `W${number}` | `RM${number}`;

/** a stored word that lands on a value today */
export type StoredWord = {
  table: StoredTable;
  column: string;
  /** the word as stored; null = nothing set in the column */
  key: string | null;
  who: Who;
  /** the map's note on how the word lands, where it has one */
  how?: string;
};

/** a word used only in Sean's rulings (stored in no column), and the value it lands on */
export type RuledWord = { word: string; who: Who; how?: string };

export type LabelValue = {
  /** the label in lower case, every run of non-letters and non-digits one underscore */
  key: string;
  /** the word the screen shows */
  label: string;
  /** what it means, in Sean's words ('' where the seed gives none) */
  means: string;
  /** in_use: a stored word lands here (labels.test.ts holds in_use to `stored` being non-empty, so a word a table's check
   * allows is in use from the day it is registered, at no row: Scan reader since RM78, the five of RM96); agreed:
   * settled, stored in no column yet; retired */
  status: 'in_use' | 'agreed' | 'retired';
  agreedAt: AgreedAt;
  /** every stored word that lands on this value today, by table and column */
  stored: StoredWord[];
  /** the words of the rulings that land on this value */
  ruled?: RuledWord[];
  /** a retired value: what replaced it, where the map says */
  successor?: { question: string; key: string };
  /** a retired value: the reason it was retired, as the seed gives it */
  note?: string;
};

export type LabelQuestion = {
  /** the name in snake case */
  id: string;
  name: string;
  /** the one-line question the label answers; ends with "?" */
  asks: string;
  block: string;
  /** how many values a thing may carry, in words */
  many: string;
  said?: string;
  values: LabelValue[];
};

/** a stored word that lands on no label: a column left empty, or AniList's own words kept as given */
export type StoredOutside = {
  table: StoredTable;
  column: string;
  /** the word as stored; null = nothing set. Absent when `joinedBy` is set */
  key?: string | null;
  /** a value of several words joined by this separator (the map's "several joined") */
  joinedBy?: string;
  kind: 'left_empty' | 'kept';
  who: Who;
  how?: string;
};
