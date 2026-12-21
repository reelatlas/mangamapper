// @vitest-environment node
// G3: what makes two flags one finding (lib/flag-identity.ts), the derivation the condition-keyed writer and the heal's
// cleanup both read. The cases are the open flags and the copies as stored on 2026-12-21, when every real heal filed
// eleven flags and dismissed the same eleven (ids 1483 to 1493): no clock and no database, every case is data.
import { describe, expect, it } from 'vitest';
import { AFG_CHAPTER_SPACE_NOTE, AFG_MISALIGNED_NOTE, conditionOf, duplicateFlagIds, flagIdentity } from './flag-identity';

const flag = (id: number, series_key: string, source: string, kind: string, detail: Record<string, unknown> | null) => ({ id, series_key, source, kind, detail });

describe('conditionOf', () => {
  it('reads the condition key first, whatever the note says', () => {
    expect(conditionOf({ condition: 'continua_gap', note: AFG_MISALIGNED_NOTE })).toBe('continua_gap');
  });
  it('reads a flag filed before the key by its note, each as stored', () => {
    const stored: [string, string][] = [
      [AFG_MISALIGNED_NOTE, 'afg_numbering_misaligned'],
      [AFG_CHAPTER_SPACE_NOTE, 'afg_chapter_space'],
      ['continua table heading names a DIFFERENT series (AFG template bug class) — data withheld, verify by hand', 'continua_heading'], // 750, a-couple-of-cuckoos
      ["continua table heading names a DIFFERENT series (AFG template bug class — Cuckoos carried Dandadan's table) — data withheld, verify by hand", 'continua_heading'], // today's words
      ['continua frontier and continue-from are wildly apart — parse suspect, withheld', 'continua_gap'], // 1128, witch-watch
      ["continua frontier exceeds this entry's chapter space — partial structure or edition mismatch; withheld", 'continua_space'], // 1037
      ['AFG continua frontier lands on a filler episode — A1 forbids the anchor; withheld for research to place the honest terminal on the last canon/mixed episode (D4 episode-type refusal)', 'continua_episode_type'], // 1161
      ['AFG continua frontier lands on an anime_canon episode — A1 forbids the anchor; withheld', 'continua_episode_type'],
      ['continua frontier disagrees with the manual anchor at ep 25 — cross-check finding, manual kept', 'continua_disagrees_curated'], // 1106, solo-leveling
      ['AFG continua volume boundary disagrees with the staged (Wikipedia) boundary — verify which edition', 'continua_boundary'], // 1141, kakegurui
      ['anchors passed the last known volume boundary — published volumes likely grew; re-run volumes-backfill for this manga', 'volumes_stale'], // 834
    ];
    for (const [note, condition] of stored) expect(conditionOf({ note }), note).toBe(condition);
  });
  it('gives none to a note it does not know, to a flag with no note, and to no detail', () => {
    // 767, the-promised-neverland: a condition no writer files today
    expect(conditionOf({ note: 'continua frontier disagrees with the mu anchor at ep 23 by 7 ch — continua (curated) applied, verify' })).toBeNull();
    expect(conditionOf({ note: 'MU chapter numbering diverges >20% from AniList count — likely different editions' })).toBeNull();
    expect(conditionOf({ empty: true })).toBeNull();
    expect(conditionOf(null)).toBeNull();
    expect(conditionOf({ condition: '' })).toBeNull();
  });
});

describe('flagIdentity and duplicateFlagIds', () => {
  it('the fault of 2026-12-21: a finding with a condition is not a copy of an older open flag of another condition on its key and kind', () => {
    // hells-paradise: MangaUpdates' open flag 686 of 2026-08-23, and the continua's finding the heal filed 28 times
    const open = [
      flag(686, 'hells-paradise', 'mangaupdates', 'count_mismatch', { note: 'MU chapter numbering diverges >20% from AniList count — likely different editions; which is canonical?' }),
      flag(1484, 'hells-paradise', 'afg', 'count_mismatch', { condition: 'continua_disagrees_curated', manual: 89, episode: 25, afgContinua: 94, note: 'continua frontier disagrees with the manual anchor at ep 25 — cross-check finding, manual kept' }),
    ];
    expect(duplicateFlagIds(open)).toEqual([]);
    // shy: the resolver's open flag 1084 has no note at all
    expect(duplicateFlagIds([
      flag(1084, 'shy', 'resolve', 'parse_integrity', { empty: true }),
      flag(1488, 'shy', 'afg', 'parse_integrity', { condition: 'continua_heading', note: "continua table heading names a DIFFERENT series (AFG template bug class — Cuckoos carried Dandadan's table) — data withheld, verify by hand" }),
    ])).toEqual([]);
  });
  it('a copy of one condition is a copy whether the older flag carries the key or only the note; the oldest is kept', () => {
    const open = [
      flag(1493, 'witch-watch', 'afg', 'parse_integrity', { condition: 'continua_gap', endChapter: 53, continueChapter: 99 }),
      flag(1128, 'witch-watch', 'afg', 'parse_integrity', { note: 'continua frontier and continue-from are wildly apart — parse suspect, withheld' }),
      flag(1500, 'witch-watch', 'afg', 'parse_integrity', { condition: 'continua_gap' }),
    ];
    expect(duplicateFlagIds(open)).toEqual([1493, 1500]);
  });
  it('one condition from two sources is two findings', () => {
    expect(flagIdentity(flag(1, 'manga:77', 'wikipedia', 'count_mismatch', { condition: 'volumes_stale' })))
      .not.toBe(flagIdentity(flag(2, 'manga:77', 'afg', 'count_mismatch', { condition: 'volumes_stale' })));
  });
  it('two flags of no condition on one series key and kind are one finding, as fileFlagOnce files them', () => {
    expect(duplicateFlagIds([
      flag(10, 'berserk', 'resolve', 'count_mismatch', { reason: 'a' }),
      flag(11, 'berserk', 'mangaupdates', 'count_mismatch', { reason: 'b' }),
      flag(12, 'berserk', 'resolve', 'parse_integrity', { empty: true }),
    ])).toEqual([11]);
  });
  it('an event is never a copy: two removals on one slug both stand', () => {
    const open = [
      flag(20, 'naruto-shippuden', 'afg', 'large_diff', { condition: 'anchors_removed', episodes: [7] }),
      flag(21, 'naruto-shippuden', 'afg', 'large_diff', { condition: 'anchors_removed', episodes: [8] }),
      flag(22, 'naruto-shippuden', 'afg', 'large_diff', { condition: 'anchors_replaced', episodes: [8] }),
      flag(23, 'naruto-shippuden', 'afg', 'large_diff', { condition: 'anchors_replaced', episodes: [8] }),
    ];
    expect(open.map(flagIdentity)).toEqual([null, null, null, null]);
    expect(duplicateFlagIds(open)).toEqual([]);
  });
});
