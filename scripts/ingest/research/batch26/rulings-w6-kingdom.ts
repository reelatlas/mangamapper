// Batch 26 wave 6 (RM89): kingdom 16, settled at medium once two Japanese recap blogs said what the episode shows
// (out/jp-recaps-kingdom-16-relife-14.md), the chapter side a page map read on a scan; read a second time
// (verify/w6-scan-8.md) and revised. Built to a DRY RUN on 2026-12-17 and put to me with one fork (docs/FINDINGS.md,
// Tenth pass, call 66): END 48 (A8: the last mainline chapter in running order; the map holds this, the recommended
// side) or END 100 as stored (A8's clause on a first-time out-of-order adaptation). The values are never typed here.
// NOT in this map: the stored `rearranged` note's rewording (a follow-up after the apply); chapter 99 and the parts
// of 98, 100 and 48 that no episode source places (my run sheet, the episode on Crunchyroll).
import type { Ruling } from './rulings-w1';

const KD = 'kingdom.json';
export const W6_KINGDOM_RULINGS: Ruling[] = [
  { series: 'kingdom', episode: 16, field: 'chapters_adapted', file: KD, list: 16, kind: 'sentence', confidence: 'medium', why: `the stored "48, 96-100" named five whole chapters the episode only takes scenes of: two independent Japanese recaps give its order (Shin's life after the rebellion, Ryo Fui's arrival and entrance, his open admission, Sei's outburst and the talk on the wall, then the Wei call-up that closes chapter 48); chapter 99 and the rest of 98 and 100 are placed by no episode source read. Read twice (verify/w6-scan-8.md)` },
  { series: 'kingdom', episode: 16, field: 'end_chapter', file: KD, list: 16, kind: 'repair', confidence: 'medium', why: `an A8 reading, my fork: the episode closes on chapter 48's call-up and episode 17 opens on 49; the scenes of 96 to 100 are pulled forward from much later. The other side, END 100 as stored, is A8's clause on a first-time out-of-order adaptation` },
];
export const W6_KINGDOM_RULED_LISTS = W6_KINGDOM_RULINGS.filter((r) => r.kind === 'sentence');
