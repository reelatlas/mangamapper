// RM81 wave 1 (Sean, 2026-12-20, docs/FINDINGS.md ▸ Eleventh pass; the curation: research/rm81/CURATION.md ▸ Tokyo
// Ghoul): the curated maps of the package (P10), read by apply-tokyo-ghoul.ts. The verdict: out/tokyo-ghoul.json; the
// verifier's report: verify/tokyo-ghoul.md.
// - Ask 2 (eps 13-24, A43): the divergence's chapters `parallels ch 67-143 timeframe` -> `67-143`, its words the
//   verdict's reason_after with the verifier's notes (the reading guidance kept, AFG's own words), through the
//   corrections path (the rows are origin research: the report's note 4).
// - Ask 4 (I20): lib/rulings/ruled-splits.ts names our series `tokyo-ghoul-re`, not AFL's slug; the reason drops
//   "continuously" and the finding's false "every other ruling" sentence was never carried. Edited in place, same commit.
// - Ep 20 (the verdict's repair, G53): air date 2015-02-27, a new entry in lib/rulings/air-dates.ts (same commit); the
//   row is minted by afl and refreshed hourly, so only the map lands it (filterEpisodeRows, then assert-overrides).
// - Ask 3 (I24): kept; lib/rulings/override-chains.ts's reason names the walkChain defect (lib/chain.ts) as why the
//   override is still needed (edited in place, same commit; override-chains.ts's tokyo-ghoul-re-0 entry keeps AFL's
//   slug, which stitch.ts looks chains up by).
// HELD, not in these maps: nothing CURATION.md holds for this series. Records only (the batch's close): asks 1 and 5,
// kept. Not ruled, so not here: the verdict's flags (ep 24's mu anchor, the chapter total 143 or 144, √A's per-episode
// chapter lists as an A3 target, the adoption question).
// WHERE THE WRITERS REFUSE what the curation asks: planAnnotationCorrections appends its words after ' | ', never over
// the stored note, so the words "√A is anime-original from the first minute" stay ahead of the clause that corrects them.
import type { AnnotationCorrection } from '../../lib/annotation-research-write';

export const S = 'tokyo-ghoul';
export const VERDICT = 'scripts/ingest/research/rm81/out/tokyo-ghoul.json';
export const REPORT = 'scripts/ingest/research/rm81/verify/tokyo-ghoul.md';
const CALL = 'RM81 wave 1, my call of 2026-12-20';

/** ask 2: the reason as it reads today (the verdict's reason_after) and the reading guidance the stored reason carried,
 * in AFG's own words (the report's note 3) */
export const REASON_AFTER = "√A adapts manga chs 67-143 selectively and out of order on an anime-original route: ep 13 adapts the end of the 11th-ward raid and departs at its close, Kaneki joining Aogiri where the manga (ch 79) has him form his own group; each episode's chapter list is on tokyoghoul.fandom, MangaUpdates starts Root A at 'Vol 7, Chap 67', en-WP: 'mixes in the manga's content with an anime original story composition'.";
export const READING_GUIDANCE = 'necessary to read chapters 136 to 143';
const ASK2_WORDS = `${CALL}: ${REASON_AFTER} Reading guidance kept: animefillerguide.com reads it '${READING_GUIDANCE} … (but if you want to know the original story, read chapters 67 to 143)'`;

export const ANNOTATIONS: AnnotationCorrection[] = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].map((episode) => ({
  series_id: S, episode, kind: 'divergence' as const, untrue: '√A is anime-original from the first minute (Kaneki joins Aogiri — opposite of the manga)', chapters: '67-143', words: ASK2_WORDS, why: `${CALL}, ask 2: the chapters as the plain range √A's material spans`, restsOn: [],
}));

/** the live maps this commit edits, read back by the dry run */
export const SPLIT = { from: 'tokyo-ghoul-re-0', to: 'tokyo-ghoul-re', splitAt: 25 };
export const AIR_DATE = { episode: 20, stored: '2015-02-24', ruled: '2015-02-27' };
/** the words override-chains.ts's reason must carry */
export const CHAIN_REASON_NAMES = 'lib/chain.ts#walkChain';
