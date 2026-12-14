// RM58 wave 4b stage 1 (the seam between the registry and the census): the stored words of a column that no label
// record names. Pure (P2): the census reads the rows and prints; this decides. A word the registry does not have is
// never guessed onto a label: it is listed, and a ruling adds its record or the rows are repaired (my words,
// 2026-12-13: "so that like our database can flag it").
import { resolveStored } from './index';

export type OutsideWord = { value: string | null; rows: number };

/** each distinct stored word of table.column that resolves to no record, with the rows that carry it, most rows first */
export function wordsOutsideList(table: string, column: string, values: (string | null | undefined)[]): OutsideWord[] {
  const counts = new Map<string | null, number>();
  for (const raw of values) {
    const value = raw ?? null;
    if (resolveStored(table, column, value).kind !== 'unknown') continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts].map(([value, rows]) => ({ value, rows })).sort((a, b) => b.rows - a.rows || String(a.value).localeCompare(String(b.value)));
}
