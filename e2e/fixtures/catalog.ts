// The fixture catalog every interface is tested on (docs/interfaces.md §6): a handful of series in the database's
// own row shapes (src/data/catalog/assemble.ts), one for each honest answer state (P6), a filler episode, a title
// with a digit, and one staged series that must never list (P39). Made up, never copied from the live catalog.

type Row = Record<string, unknown>;

const series = (id: string, title: string, over: Row): Row => ({
  id,
  title,
  title_native: null,
  title_romanized: null,
  origin_country: 'JP',
  source_origin_country: 'JP',
  cover_url: '/favicon.png',
  status: 'finished',
  source_type: 'manga',
  source_relation: 'adaptation',
  manga_status: 'finished',
  manga_anilist_id: null,
  aired_episodes: 12,
  total_episodes: 12,
  total_volumes: null,
  total_chapters: null,
  manga_start_volume: null,
  manga_start_chapter: null,
  popularity: 0,
  genres: [],
  synopsis_html: null,
  external_links: [],
  search_text: title.toLowerCase(),
  latest_known_chapters: null,
  mapping_mode: 'chapter',
  franchise_id: null,
  visibility: 'public',
  ...over,
});

/** The answer each public series must show when it opens (§3's three states). */
export const ANSWERS = {
  // anchors stop at chapter 40 of 120: read on from the chapter after
  alpha: 'chapter',
  // anchors reach chapter 24 of 24: nothing left to read on from
  bravo: 'fully adapted',
  // a studio original: there is no manga to read
  charlie: 'no manga source',
  echo: 'chapter',
  foxtrot: 'chapter',
} as const;

export const SERIES: Row[] = [
  series('alpha', 'Alpha Chronicle', {
    title_native: 'アルファ年代記', title_romanized: 'Arufa Nendaiki', manga_anilist_id: 9001, total_volumes: 12, total_chapters: 120,
    latest_known_chapters: 120, popularity: 900, search_text: 'alpha chronicle アルファ年代記',
  }),
  series('bravo', 'Bravo Complete', {
    manga_anilist_id: 9002, total_volumes: 4, total_chapters: 24, latest_known_chapters: 24, popularity: 800,
  }),
  series('charlie', 'Charlie Original', {
    source_type: 'original', source_relation: null, manga_status: null, popularity: 700,
  }),
  series('echo', 'Echo 2', {
    manga_anilist_id: 9004, total_volumes: 10, total_chapters: 100, latest_known_chapters: 100, popularity: 600,
  }),
  series('foxtrot', 'Foxtrot Rising', {
    manga_anilist_id: 9005, total_volumes: 10, total_chapters: 100, latest_known_chapters: 100, popularity: 500,
  }),
  series('zulu', 'Zulu Staged', { visibility: 'staged', popularity: 1000 }),
];

const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const episodes = (id: string, filler: number[] = []): Row[] =>
  range(12).map((n) => ({
    series_id: id, number: n, title: `Episode ${n}`, type: filler.includes(n) ? 'filler' : 'canon',
    air_date: `2020-01-${String(n).padStart(2, '0')}`, format: null,
  }));
// A1: a filler row never carries an anchor
const anchors = (id: string, chapterOf: (ep: number) => number, filler: number[] = []): Row[] =>
  range(12).filter((n) => !filler.includes(n)).map((n) => ({
    series_id: id, episode: n, volume: null, chapter: chapterOf(n), start_chapter: null,
  }));

export const TABLES: Record<string, Row[]> = {
  series: SERIES,
  episodes: [
    ...episodes('alpha', [7]), ...episodes('bravo'), ...episodes('charlie'), ...episodes('echo'),
    ...episodes('foxtrot'),
  ],
  chapter_anchors: [
    ...anchors('alpha', (n) => 3 * n + 4, [7]), ...anchors('bravo', (n) => 2 * n),
    ...anchors('echo', (n) => 2 * n + 6), ...anchors('foxtrot', (n) => 3 * n),
  ],
  episode_annotations: [],
  volume_boundaries: [],
  watch_order_entries: [],
};
