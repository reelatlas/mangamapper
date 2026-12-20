// RM99, call 95 (Sean, 2026-12-19, docs/FINDINGS.md ▸ Eleventh pass): My Dress-Up Darling episode 24 MIXED, episode 13
// CANON, the rest as the session recommended. The research: docs/restructure/2026-12-19-rm99/verdicts/
// my-dress-up-darling.json (F1 to F4: the chapter sets on two lineages, the page splits on the fan wiki alone) and
// my-dress-up-darling-ending.json (E1 to E5: chapter 86 read page by page on a fan scan, the caption track calibrated
// on my viewing of episode 24); the second read verify/my-dress-up-darling.md, whose findings 1, 4 and 5 shape this map:
// - finding 1: episode 24's sentence writes 82-85 whole, the wiki's page trims in the rows as `shortened` (read whole by
//   the walk), so only 86 reads as a part;
// - finding 4: the annotations' page numbers for chapter 86 are now page-read (the ending verdict, E1, E3);
// - finding 5: episode 24 gets its chapter rows; episodes 14 and 15 change their sentences with their rows, so neither
//   reads chapter 41 whole; episode 14's rows are afg's and become manual (P8).
// The types are T6 pins in lib/rulings/episode-types.ts, landing in the same commit; the heal's assert-overrides writes
// them, and this script's --apply refuses until the rows carry them (A1 reads the stored type).
// NOT in this map: chapter 44's last three pages (the second read's finding 3: kept `whole`, as stored); the major or
// minor mark on a divergence (offered, not built); episode 13's rows (afg's 44-47 whole stand).
import type { NewAnnotation, ResearchChange, FirstPosition } from '../../lib/anchor-research-write';
import type { ReadFromEntry } from '../../lib/episode-chapters';
import type { StoredEpisodeChapterRow } from '../../lib/episode-chapters';

export const S = 'my-dress-up-darling';
const DIR = 'docs/restructure/2026-12-19-rm99/verdicts';
export const V1 = `${DIR}/my-dress-up-darling.json`;
export const V2 = `${DIR}/my-dress-up-darling-ending.json`;
const CALL = 'RM99 call 95 (2026-12-19)';

/** the types as ruled (T6), held to the rows before --apply */
export const TYPES: Readonly<Record<number, 'canon' | 'mixed'>> = { 13: 'canon', 24: 'mixed' };

export const CHANGES: ResearchChange[] = [
  { series_id: S, episode: 14, field: 'chapters_adapted', old: '40-41, 48-49', new: '40, 41 (pp. 1-2, 11-20), 48-49', why: `${CALL}: chapter 41 is split between episodes 14 and 15 (the fan wiki's chapter pages; the licensor's ep 15 synopsis on events); F3` },
  { series_id: S, episode: 15, field: 'chapters_adapted', old: '41-43, 50', new: '41 (pp. 3-10), 42-43, 50', why: `${CALL}: the rest of chapter 41 opens episode 15; F3` },
];

export const FIRSTS: FirstPosition[] = [
  { series_id: S, episode: 24, sentence: '82-85, 86 (pp. 1-3, 8)', start: '82', end: '86', why: `${CALL}: mixed, so the row takes its position (A1); chapters 82 to 86 for the first time over about 17 minutes (two lineages, F2), chapter 86's pages 1 to 3 and 8 read on the scan (E1, E3); the wiki's page trims of 82, 84 and 85 are in the rows as shortened (the second read's finding 1)` },
];

export const ANNOTATIONS: NewAnnotation[] = [
  { series_id: S, episode: 13, kind: 'rearranged', chapters: '44-47', note: `${CALL}: the season 2 premiere adapts chapters 44 to 47 (the bunny-girl and Halloween arc) before 40 to 43, which follow in episodes 14 and 15 (two lineages, F1, F3)`, why: 'ep 13 sits ahead of chapters adapted later: a rearrangement, not a skip (A41)' },
  { series_id: S, episode: 24, kind: 'partial', chapters: '86', note: `${CALL}: chapter 86's pages 1 to 3 (the apologies) and page 8 (Gojo's line on making props, moved into the original ending) are adapted; pages 4 to 7 and 9 to 20 (the Comiket plan, Haniel and Heaven's Will, the bookstore, the interrupted confession) are not; read page by page on one fan scan (E1)`, why: 'the unadapted part of the last chapter, page-read' },
  { series_id: S, episode: 24, kind: 'divergence', chapters: '86', note: `${CALL}: an anime-original ending, caption track 19:41 to 23:13 (Sean's clock 19:18 to 22:50): the farewells, the train, Omiya, the walk home, Marin's 好き in her head and once softly aloud, unheard, the sunset and the two-shot selfie. It replaces chapter 86's close and keeps only its outcome (the confession does not land). Weight: significant, it carries the episode's confession beat, so the row is mixed (T28)`, why: 'the original share of a mixed row, on the track and my viewing (E2, E5)' },
];

const FANDOM = 'https://sono-bisque-doll-wa-koi-wo-suru.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=';
const CAFE = 'https://programming-cafe.com/amazon/primevideo/anime/anicomi-kisekoi-list/';
const TRACK = 'https://raw.githubusercontent.com/Ajatt-Tools/kitsunekko-mirror/main/subtitles/anime_tv/Sono%20Bisque%20Doll%20wa%20Koi%20wo%20Suru%20Season%202/%5BNanakoRaws%5D%20Sono%20Bisque%20Doll%20wa%20Koi%20wo%20Suru%20S2%20-%2012%20END%20(AT-X%201920x1080%20x265%20AAC).srt';
const src = (url: string | null, kind: ReadFromEntry['kind'], site: string | null, tells: ReadFromEntry['tells'], lineage: string, verdict: string, chapter: number | null = null): ReadFromEntry =>
  ({ chapter, tells, kind, site, url, archived: false, read_on: '2026-12-19', lineage, verdict, written_by: 'manual' });

const row = (episode: number, seq: number, chapter: number, extent: StoredEpisodeChapterRow['extent'], note: string | null, verdict: string): StoredEpisodeChapterRow =>
  ({ series_id: S, episode, watch_position: null, seq, work: null, volume: null, chapter, extent, story_weight: null, pages_from: null, pages_to: null, reshown: false, first_episode: null, note, written_by: 'manual', source_kind: null, certainty: 'researched', verdict });

export const LISTS: { episode: number; rows: StoredEpisodeChapterRow[]; read_from: ReadFromEntry[] }[] = [
  {
    episode: 14,
    rows: [row(14, 1, 40, 'whole', null, V1), row(14, 2, 41, 'partially_adapted', 'pp. 1-2 and 11-20 (the fan wiki); pp. 3-10 open episode 15', V1), row(14, 3, 48, 'whole', null, V1), row(14, 4, 49, 'whole', null, V1)],
    read_from: [src(`${FANDOM}Episode_14|Episode_15`, 'a_fan_wiki', 'fandom', 'mapping', "the fan wiki's episode fields (api.php), chapter 41 split by page", V1), src(CAFE, 'another_site', 'programming-cafe', 'mapping', "programming-cafe.com's own table of episodes and chapters", V1)],
  },
  {
    episode: 15,
    rows: [row(15, 1, 41, 'partially_adapted', 'pp. 3-10 (the fan wiki; the licensor\'s synopsis names the makeup tips)', V1), row(15, 2, 42, 'whole', null, V1), row(15, 3, 43, 'whole', null, V1), row(15, 4, 50, 'whole', null, V1)],
    read_from: [src(`${FANDOM}Episode_14|Episode_15`, 'a_fan_wiki', 'fandom', 'mapping', "the fan wiki's episode fields (api.php), chapter 41 split by page", V1), src(CAFE, 'another_site', 'programming-cafe', 'mapping', "programming-cafe.com's own table of episodes and chapters", V1)],
  },
  {
    episode: 24,
    rows: [
      row(24, 1, 82, 'shortened', 'pp. 1-5, 7-11, 15-16, 18-20 (the fan wiki alone)', V1),
      row(24, 2, 83, 'whole', null, V1),
      row(24, 3, 84, 'shortened', 'pp. 1-9, 11-20 (the fan wiki alone)', V1),
      row(24, 4, 85, 'shortened', 'pp. 1-9, 11, 13-15, 18-24 (the fan wiki alone)', V1),
      row(24, 5, 86, 'partially_adapted', 'pp. 1-3 and 8, read on the scan; pp. 4-7 and 9-20 are not adapted', V2),
    ],
    read_from: [
      src(`${FANDOM}Episode_24`, 'a_fan_wiki', 'fandom', 'mapping', "the fan wiki's episode field and chapter pages (api.php): 82 to 86 with page splits", V1),
      src(CAFE, 'another_site', 'programming-cafe', 'mapping', "programming-cafe.com's own table: episode 24 ends at chapter 86, アニメオリジナル marked", V1),
      src('https://weebcentral.com/chapters/01J76XZ8EF8QP7WC73SJPBATQS', 'scan_reader', 'weeb-central', 'chapters', 'chapter 86 read page by page on one fan scan (uploader not named); every image deleted after reading', V2, 86),
      src(TRACK, 'subtitle_track', 'kitsunekko-mirror', 'episode', "the AT-X broadcast captions (NanakoRaws) from the kitsunekko mirror, calibrated on Sean's viewing: the track runs 23 s after his clock at all three points", V2),
      src('https://bisquedoll-anime.com/story/?id=24', 'licensor', null, 'episode', "the official anime site's episode 24 synopsis (Aniplex)", V2),
      src(null, 'my_viewing', null, 'episode', "Sean's viewing, 2026-12-19, on the licensed stream: the anime's own stretch from about 19:27 to 22:50, the 好き unheard, the selfie ask about 22:15", V2),
    ],
  },
];
