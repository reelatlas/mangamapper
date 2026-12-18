// Batch 26 wave 5 (RM89): my rulings of 2026-12-16 on ten lists, each read twice (verify/w5-*.md) and revised ("in
// general, I agree with your recommendations … whatever things we need to verify or run other dry runs on, let's make
// sure we do that", call 51 in docs/FINDINGS.md): ruled as proposed, to a dry run; applied 2026-12-16 on my yes to that dry
// run (docs/changelog.md §12.173). The curated map (P10), in rulings-w2.ts's shape: every ruled change is one entry, with the verdict file it
// comes from and its reason. The values are never typed here: apply-w5.ts reads `old` from the verdict and `new` from the
// list's sentence_after (or the repair's new), and readings-w1.ts --map w5 reads the ten lists' readings from the same
// files. Four lists carry a repair of their own START, ruled with the list.
// NOT ruled: kingdom 16 (could_not_settle); every other list in these files and every other file of wave 5; every
// flags_for_sean line; every stored note the new sentences contradict.
import type { Ruling } from './rulings-w1';

const RG = 'a-certain-scientific-railgun.json', BS = 'beastars.json', FT = 'fairy-tail.json', GZ = 'gantz.json';
const IP = 'hajime-no-ippo-the-fighting.json', KD = 'kingdom.json', NS = 'naruto-shippuden.json', VK = 'vampire-knight.json', TLR = 'to-love-ru.json';
const mine = 'my ruling of 2026-12-16 (call 51)';

export const W5_RULINGS: Ruling[] = [
  // ---- the ten lists: the sentence replaced by sentence_after; the position's rows then come from the reading
  { series: 'a-certain-scientific-railgun', episode: 40, field: 'chapters_adapted', file: RG, list: 40, kind: 'sentence', confidence: 'medium', why: `the stored 18-39 is not ep 40's sentence: the Toaru wiki's adaptation field names 38, 39 and the ch-39 special (The Iron Bridge is a Sign of Love), and ch 38's opening beats are not placed; second read verify/w5-railgun-beastars.md; medium; ${mine}` },
  { series: 'beastars', episode: 40, field: 'chapters_adapted', file: BS, list: 40, kind: 'sentence', confidence: 'medium', why: `ch 149 is adapted here, not skipped: its morning-after panic, Haru's return and the marriage promise are in ep 40; the chapter's other beats are not established, and 143 and 144 stand as stored; second read verify/w5-railgun-beastars.md; medium; ${mine}` },
  { series: 'fairy-tail', episode: 155, field: 'chapters_adapted', file: FT, list: 155, kind: 'sentence', confidence: 'medium', why: `the stored 165 stands where 265 belongs: the wiki's field reads 'Chapter 265 Chapter 266 (to page 10)', and ch 265's title is ep 155's; second read verify/w5-fairy-tail-gantz.md; medium; ${mine}` },
  { series: 'gantz', episode: 6, field: 'chapters_adapted', file: GZ, list: 6, kind: 'sentence', confidence: 'medium', why: `ep 6 holds ch 25 from the handbook's return, the night of ch 26 and one scene of ch 29; ch 27's story is ep 7's, and the Kato and Ryota scenes are placed in no chapter; second read verify/w5-fairy-tail-gantz.md; medium; ${mine}` },
  { series: 'hajime-no-ippo-the-fighting', episode: 102, field: 'chapters_adapted', file: IP, list: 102, kind: 'sentence', confidence: 'medium', why: `the wiki's episode page gives ep 102 a page range in each of 416 to 420, and 418 and 419 are shared with ep 103; the sentence keeps the pages both of its fields give; second read verify/w5-ippo-kingdom.md; medium; ${mine}` },
  { series: 'kingdom', episode: 44, field: 'chapters_adapted', file: KD, list: 44, kind: 'sentence', confidence: 'medium', why: `ep 44 carries one scene of ch 74 (Ei Sei spending time with Kou), its size given by no page; 184-185 stand as stored, neither shown whole; second read verify/w5-ippo-kingdom.md; medium; ${mine}` },
  { series: 'naruto-shippuden', episode: 206, field: 'chapters_adapted', file: NS, list: 206, kind: 'sentence', confidence: 'medium', why: `ep 206 adapts all three: ch 468's closing scene (B's enka lesson cut short by Kisame), ch 469 but its Ao/Fu strand (ep 207's), and ch 470; second read verify/w5-naruto-shippuden.md; medium; ${mine}` },
  { series: 'naruto-shippuden', episode: 455, field: 'chapters_adapted', file: NS, list: 455, kind: 'sentence', confidence: 'medium', why: `the novel half is Itachi Shinden volume 2 by an event match, not a field; ch 678 is a frame scene only, its own beats in the episodes that open and close the arc; second read verify/w5-naruto-shippuden.md; medium; ${mine}` },
  { series: 'vampire-knight', episode: 25, field: 'chapters_adapted', file: VK, list: 25, kind: 'sentence', confidence: 'medium', why: `each of 41, 42 and 43 is here only in part, and the Senate scene is ch 43's own opening intercut with the battle, not a graft; second read verify/w5-vampire-knight.md; medium; ${mine}` },
  { series: 'to-love-ru', episode: 44, field: 'chapters_adapted', file: TLR, list: 44, kind: 'sentence', confidence: 'medium', why: `the wiki says of ch 119 and ch 122 alike that ep 44 adapts only their conversation scene at school, merged, and of 159 to 162 that each is adapted in the episode; second read verify/w5-archive-pass-1.md; medium; ${mine}` },
  // ---- the repairs the lists force on their own START (P8: a repair on a derivation-tier row moves it to manual)
  { series: 'a-certain-scientific-railgun', episode: 40, field: 'start_chapter', file: RG, list: 40, kind: 'repair', confidence: 'medium', why: `forced by ep 40's ask: its first chapter is 38, the first the wiki's adaptation field lists, flush against ep 39's END 37; second read verify/w5-railgun-beastars.md; medium; ${mine}` },
  { series: 'fairy-tail', episode: 155, field: 'start_chapter', file: FT, list: 155, kind: 'repair', confidence: 'medium', why: `forced by ep 155's ask: the episode opens on ch 265 before it reaches ch 266, so START 266 is not its first chapter (A13); second read verify/w5-fairy-tail-gantz.md; medium; ${mine}` },
  { series: 'gantz', episode: 6, field: 'start_chapter', file: GZ, list: 6, kind: 'repair', confidence: 'medium', why: `forced by ep 6's ask: the stored START 26 rested on '25 (tail)', a scrap word; ep 6's share of ch 25 is unsized, so under A10 the leading partial counts; second read verify/w5-fairy-tail-gantz.md; medium; ${mine}` },
  { series: 'naruto-shippuden', episode: 206, field: 'start_chapter', file: NS, list: 206, kind: 'repair', confidence: 'medium', why: `forced by ep 206's ask (the sentence 468-470 against START 470): ch 468's closing scene is in ep 206, and A10 counts a leading partial of unknown size; second read verify/w5-naruto-shippuden.md; medium; ${mine}` },
];

/** the ten lists whose rows come from the verdict's reading */
export const W5_RULED_LISTS = W5_RULINGS.filter((r) => r.kind === 'sentence');
