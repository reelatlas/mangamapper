// walkChain over an in-memory relation graph (I21; RM81 wave 1, the Tokyo Ghoul verifier, 2026-12-19). A chain is the
// same whether the walk enters it at its first work or partway through: entered at √A (20850), Tokyo Ghoul's chain was
// 20605 alone, since the walk forward skipped every id the walk back had passed. Each graph is given by hand, staged in
// a fake ingest_anilist_media; nothing reaches AniList (mediaByIds answers nothing) and no case reads the clock. This
// file has its own module, so chain.ts's media cache holds only these graphs.
import { describe, expect, it, vi } from 'vitest';
import type { AniListMedia } from './anilist';

type Edge = { rel: 'PREQUEL' | 'SEQUEL' | 'SIDE_STORY'; id: number; format: string };
type Node = { id: number; format: string; episodes: number; edges: Edge[] };

const media = (n: Node): AniListMedia => ({
  id: n.id,
  format: n.format,
  episodes: n.episodes,
  nextAiringEpisode: null,
  relations: {
    edges: n.edges.map((e) => ({
      relationType: e.rel,
      node: { id: e.id, type: 'ANIME', format: e.format, status: 'FINISHED', popularity: 1, chapters: null, volumes: null, title: { romaji: null, native: null } },
    })),
  },
}) as unknown as AniListMedia;

const GRAPH: Node[] = [
  // Tokyo Ghoul as AniList holds it (the verdict's quotes, scripts/ingest/research/rm81/out/tokyo-ghoul.json): S1 with
  // two OVA prequels, √A, then :re, which another series owns (I16, I21)
  { id: 20605, format: 'TV', episodes: 12, edges: [{ rel: 'SEQUEL', id: 20850, format: 'TV' }, { rel: 'PREQUEL', id: 21326, format: 'OVA' }, { rel: 'PREQUEL', id: 21132, format: 'OVA' }] },
  { id: 20850, format: 'TV', episodes: 12, edges: [{ rel: 'PREQUEL', id: 20605, format: 'TV' }, { rel: 'SEQUEL', id: 100240, format: 'TV' }] },
  { id: 100240, format: 'TV', episodes: 12, edges: [{ rel: 'PREQUEL', id: 20850, format: 'TV' }, { rel: 'SEQUEL', id: 102351, format: 'TV' }] },
  { id: 102351, format: 'TV', episodes: 12, edges: [{ rel: 'PREQUEL', id: 100240, format: 'TV' }] },
  // a three-season chain with nothing owned, entered at its middle and at its last season
  { id: 9001, format: 'TV', episodes: 12, edges: [{ rel: 'SEQUEL', id: 9002, format: 'TV' }] },
  { id: 9002, format: 'TV', episodes: 13, edges: [{ rel: 'PREQUEL', id: 9001, format: 'TV' }, { rel: 'SEQUEL', id: 9003, format: 'TV' }] },
  { id: 9003, format: 'TV', episodes: 11, edges: [{ rel: 'PREQUEL', id: 9002, format: 'TV' }] },
  // the One Piece class: a one-episode ONA that AniList marks the long series' prequel (chain.ts's comment)
  { id: 9101, format: 'ONA', episodes: 1, edges: [{ rel: 'SEQUEL', id: 9102, format: 'TV' }] },
  { id: 9102, format: 'TV', episodes: 1150, edges: [{ rel: 'PREQUEL', id: 9101, format: 'ONA' }] },
  // the fix round's cases (RM81 wave 1, the blind read, 2026-12-20): (a) a 1-episode side-story prequel, then a
  // 24-episode main series
  { id: 9201, format: 'ONA', episodes: 1, edges: [{ rel: 'SEQUEL', id: 9202, format: 'TV' }] },
  { id: 9202, format: 'TV', episodes: 24, edges: [{ rel: 'PREQUEL', id: 9201, format: 'ONA' }] },
  // (b) a 2-episode side story, then the same 24
  { id: 9301, format: 'ONA', episodes: 2, edges: [{ rel: 'SEQUEL', id: 9302, format: 'TV' }] },
  { id: 9302, format: 'TV', episodes: 24, edges: [{ rel: 'PREQUEL', id: 9301, format: 'ONA' }] },
  // (c) the Berserk Memorial shape: a 13-episode prequel, then the 2016 and 2017 seasons of 12
  { id: 9401, format: 'TV', episodes: 13, edges: [{ rel: 'SEQUEL', id: 9402, format: 'TV' }] },
  { id: 9402, format: 'TV', episodes: 12, edges: [{ rel: 'PREQUEL', id: 9401, format: 'TV' }, { rel: 'SEQUEL', id: 9403, format: 'TV' }] },
  { id: 9403, format: 'TV', episodes: 12, edges: [{ rel: 'PREQUEL', id: 9402, format: 'TV' }] },
  // (e) a work another series owns between the head and the entry
  { id: 9501, format: 'TV', episodes: 12, edges: [{ rel: 'SEQUEL', id: 9502, format: 'TV' }] },
  { id: 9502, format: 'TV', episodes: 12, edges: [{ rel: 'PREQUEL', id: 9501, format: 'TV' }, { rel: 'SEQUEL', id: 9503, format: 'TV' }] },
  { id: 9503, format: 'TV', episodes: 12, edges: [{ rel: 'PREQUEL', id: 9502, format: 'TV' }] },
];

vi.mock('./db', async () => {
  const m = await import('./fixtures/fake-db');
  const fake = new m.FakeDb({ ingest_anilist_media: GRAPH.map((n) => ({ anilist_id: n.id, raw: media(n) })) });
  return m.fakeDbModule(() => fake);
});
vi.mock('./anilist', async (actual) => ({ ...(await actual<typeof import('./anilist')>()), mediaByIds: async () => [] }));

const { walkChain } = await import('./chain');
const ids = async (start: number, target: number, owned: number[] = []) => {
  const { chain, ambiguity } = await walkChain(start, target, new Set(owned));
  return { ids: chain.map((m) => m.id), ambiguity };
};

describe('walkChain: the same chain from any entry (I21; RM81 wave 1, 2026-12-19)', () => {
  it("Tokyo Ghoul entered at √A (20850, the stored source_map start): 20605 → 20850, :re's owned entry never crossed", async () => {
    expect(await ids(20850, 24, [100240, 102351])).toEqual({ ids: [20605, 20850], ambiguity: null });
  });

  it('Tokyo Ghoul entered at its first work (20605): 20605 → 20850, as before', async () => {
    expect(await ids(20605, 24, [100240, 102351])).toEqual({ ids: [20605, 20850], ambiguity: null });
  });

  it(":re entered at its first work: the back walk stops at another series' √A (the ownership guard)", async () => {
    expect(await ids(100240, 24, [20605, 20850])).toEqual({ ids: [100240, 102351], ambiguity: null });
  });

  it('a three-season chain gives the same three works entered at its first, middle or last season', async () => {
    for (const start of [9001, 9002, 9003]) {
      expect(await ids(start, 36)).toEqual({ ids: [9001, 9002, 9003], ambiguity: null });
    }
  });

  it('the forward walk still stops once the target numbering is covered, entered partway', async () => {
    expect(await ids(9002, 25, [9003])).toEqual({ ids: [9001, 9002], ambiguity: null });
  });

  it("what the fallback costs (I23): the matched entry's own walk that fits wins over a first part that fits exactly", async () => {
    expect(await ids(9002, 25)).toEqual({ ids: [9002, 9003], ambiguity: null });
  });

  it("a side-story prequel one episode long never heads the chain: the matched entry's own walk fits closer", async () => {
    expect(await ids(9102, 1150)).toEqual({ ids: [9102], ambiguity: null });
  });

  it('(a) a 1-episode side story never heads a 24-episode series entered at the series, at target 25, 26 or 30', async () => {
    for (const target of [25, 26, 30]) {
      expect(await ids(9202, target)).toEqual({ ids: [9202], ambiguity: null });
    }
  });

  it('(b) a 2-episode side story at target 25, a tie on distance, goes to the entry, not the walked chain', async () => {
    expect(await ids(9302, 25)).toEqual({ ids: [9302], ambiguity: null });
  });

  it('(c) the Berserk Memorial shape entered at the 2016 season keeps the 2017 season at target 25 and 24', async () => {
    for (const target of [25, 24]) {
      expect(await ids(9402, target)).toEqual({ ids: [9402, 9403], ambiguity: null });
    }
  });

  it('(d) at an unnumbered target (Infinity, lib/seed.ts) a side story never heads the chain, and a first season still does', async () => {
    expect(await ids(9202, Number.POSITIVE_INFINITY)).toEqual({ ids: [9202], ambiguity: null });
    expect(await ids(9102, Number.POSITIVE_INFINITY)).toEqual({ ids: [9102], ambiguity: null });
    expect(await ids(20850, Number.POSITIVE_INFINITY, [100240, 102351])).toEqual({ ids: [20605, 20850], ambiguity: null });
  });

  it('(e) a work another series owns between the head and the entry stops the walk back at the entry', async () => {
    for (const target of [12, 36]) {
      expect(await ids(9503, target, [9502])).toEqual({ ids: [9503], ambiguity: null });
    }
  });

  it('an unstaged start is an ambiguity, never a chain', async () => {
    expect(await ids(424242, 12)).toEqual({ ids: [], ambiguity: 'start 424242 unavailable' });
  });
});
