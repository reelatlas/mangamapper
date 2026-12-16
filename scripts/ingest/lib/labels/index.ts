// LABELS — the one home for the words that classify an episode, a series and a
// related work (RM58 wave 4b stage 1; the words Sean's, settled 2026-12-13).
// The records are in one file a block; this file only reads them. Every lookup
// is by table AND column, since one stored word lands in different places by its
// column: `recap` in episodes.format is Format: Recap, in episode_annotations.kind
// it is From: Recap of earlier episodes.
//
// Imported today by the census (audit-ui-truth.ts: `columns`, and `wordsOutsideList`
// through ./outside-list) and the labels doc's generator (scripts/restructure/gen-labels.ts);
// the app imports none of it. Pure: no database import (P2).
import { EPISODE_AND_WORK } from './episode-and-work';
import { EPISODE_PARTS } from './episode-parts';
import { NOT_IN_SOURCE } from './not-in-source';
import { ANY_VALUE } from './any-value';
import { CHAPTER_POSITION } from './chapter-position';
import { SERIES } from './series';
import { OUTSIDE } from './outside';
import type { LabelQuestion, LabelValue, StoredTable, Who } from './types';

export type * from './types';
export { OUTSIDE };

/** the frozen baseline the records are held to (./baseline/<date>/): labels.test.ts reads it, gen-labels.ts names it.
 * Moved only on Sean's word, by a kept script (scripts/restructure/labels-baseline-<date>.ts) */
export const LABELS_BASELINE = '2026-12-16-best-estimate'; // a folder's name, never read as a date (RM79)

/** every question, block by block, each block's questions in the order of the baseline */
export const LABEL_QUESTIONS: LabelQuestion[] = [...EPISODE_AND_WORK, ...EPISODE_PARTS, ...NOT_IN_SOURCE, ...ANY_VALUE, ...CHAPTER_POSITION, ...SERIES];

export type Resolved =
  /** the stored word lands on these values (more than one where the map says "X or Y", or splits the word) */
  | { kind: 'lands'; targets: { question: string; value: string }[]; who: Who }
  /** the stored word is retired: its value is kept as a record under the question it left */
  | { kind: 'retired' }
  /** nothing set, and nothing is meant to be */
  | { kind: 'left_empty' }
  /** AniList's own words, kept as AniList gives them */
  | { kind: 'kept' }
  /** no record names this stored word */
  | { kind: 'unknown' };

const WHO_RANK: Record<Who, number> = { rule: 0, look: 1, fix: 2 };
/** the strongest who of a split word's targets: a fix over a look over a rule */
export const strongestWho = (whos: Who[]): Who => whos.reduce<Who>((w, x) => (WHO_RANK[x] > WHO_RANK[w] ? x : w), 'rule');
const NULL_KEY = '\u0000null';
/** a stored value as the records key it: a boolean column's value as its text, 'true' or 'false', the way Postgres
 * writes it (episode_chapters.reshown, RM78) */
export type StoredValue = string | boolean | null | undefined;
const at = (table: string, column: string, value: string | boolean | null) => `${table}.${column}=${value === null ? NULL_KEY : String(value)}`;

type Hit = { q: LabelQuestion; v: LabelValue; who: Who };
const HITS = new Map<string, Hit[]>();
for (const q of LABEL_QUESTIONS) {
  for (const v of q.values) {
    for (const s of v.stored) {
      const k = at(s.table, s.column, s.key);
      HITS.set(k, [...(HITS.get(k) ?? []), { q, v, who: s.who }]);
    }
  }
}
const OUTSIDE_AT = new Map(OUTSIDE.filter((o) => !o.joinedBy).map((o) => [at(o.table, o.column, o.key ?? null), o]));
const JOINED = OUTSIDE.filter((o) => o.joinedBy);

/** what the map of the baseline LABELS_BASELINE names says for a stored word, read by its table and column */
export function resolveStored(table: StoredTable | string, column: string, value: StoredValue): Resolved {
  const v = value ?? null;
  const hits = HITS.get(at(table, column, v));
  if (hits?.length) {
    if (hits.some((h) => h.v.status === 'retired')) return { kind: 'retired' };
    const who = strongestWho(hits.map((h) => h.who));
    return { kind: 'lands', targets: hits.map((h) => ({ question: h.q.id, value: h.v.key })), who };
  }
  const out = OUTSIDE_AT.get(at(table, column, v));
  if (out) return { kind: out.kind };
  if (typeof v === 'string') {
    const joined = JOINED.find((o) => o.table === table && o.column === column && v.includes(o.joinedBy));
    if (joined) return { kind: joined.kind };
  }
  return { kind: 'unknown' };
}

/** a stored word some record names */
export const isKnown = (table: StoredTable | string, column: string, value: StoredValue): boolean => resolveStored(table, column, value).kind !== 'unknown';

const BY_ID = new Map(LABEL_QUESTIONS.map((q) => [q.id, q]));
export const question = (id: string): LabelQuestion | undefined => BY_ID.get(id);
export const valueOf = (questionId: string, key: string): LabelValue | undefined => BY_ID.get(questionId)?.values.find((v) => v.key === key);

/** every table.column the registry covers, sorted */
export function columns(): string[] {
  const all = new Set<string>();
  for (const q of LABEL_QUESTIONS) for (const v of q.values) for (const s of v.stored) all.add(`${s.table}.${s.column}`);
  for (const o of OUTSIDE) all.add(`${o.table}.${o.column}`);
  return [...all].sort();
}
