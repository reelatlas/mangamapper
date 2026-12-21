// Stored words that land on no label (RM58 wave 4b stage 1): a column left empty
// ("Left empty" in the map of 2026-12-13) and AniList's own relation words, kept as
// AniList gives them. `key: null` is a null in the column; `joinedBy` is a value made
// of several words joined by that separator (the map's "several joined").
import type { StoredOutside } from './types';

export const OUTSIDE: StoredOutside[] = [
  { table: 'episode_annotations', column: 'basis', key: null, kind: 'left_empty', who: 'rule', how: 'The note is not an acceptance' },
  { table: 'chapter_anchors', column: 'continue_kind', key: null, kind: 'left_empty', who: 'rule', how: 'Nothing stored: continue at the next chapter' },
  { table: 'watch_order_entries', column: 'relation', key: 'SIDE_STORY', kind: 'kept', who: 'rule', how: 'Kept as AniList gives it' },
  { table: 'watch_order_entries', column: 'relation', key: 'SEQUEL', kind: 'kept', who: 'rule', how: 'Kept as AniList gives it' },
  { table: 'watch_order_entries', column: 'relation', key: 'OTHER', kind: 'kept', who: 'rule', how: 'Kept as AniList gives it' },
  { table: 'watch_order_entries', column: 'relation', key: 'ALTERNATIVE', kind: 'kept', who: 'rule', how: 'Kept as AniList gives it' },
  { table: 'watch_order_entries', column: 'relation', key: 'SUMMARY', kind: 'kept', who: 'rule', how: 'Kept as AniList gives it' },
  { table: 'watch_order_entries', column: 'relation', key: 'SPIN_OFF', kind: 'kept', who: 'rule', how: 'Kept as AniList gives it' },
  { table: 'watch_order_entries', column: 'relation', key: 'PREQUEL', kind: 'kept', who: 'rule', how: 'Kept as AniList gives it' },
  { table: 'watch_order_entries', column: 'relation', key: 'CHARACTER', kind: 'kept', who: 'rule', how: 'Kept as AniList gives it' },
  { table: 'watch_order_entries', column: 'relation', key: 'PARENT', kind: 'kept', who: 'rule', how: 'Kept as AniList gives it' },
  { table: 'watch_order_entries', column: 'relation', key: null, kind: 'left_empty', who: 'rule' },
  { table: 'watch_order_entries', column: 'relation', joinedBy: '/', kind: 'kept', who: 'rule', how: 'Split on the slash into a list' },
  { table: 'chapter_anchors', column: 'continue_source', key: null, kind: 'left_empty', who: 'rule' },
  // RM78: a boolean column's false says nothing, left empty as a null is; its true lands on Treated: Re-shown
  { table: 'episode_chapters', column: 'reshown', key: 'false', kind: 'left_empty', who: 'rule' },
  { table: 'episode_chapters', column: 'source_kind', key: null, kind: 'left_empty', who: 'rule', how: 'Where the row was read is not stored yet' },
  { table: 'episode_chapters', column: 'story_weight', key: null, kind: 'left_empty', who: 'rule', how: 'Not said' },
  // RM78 step 4 (2026-12-20): placement empty is an honest gap, nobody has read it yet; never read as in order
  { table: 'episode_chapters', column: 'placement', key: null, kind: 'left_empty', who: 'rule', how: 'Not read yet' },
];
