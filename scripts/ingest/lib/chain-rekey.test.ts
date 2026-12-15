// RM79 (T32): the source status gate is keyed by the id a row is stored under. aggregate keys a row by its title's
// slug; afg-extend, reconcile-structure, stitch and afg-expansion store it under another id and re-key it through
// rekeySeries. Each case gives the map by hand (never the live map), and a row as aggregate builds it.
import { describe, expect, it, vi } from 'vitest';
import type { AniListMedia } from './anilist';
import { rekeySeries } from './chain';
import { mangaStatusFor } from './rulings/source-kinds';

vi.mock('./db', async () => { const m = await import('./fixtures/fake-db'); const fake = new m.FakeDb(); return m.fakeDbModule(() => fake); }); // lib/db needs credentials; nothing here reads it

const MANGA_ID = 37438;
const chainWith = (status: string | null): AniListMedia[] =>
  [{ relations: { edges: [
    { relationType: 'ADAPTATION', node: { id: 9, type: 'ANIME', format: 'TV', status: 'FINISHED', popularity: 1, chapters: null, volumes: null } },
    { relationType: 'ADAPTATION', node: { id: MANGA_ID, type: 'MANGA', format: 'MANGA', status, popularity: 5, chapters: null, volumes: null } },
  ] } } as unknown as AniListMedia];

/** the row as aggregate writes it, keyed by the title's slug, under the map given */
const built = (slug: string, status: string | null, map: Record<string, string>, attached = true) => ({
  id: slug,
  title: 'kept as built',
  manga_anilist_id: attached ? MANGA_ID : null,
  manga_status: mangaStatusFor(slug, attached ? { status } : null, map),
});

// each caller's keying: the stored id beside the slug aggregate keyed the row by
const PATHS: [string, string, string][] = [
  ['afg-extend: the existing id (s.id)', 'outlaw-star-tv', 'outlaw-star'],
  ['reconcile-structure: the existing id (s.id)', 'seihou-bukyou-outlaw-star', 'outlaw-star'],
  ['stitch: the old row id (old.id)', 'outlaw-star-1998', 'outlaw-star'],
  ["stitch: the override title's slug", 'seihou-bukyou-outlaw-star', 'outlaw-star'],
  ['afg-expansion: the slug with a year', 'outlaw', 'outlaw-1998'],
  ['afg-expansion: the slug with an AniList id', 'outlaw', 'outlaw-400'],
];

describe('rekeySeries: the status gate keyed by the stored id (RM79)', () => {
  it.each(PATHS)('%s: a ruling on the stored id is found', (_path, slug, stored) => {
    const map = { [stored]: 'discontinued' };
    const row = rekeySeries(built(slug, 'RELEASING', map), stored, chainWith('RELEASING'), map);
    expect(row.id).toBe(stored);
    expect(row.manga_status).toBe('discontinued');
    expect(row.title).toBe('kept as built');
  });

  it('a new series whose title slugs to a ruled id, stored under a suffixed id, does not get the ruling', () => {
    const map = { 'outlaw-star': 'discontinued' };
    expect(built('outlaw-star', 'RELEASING', map).manga_status).toBe('discontinued'); // what aggregate wrote under the slug
    for (const stored of ['outlaw-star-1998', 'outlaw-star-400']) {
      expect(rekeySeries(built('outlaw-star', 'RELEASING', map), stored, chainWith('RELEASING'), map).manga_status).toBe('publishing');
    }
  });

  it("with the map empty, writes AniList's word through the map, for every status and no manga (CANCELLED → discontinued, my yes of 2026-12-15)", () => {
    const TODAY: [string | null, string][] = [
      ['RELEASING', 'publishing'], ['FINISHED', 'finished'], ['HIATUS', 'hiatus'], ['NOT_YET_RELEASED', 'publishing'],
      ['CANCELLED', 'discontinued'], ['SOMETHING_NEW', 'publishing'], [null, 'publishing'],
    ];
    for (const [status, word] of TODAY) {
      for (const [, slug, stored] of PATHS) {
        const row = rekeySeries(built(slug, status, {}), stored, chainWith(status), {});
        expect(row.manga_status, `${status} ${stored}`).toBe(word);
      }
    }
    expect(rekeySeries(built('x', 'RELEASING', {}, false), 'x-1', chainWith('RELEASING'), {}).manga_status).toBe('none');
  });

  it('fails closed on a ruled value outside the vocabulary', () => {
    expect(() => rekeySeries(built('a', 'FINISHED', {}), 'b', chainWith('FINISHED'), { b: 'cancelled' })).toThrow(/outside the source status vocabulary/);
  });

  it('refuses a stored manga id the head\'s edges do not hold (G61), never writing a default', () => {
    const row = { ...built('a', 'FINISHED', {}), manga_anilist_id: 1234 };
    expect(() => rekeySeries(row, 'a', chainWith('FINISHED'), {})).toThrow(/cannot be told: refused \(G61\)/);
  });

  it("reads CANCELLED as 'discontinued' for the stored id (my yes of 2026-12-15)", () => {
    expect(rekeySeries(built('made-up', 'CANCELLED', {}), 'made-up-cancelled', chainWith('CANCELLED'), {}).manga_status).toBe('discontinued');
  });
});
