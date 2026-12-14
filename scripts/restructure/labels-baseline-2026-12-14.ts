// labels-baseline-2026-12-14 — the labels registry's baseline moved on my word of 2026-12-14 (RM58 wave 4b, stage 2a:
// docs/restructure/2026-12-12-rm58/wave4b.md, "Stage 2a"). Reads the frozen baseline of 2026-12-13 and writes the one
// of 2026-12-14 by the list of edits below, one entry an edit, each naming its call (page5/words.py). An edit whose
// "before" is not what the old baseline holds stops the run, and nothing is written. The 2026-12-13 folder is only read.
// No database; no clock.
//   npx tsx scripts/restructure/labels-baseline-2026-12-14.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(process.cwd(), 'scripts/ingest/lib/labels/baseline');
const FROM = join(ROOT, '2026-12-13');
const TO = join(ROOT, '2026-12-14');

type Value = [label: string, means: string, agreedAt: string];
type Question = { block: string; name: string; values: Value[] } & Record<string, unknown>;
type Structure = { settled: string; retired_since: unknown[]; questions: Question[] };
type Target = { question: string; value: string; n: number; who: string; how: string; block: string };
type MapLine = { word: string; stored: string | null; n: number; targets: Target[]; change: string; who: string } & Record<string, unknown>;

type Call = `W${number}`;
type Edit =
  /** a value's label: the word the screen shows */
  | { call: Call; question: string; value: string; field: 'label'; before: string; after: string }
  /** a value's one line of meaning */
  | { call: Call; question: string; value: string; field: 'meaning'; before: string; after: string }
  /** a question's own words: the one-line question it asks (`answers` in the baseline), or its `said` line */
  | { call: Call; question: string; value: '(the question)'; field: 'asks' | 'said'; before: string; after: string }
  /** a value added to a question, placed after the value named in `place` (a label, or 'end') */
  | { call: Call; question: string; value: string; field: 'new value'; before: null; after: string; place: string }
  /** a map line's target, the line found by its stored word and column, the target by its question and value */
  | { call: Call; question: string; value: string; field: 'map target'; word: string; stored: string; before: Omit<Target, 'block'>; after: Omit<Target, 'block'>[]; change?: { before: string; after: string } };

// R16's words for High and Medium (the brief of 2026-12-14; CARDS['W19'])
const EDITS: Edit[] = [
  // ---- W15: every corrected meaning, as drafted (ROWS, action 'meaning')
  { call: 'W15', question: 'Accepted as canon', value: 'Accepted, by the studio', field: 'meaning', before: "The studio's own ending where the source has none. Beastars 44, the one case today", after: "The studio's own addition, ruled canon. Beastars 44: a bridge the later episodes build on" },
  { call: 'W15', question: 'Accepted as canon', value: 'Accepted, by the fans', field: 'meaning', before: 'Taken as canon for lack of anything else. Boruto 221 to 281', after: 'The fans and the later story treat it as having happened. Boruto 221 to 281' },
  { call: 'W15', question: 'Accepted as canon', value: 'Rejected later', field: 'meaning', before: 'It was treated as canon, and the source later rejected it. World Trigger 49 to 63', after: 'Dropped later, by the source or by a later season. World Trigger 49 to 63: season 2 goes on as if it never happened' },
  { call: 'W15', question: 'Story weight', value: 'Side story', field: 'meaning', before: 'Outside the main line: skipping it loses nothing', after: 'From the source, outside the main line: a one-shot, an extra chapter' },
  { call: 'W15', question: 'From', value: 'Same story, other series', field: 'meaning', before: 'A sequel or prequel manga of the same story', after: "Another manga on this series' reading chain, as my chain map names it" },
  { call: 'W15', question: 'Accepted as canon', value: 'Accepted, by the author', field: 'meaning', before: "The source's author wrote it, supervised it, or later put its events in the source. Black Clover 130 to 157", after: 'By a specific act: wrote it, supervised it, declared it, or later put its events in the source. Never a blanket credit' },
  { call: 'W15', question: 'Treated', value: 'Loosely follows', field: 'meaning', before: "The arc's shape, and no actual scene", after: "Echoes the arc's shape, a beat or an outcome, and adapts no scene" },
  { call: 'W15', question: "The anime's run", value: 'Upcoming', field: 'meaning', before: 'Announced, not aired', after: 'A new season, or the series itself, is announced, and nothing is airing' },
  { call: 'W15', question: 'Shown', value: 'Staged', field: 'meaning', before: 'Held back until its types are classified', after: 'Not in the list or the search yet, and reachable by its address' },
  { call: 'W15', question: 'Relation to its source', value: 'Parallel telling', field: 'meaning', before: "Both were made at the same time from the author's outline; neither adapts the other", after: 'Two official tellings of one outline that was never published, by my ruling' },
  { call: 'W15', question: 'Source type', value: 'Webtoon', field: 'meaning', before: '', after: 'A webcomic from outside Japan, Korea and China' },
  { call: 'W15', question: 'Type', value: 'Filler', field: 'meaning', before: 'Added by the studio', after: 'No source material that counts: added by the studio' },
  { call: 'W15', question: 'Type', value: 'Canon', field: 'meaning', before: 'From the source', after: 'From the source, or accepted as canon' },
  { call: 'W15', question: 'Type', value: 'Mixed', field: 'meaning', before: 'Part source, part added by the studio', after: 'Part from the source that counts, part added by the studio' },
  { call: 'W15', question: 'Format', value: 'Special', field: 'meaning', before: 'Outside the regular run', after: 'A one-off outside the numbered run, as AniList lists it or as I ruled' },
  { call: 'W15', question: 'Series relation', value: 'Parent', field: 'meaning', before: 'The main series a side story belongs to', after: 'The main series a side story or a spin-off belongs to' },
  { call: 'W15', question: 'Series relation', value: 'Side story', field: 'meaning', before: 'A side story of its parent', after: "The same events from another point of view, where I ruled it; AniList's broader sense where it wrote the row" },
  { call: 'W15', question: 'A parallel telling: an episode', value: 'No manga version', field: 'meaning', before: 'The manga does not have this event', after: 'Inside an arc both tell, the anime has an event the manga does not. Canon' },

  // ---- W15 and W6: the rows of action 'meaning' whose words say where a stored word lands, or how (ROWS' AFTER)
  { call: 'W15', question: 'Look again', value: 'Look again', field: 'map target', word: 'unverified', stored: 'annotations.kind',
    before: { question: 'Look again', value: 'Look again', n: 4, who: 'rule', how: 'With its reason kept' },
    after: [{ question: 'Look again', value: 'Look again', n: 4, who: 'rule', how: 'A chapter is in the episode; how much is not known' }] },
  { call: 'W15', question: 'Source', value: 'A fan wiki', field: 'map target', word: 'wiki', stored: 'anchors.source',
    before: { question: 'Source', value: 'Wikipedia', n: 5, who: 'rule', how: 'Certainty: Derived' },
    after: [{ question: 'Source', value: 'A fan wiki', n: 5, who: 'rule', how: 'Researched by hand from the Berserk fan wiki. Certainty: Researched' }] },
  { call: 'W15', question: 'Certainty', value: 'Ruled', field: 'map target', word: 'manual', stored: 'episodes.minted_by',
    before: { question: 'Certainty', value: 'Ruled', n: 64, who: 'rule', how: 'A list of mine: no source to name' },
    after: [{ question: 'Certainty', value: 'Ruled', n: 64, who: 'rule', how: 'Certainty: Ruled, with the source the ruling cites' }] },
  { call: 'W15', question: 'Certainty', value: 'Researched', field: 'map target', word: 'manual', stored: 'anchors.source',
    before: { question: 'Certainty', value: 'Researched or Ruled', n: 4819, who: 'rule', how: 'Ruled where one of my rulings maps holds the position. Not counted yet' },
    after: [{ question: 'Certainty', value: 'Researched', n: 4819, who: 'rule', how: 'Researched, all of them. Ruled is written from here on' }],
    change: { before: 'split', after: 'renamed' } },
  { call: 'W15', question: 'Source', value: 'Wikipedia', field: 'map target', word: 'wiki', stored: 'works.origin',
    before: { question: 'Source', value: 'Wikipedia', n: 39, who: 'rule', how: '' },
    after: [{ question: 'Source', value: 'Wikipedia', n: 39, who: 'rule', how: "Its source is read from the entry's own record, not assumed" }] },
  { call: 'W6', question: 'Source', value: 'AniList', field: 'map target', word: 'halo', stored: 'works.origin',
    before: { question: 'Source', value: 'AniList', n: 815, who: 'rule', how: '' },
    after: [{ question: 'Source', value: 'AniList', n: 815, who: 'rule', how: "The row's Source is AniList; its Type carries its own Certainty. A value, not a row, says where it came from" }] },

  // ---- W13: graft, the wider meaning now
  { call: 'W13', question: 'Treated', value: 'Moved scene', field: 'meaning', before: 'A scene from another chapter, placed here', after: 'A scene or a bonus chapter from elsewhere in the source, placed here' },

  // ---- W8: the anime is its own source; a kind not known yet gets its own value
  { call: 'W8', question: 'Relation to its source', value: 'Anime-first', field: 'meaning', before: 'The anime came first. A manga or novel made later adapts the anime, and is not its source', after: 'The anime is its own source. A manga made beside it or after it is not its source' },
  { call: 'W8', question: 'Source type', value: 'Anime', field: 'meaning', before: "The story's first form is the anime itself", after: 'The anime is its own source' },
  { call: 'W8', question: 'Relation to its source', value: 'Not known yet', field: 'new value', before: null, after: '', place: 'end' },

  // ---- W9: an arc only the anime tells is studio padding; "From a film" becomes "Another work"
  { call: 'W9', question: 'A parallel telling: an arc', value: 'Anime alone', field: 'meaning', before: 'Only the anime has it. It is still canon: the anime is one of the two tellings', after: 'Only the anime has it: studio padding. Its episodes are filler unless the author took them in' },
  { call: 'W9', question: 'A parallel telling: an arc', value: 'From a film', field: 'label', before: 'From a film', after: 'Another work' },
  { call: 'W9', question: 'A parallel telling: an arc', value: 'Another work', field: 'map target', word: 'side_source', stored: 'arcs.kind',
    before: { question: 'A parallel telling: an arc', value: 'From a film', n: 1, who: 'rule', how: '' },
    after: [{ question: 'A parallel telling: an arc', value: 'Another work', n: 1, who: 'rule', how: '' }] },

  // ---- W2: a loose series is "Loosely mapped"
  { call: 'W2', question: 'Chapters', value: 'Unmapped', field: 'label', before: 'Unmapped', after: 'Loosely mapped' },
  { call: 'W2', question: 'Chapters', value: 'Loosely mapped', field: 'meaning', before: 'Too loose an adaptation to tie to chapters', after: "Episodes are tied to chapters, out of the source's order: no series-wide position or continue point" },
  { call: 'W2', question: 'Chapters', value: 'Loosely mapped', field: 'map target', word: 'loose', stored: 'series.mapping_mode',
    before: { question: 'Chapters', value: 'Unmapped', n: 10, who: 'rule', how: '' },
    after: [{ question: 'Chapters', value: 'Loosely mapped', n: 10, who: 'rule', how: '' }] },

  // ---- W4, as I worded it on 2026-12-14 (not words.py's "Part adapted")
  { call: 'W4', question: 'Treated', value: 'Part of the chapter', field: 'label', before: 'Part of the chapter', after: 'Partially adapted' },
  { call: 'W4', question: 'Treated', value: 'Partially adapted', field: 'meaning', before: 'Only some of its pages', after: 'Only part of the chapter, or of the chapters, it covers' },
  { call: 'W4', question: 'Treated', value: 'Partially adapted', field: 'map target', word: 'partial', stored: 'annotations.kind',
    before: { question: 'Treated', value: 'Part of the chapter', n: 622, who: 'rule', how: '' },
    after: [{ question: 'Treated', value: 'Partially adapted', n: 622, who: 'rule', how: '' }] },

  // ---- W3: Chapters is worked out, four values
  { call: 'W3', question: 'Chapters', value: 'Mapped', field: 'meaning', before: '', after: 'Episodes are tied to chapters' },
  { call: 'W3', question: 'Chapters', value: 'Nothing to map', field: 'new value', before: null, after: '', place: 'Loosely mapped' },
  { call: 'W3', question: 'Chapters', value: 'Not mapped yet', field: 'new value', before: null, after: '', place: 'Nothing to map' },
  { call: 'W3', question: 'Chapters', value: 'Mapped or Nothing to map or Not mapped yet', field: 'map target', word: 'chapter', stored: 'series.mapping_mode',
    before: { question: 'Chapters', value: 'Mapped', n: 365, who: 'rule', how: '' },
    after: [{ question: 'Chapters', value: 'Mapped or Nothing to map or Not mapped yet', n: 365, who: 'rule', how: 'The answer is worked out from what the series holds' }],
    change: { before: 'renamed', after: 'split' } },

  // ---- W5: a value our own script works out
  { call: 'W5', question: 'Certainty', value: 'Worked out', field: 'new value', before: null, after: 'Computed by a script from our own stored values', place: 'Derived' },
  { call: 'W5', question: 'Certainty', value: 'Worked out', field: 'map target', word: 'healer', stored: 'anchors.continue_source',
    before: { question: 'Certainty', value: 'Derived', n: 2693, who: 'rule', how: '' },
    after: [{ question: 'Certainty', value: 'Worked out', n: 2693, who: 'rule', how: '' }] },

  // ---- W7: a source whose status no pull reads
  { call: 'W7', question: 'Source status', value: 'Not read yet', field: 'new value', before: null, after: '', place: 'end' },
  { call: 'W7', question: 'Source status', value: 'Not read yet', field: 'map target', word: 'none', stored: 'series.manga_status',
    before: { question: 'Source status', value: 'Finished or Publishing or Hiatus', n: 57, who: 'fix', how: 'A series with a source: read from the source' },
    after: [{ question: 'Source status', value: 'Not read yet', n: 57, who: 'rule', how: 'A series with a source whose status no pull reads' }] },
  // Outlaw Star keeps its status, as I ruled: publishing is Publishing on all 71, by a rule
  { call: 'W7', question: 'Source status', value: 'Publishing', field: 'map target', word: 'publishing', stored: 'series.manga_status',
    before: { question: 'Source status', value: 'Publishing', n: 70, who: 'rule', how: '' },
    after: [{ question: 'Source status', value: 'Publishing', n: 71, who: 'rule', how: '' }] },
  { call: 'W7', question: 'Source status', value: 'None', field: 'map target', word: 'publishing', stored: 'series.manga_status',
    before: { question: 'Source status', value: 'None', n: 1, who: 'fix', how: 'An anime-first series whose source says publishing' },
    after: [],
    change: { before: 'split', after: 'moved' } },

  // ---- W14: a third landing for a divergence note, on the value "Recap of earlier episodes" already has (From). The 3
  // recap notes are among the 845, so 842 + 3; the how's breakdown (of all 845) is kept here, and an edit below adds
  // that it is of all 845 notes
  { call: 'W14', question: 'From', value: 'Recap of earlier episodes', field: 'map target', word: 'divergence', stored: 'annotations.kind',
    before: { question: 'Treated', value: 'Minor changes or Different events', n: 845, who: 'look', how: '430 on a canon episode, 282 on a filler one, 133 on a mixed one. The type alone cannot say which' },
    after: [
      { question: 'Treated', value: 'Minor changes or Different events', n: 842, who: 'look', how: '430 on a canon episode, 282 on a filler one, 133 on a mixed one. The type alone cannot say which' },
      { question: 'From', value: 'Recap of earlier episodes', n: 3, who: 'look', how: 'A recap inside a canon or mixed episode' },
    ] },

  // ---- W19: the 25 drafted meanings (DRAFTS), but Webtoon (W15) and Mapped (W3) above; High and Medium in R16's words
  { call: 'W19', question: 'How much is canon', value: 'About half', field: 'meaning', before: '', after: 'Roughly half the episode is from the source' },
  { call: 'W19', question: 'How much is canon', value: 'Most', field: 'meaning', before: '', after: 'Most of the episode is from the source, with a smaller part added' },
  { call: 'W19', question: 'Source', value: 'Anime Filler List', field: 'meaning', before: '', after: "animefillerlist.com: a fan-kept list of each episode's type" },
  { call: 'W19', question: 'Source', value: 'Anime Filler Guide', field: 'meaning', before: '', after: "animefillerguide.com: a fan-kept chart of each episode's type and chapters" },
  { call: 'W19', question: 'Source', value: 'AniList', field: 'meaning', before: '', after: 'anilist.co: the catalog we read titles, formats, dates and relations from' },
  { call: 'W19', question: 'Source', value: 'MangaUpdates', field: 'meaning', before: '', after: "mangaupdates.com: the catalog we read a source's latest chapter from" },
  { call: 'W19', question: 'Confidence', value: 'High', field: 'meaning', before: '', after: '2+ independent sources agree on the exact chapter' },
  { call: 'W19', question: 'Confidence', value: 'Medium', field: 'meaning', before: '', after: 'a single strong source, or an arc-span derivation' },
  { call: 'W19', question: 'Look again', value: 'Look again', field: 'meaning', before: '', after: 'Accepted for now, with the reason it should be checked again' },
  { call: 'W19', question: 'Source type', value: 'Manga', field: 'meaning', before: '', after: 'A Japanese comic' },
  { call: 'W19', question: 'Source type', value: 'Light novel', field: 'meaning', before: '', after: 'A Japanese illustrated novel, mapped by volume' },
  { call: 'W19', question: 'Source type', value: 'Manhwa', field: 'meaning', before: '', after: 'A Korean comic' },
  { call: 'W19', question: 'Source type', value: 'Visual novel', field: 'meaning', before: '', after: 'A story game read as text and pictures: no chapters to map' },
  { call: 'W19', question: 'Source type', value: 'Video game', field: 'meaning', before: '', after: 'A video game: no chapters to map' },
  { call: 'W19', question: 'Source status', value: 'Finished', field: 'meaning', before: '', after: 'The source has ended' },
  { call: 'W19', question: 'Source status', value: 'Publishing', field: 'meaning', before: '', after: 'The source is still coming out' },
  { call: 'W19', question: 'Source status', value: 'Hiatus', field: 'meaning', before: '', after: 'The source is paused, not ended' },
  { call: 'W19', question: "The anime's run", value: 'Finished', field: 'meaning', before: '', after: 'The anime has ended' },
  { call: 'W19', question: "The anime's run", value: 'Airing', field: 'meaning', before: '', after: 'New episodes are coming out' },
  { call: 'W19', question: "The anime's run", value: 'Cancelled', field: 'meaning', before: '', after: 'Announced or started, and called off' },
  { call: 'W19', question: 'Shown', value: 'Public', field: 'meaning', before: '', after: 'In the list and the search' },
  { call: 'W19', question: 'Locked', value: 'Open', field: 'meaning', before: '', after: 'Not locked: a refresh may still change it' },
  { call: 'W19', question: 'Series relation', value: 'Remake', field: 'meaning', before: '', after: 'The same story made again' },
  // ---- my ten sentences of 2026-12-14 (the coordinator's brief of the same day), after the edits above
  { call: 'W3', question: 'Chapters', value: 'Nothing to map', field: 'meaning', before: '', after: 'The source has no chapters: an anime-first series, a visual novel, a video game' },
  { call: 'W3', question: 'Chapters', value: 'Not mapped yet', field: 'meaning', before: '', after: 'The series has a source, and no episode is tied to a chapter yet' },
  { call: 'W7', question: 'Source status', value: 'Not read yet', field: 'meaning', before: '', after: 'The series has a source, and nothing reads its status yet' },
  { call: 'W8', question: 'Relation to its source', value: 'Not known yet', field: 'meaning', before: '', after: 'Whether the anime adapts a source is not known yet' },
  { call: 'W3', question: 'Chapters', value: '(the question)', field: 'said', before: 'loose becomes Unmapped', after: 'loose becomes Loosely mapped; the answer is worked out from what the series holds' },
  { call: 'W7', question: 'Source status', value: '(the question)', field: 'said', before: 'Stored as "manga_status" today; None is wrong on 57 series that have a source', after: 'Stored as "manga_status" today; None means no source, and the 57 with a source nothing reads show Not read yet' },
  { call: 'W14', question: 'Treated', value: '(the question)', field: 'said', before: 'divergence splits into Minor changes and Different events', after: 'divergence splits into Minor changes and Different events; a recap inside an episode lands on Recap of earlier episodes' },
  { call: 'W8', question: 'Source type', value: '(the question)', field: 'said', before: 'original becomes Anime; that the anime came first is said by the relation below', after: 'original becomes Anime; that the anime is its own source is said by the relation below' },
  { call: 'W8', question: 'Relation to its source', value: '(the question)', field: 'asks', before: 'Which came first, the source or the anime?', after: 'Does the anime adapt a source, or is it its own source?' },
  { call: 'W8', question: 'Relation to its source', value: 'Adaptation', field: 'meaning', before: 'The source came first, and the anime adapts it', after: 'The anime adapts the source' },

  // ---- my two arc sentences of 2026-12-14
  { call: 'W9', question: 'A parallel telling: an arc', value: 'Another work', field: 'meaning', before: 'The arc retells a film', after: 'The arc retells another licensed work, named in its note' },
  { call: 'W9', question: 'A parallel telling: an arc', value: '(the question)', field: 'said', before: 'Dragon Ball Super only, today. anime_only here is not the anime-only that means filler', after: 'Dragon Ball Super only, today. anime_only here is studio padding: its episodes are filler unless the author took them in' },

  // ---- two map hows of the session's
  { call: 'W6', question: 'Certainty', value: 'Researched or Ruled', field: 'map target', word: 'manual', stored: 'anchors.continue_source',
    before: { question: 'Certainty', value: 'Researched or Ruled', n: 899, who: 'rule', how: 'As on the chapter position. Not counted yet' },
    after: [{ question: 'Certainty', value: 'Researched or Ruled', n: 899, who: 'rule', how: 'Hand-set and frozen: no healer may overwrite it. Not counted yet' }] },
  { call: 'W14', question: 'Treated', value: 'Minor changes or Different events', field: 'map target', word: 'divergence', stored: 'annotations.kind',
    before: { question: 'Treated', value: 'Minor changes or Different events', n: 842, who: 'look', how: '430 on a canon episode, 282 on a filler one, 133 on a mixed one. The type alone cannot say which' },
    after: [{ question: 'Treated', value: 'Minor changes or Different events', n: 842, who: 'look', how: '430 on a canon episode, 282 on a filler one, 133 on a mixed one. The type alone cannot say which (of all 845 notes; the 3 that record a recap are among them)' }] },
];

const fail = (e: Edit, why: string): never => {
  throw new Error(`${e.call} ${e.question} / ${e.value} (${e.field}): ${why}`);
};

/** the map's own format: Python's json.dumps, ", " and ": " between items */
const py = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(py).join(', ')}]`
    : v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${py(x)}`).join(', ')}}`
      : JSON.stringify(v);

const sameTarget = (a: Omit<Target, 'block'>, b: Omit<Target, 'block'>) => a.question === b.question && a.value === b.value && a.n === b.n && a.who === b.who && a.how === b.how;
const WHO_RANK: Record<string, number> = { rule: 0, look: 1, fix: 2 };

function main() {
  const structure: Structure = JSON.parse(readFileSync(join(FROM, 'structure.json'), 'utf8'));
  const map: MapLine[] = readFileSync(join(FROM, 'map.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const byName = new Map(structure.questions.map((q) => [q.name, q]));

  for (const e of EDITS) {
    if (e.field === 'map target') {
      const line = map.find((l) => l.word === e.word && l.stored === e.stored) ?? fail(e, `no map line for ${e.word} in ${e.stored}`);
      const i = line.targets.findIndex((t) => sameTarget(t, e.before));
      if (i < 0) fail(e, `the map line ${e.word} in ${e.stored} holds no target ${JSON.stringify(e.before)}`);
      const block = (name: string) => byName.get(name)?.block ?? fail(e, `no question ${name}`);
      line.targets.splice(i, 1, ...e.after.map((t) => ({ question: t.question, value: t.value, n: t.n, who: t.who, how: t.how, block: block(t.question) })));
      line.who = line.targets.reduce((w, t) => (WHO_RANK[t.who] > WHO_RANK[w] ? t.who : w), 'rule');
      if (e.change) {
        if (line.change !== e.change.before) fail(e, `the map line's change is '${line.change}', not '${e.change.before}'`);
        line.change = e.change.after;
      }
      continue;
    }
    const q = byName.get(e.question) ?? fail(e, 'no such question');
    if (e.field === 'asks' || e.field === 'said') {
      const key = e.field === 'asks' ? 'answers' : 'said';
      if (q[key] !== e.before) fail(e, `the baseline holds ${JSON.stringify(q[key])}, not ${JSON.stringify(e.before)}`);
      q[key] = e.after;
      continue;
    }
    if (e.field === 'new value') {
      if (q.values.some(([label]) => label === e.value)) fail(e, 'the value is already there');
      const at = e.place === 'end' ? q.values.length : q.values.findIndex(([label]) => label === e.place) + 1;
      if (at === 0) fail(e, `no value ${e.place} to place it after`);
      q.values.splice(at, 0, [e.value, e.after, e.call]);
      continue;
    }
    const v = q.values.find(([label]) => label === e.value) ?? fail(e, 'no such value');
    const slot = e.field === 'label' ? 0 : 1;
    if (v[slot] !== e.before) fail(e, `the baseline holds ${JSON.stringify(v[slot])}, not ${JSON.stringify(e.before)}`);
    v[slot] = e.after;
  }

  structure.settled = '2026-12-14';
  mkdirSync(TO, { recursive: true });
  writeFileSync(join(TO, 'structure.json'), `${JSON.stringify(structure, null, 1)}\n`);
  writeFileSync(join(TO, 'map.jsonl'), `${map.map(py).join('\n')}\n`);
  const by = EDITS.reduce<Record<string, number>>((n, e) => ({ ...n, [e.call]: (n[e.call] ?? 0) + 1 }), {});
  console.log(`baseline/2026-12-14: ${EDITS.length} edits (${Object.entries(by).map(([c, n]) => `${c} ${n}`).join(', ')})`);
}

main();
