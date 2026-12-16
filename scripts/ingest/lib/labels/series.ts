// The labels of the block "A series" (RM58 wave 4b stage 1; the words are Sean's,
// settled 2026-12-13 on the labels page and in the calls that followed it).
// One record a question. A word is added, renamed or retired here, in its record;
// labels.test.ts holds the records to the frozen baseline LABELS_BASELINE names (./index.ts).
// Pure: no database import (P2).
import type { LabelQuestion } from './types';

const BLOCK = 'A series';

export const SERIES: LabelQuestion[] = [
  {
    id: 'source_type',
    name: 'Source type',
    asks: 'What does it adapt?',
    block: BLOCK,
    many: 'One',
    said: 'original becomes Anime; that the anime is its own source is said by the relation below',
    values: [
      { key: 'manga', label: 'Manga', means: 'A Japanese comic', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'manga', who: 'rule' },
        ],
      },
      { key: 'light_novel', label: 'Light novel', means: 'A Japanese illustrated novel, mapped by volume', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'light_novel', who: 'rule' },
        ],
      },
      { key: 'manhwa', label: 'Manhwa', means: 'A Korean comic', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'manhwa', who: 'rule' },
        ],
      },
      { key: 'webtoon', label: 'Webtoon', means: 'A webcomic from outside Japan, Korea and China', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'webtoon', who: 'rule' },
        ],
      },
      { key: 'visual_novel', label: 'Visual novel', means: 'A story game read as text and pictures: no chapters to map', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'visual_novel', who: 'rule' },
        ],
      },
      { key: 'video_game', label: 'Video game', means: 'A video game: no chapters to map', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'video_game', who: 'rule' },
        ],
      },
      { key: 'anime', label: 'Anime', means: 'The anime is its own source', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'original', who: 'rule' },
        ],
      },
      { key: 'manhua', label: 'Manhua', means: 'A Chinese comic', status: 'agreed', agreedAt: 'call 14',
        stored: [],
      },
      { key: 'doujinshi', label: 'Doujinshi', means: 'A self-published comic', status: 'agreed', agreedAt: 'call 14',
        stored: [],
      },
      { key: 'web_novel', label: 'Web novel', means: 'A novel published online', status: 'agreed', agreedAt: 'call 14',
        stored: [],
      },
      { key: 'novel', label: 'Novel', means: 'A novel', status: 'agreed', agreedAt: 'call 14',
        stored: [],
      },
      { key: 'other', label: 'other', means: '', status: 'retired', agreedAt: 'call 14',
        stored: [],
        note: 'a source kind the list lacks is flagged for a ruling',
      },
    ],
  },
  {
    id: 'relation_to_its_source',
    name: 'Relation to its source',
    asks: 'Does the anime adapt a source, or is it its own source?',
    block: BLOCK,
    many: 'One',
    said: 'Anime-first is new as a value: the 39 series with no relation today are the 39 stored as original',
    values: [
      { key: 'adaptation', label: 'Adaptation', means: 'The anime adapts the source', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_relation', key: 'adaptation', who: 'rule' },
        ],
      },
      { key: 'anime_first', label: 'Anime-first', means: 'The anime is its own source. A manga made beside it or after it is not its source', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_relation', key: null, who: 'rule', how: 'The same series as source type Anime' },
        ],
      },
      { key: 'parallel_telling', label: 'Parallel telling', means: 'Two official tellings of one outline that was never published, by my ruling', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_relation', key: 'parallel', who: 'rule' },
        ],
      },
      { key: 'not_known_yet', label: 'Not known yet', means: 'Whether the anime adapts a source is not known yet', status: 'agreed', agreedAt: 'W8',
        stored: [],
      },
    ],
  },
  {
    id: 'chapters',
    name: 'Chapters',
    asks: 'Can episodes be tied to chapters?',
    block: BLOCK,
    many: 'One',
    said: 'loose becomes Loosely mapped; the answer is worked out from what the series holds',
    values: [
      { key: 'mapped', label: 'Mapped', means: 'Episodes are tied to chapters', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'mapping_mode', key: 'chapter', who: 'rule', how: 'The answer is worked out from what the series holds' },
        ],
      },
      { key: 'out_of_order', label: 'Out of order', means: 'Over half its mapped episodes go back in the source: no continue point on its rows', status: 'agreed', agreedAt: 'RM58',
        stored: [],
      },
      { key: 'loosely_mapped', label: 'Loosely mapped', means: 'Episodes are tied to chapters, out of the source\'s order: no series-wide position or continue point', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'mapping_mode', key: 'loose', who: 'rule' },
        ],
      },
      { key: 'nothing_to_map', label: 'Nothing to map', means: 'The source has no chapters: an anime-first series, a visual novel, a video game', status: 'in_use', agreedAt: 'W3',
        stored: [
          { table: 'series', column: 'mapping_mode', key: 'chapter', who: 'rule', how: 'The answer is worked out from what the series holds' },
        ],
      },
      { key: 'not_mapped_yet', label: 'Not mapped yet', means: 'The series has a source, and no episode is tied to a chapter yet', status: 'in_use', agreedAt: 'W3',
        stored: [
          { table: 'series', column: 'mapping_mode', key: 'chapter', who: 'rule', how: 'The answer is worked out from what the series holds' },
        ],
      },
    ],
  },
  {
    id: 'source_status',
    name: 'Source status',
    asks: 'Is the source still coming out?',
    block: BLOCK,
    many: 'One',
    said: 'Stored as "manga_status" today; None means no source, and the 57 with a source nothing reads show Not read yet',
    values: [
      { key: 'finished', label: 'Finished', means: 'The source has ended', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'manga_status', key: 'finished', who: 'rule' },
        ],
      },
      { key: 'publishing', label: 'Publishing', means: 'The source is still coming out', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'manga_status', key: 'publishing', who: 'rule' },
        ],
      },
      { key: 'hiatus', label: 'Hiatus', means: 'The source is paused, not ended', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'manga_status', key: 'hiatus', who: 'rule', how: 'On no series today' },
        ],
      },
      { key: 'discontinued', label: 'Discontinued', means: 'Stopped without an ending', status: 'in_use', agreedAt: 'RM79',
        stored: [
          { table: 'series', column: 'manga_status', key: 'discontinued', who: 'rule', how: 'Stored by a ruling, or where AniList marks the source cancelled' },
        ],
      },
      { key: 'none', label: 'None', means: 'No separate source: an anime-first series', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'manga_status', key: 'none', who: 'rule', how: 'Anime-first: no separate source' },
        ],
      },
      { key: 'not_read_yet', label: 'Not read yet', means: 'The series has a source, and nothing reads its status yet', status: 'in_use', agreedAt: 'W7',
        stored: [
          { table: 'series', column: 'manga_status', key: 'none', who: 'rule', how: 'A series with a source whose status no pull reads' },
        ],
      },
    ],
  },
  {
    id: 'the_anime_s_run',
    name: 'The anime\'s run',
    asks: 'Is the anime still airing?',
    block: BLOCK,
    many: 'One',
    said: 'Hiatus and Cancelled are new',
    values: [
      { key: 'finished', label: 'Finished', means: 'The anime has ended', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'status', key: 'finished', who: 'rule' },
        ],
      },
      { key: 'airing', label: 'Airing', means: 'New episodes are coming out', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'status', key: 'airing', who: 'rule' },
        ],
      },
      { key: 'upcoming', label: 'Upcoming', means: 'A new season, or the series itself, is announced, and nothing is airing', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'status', key: 'upcoming', who: 'rule' },
        ],
      },
      { key: 'hiatus', label: 'Hiatus', means: 'Started, and paused', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      { key: 'cancelled', label: 'Cancelled', means: 'Announced or started, and called off', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
    ],
  },
  {
    id: 'shown',
    name: 'Shown',
    asks: 'Does a visitor see it?',
    block: BLOCK,
    many: 'One',
    said: 'As today',
    values: [
      { key: 'public', label: 'Public', means: 'In the list and the search', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'visibility', key: 'public', who: 'rule' },
        ],
      },
      { key: 'staged', label: 'Staged', means: 'Not in the list or the search yet, and reachable by its address', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'visibility', key: 'staged', who: 'rule' },
        ],
      },
    ],
  },
  {
    id: 'locked',
    name: 'Locked',
    asks: 'Is it closed to refreshes, by my ruling?',
    block: BLOCK,
    many: 'One',
    said: 'Nothing set today',
    values: [
      { key: 'locked', label: 'Locked', means: 'Every value in the series is closed, however it was settled', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      { key: 'open', label: 'Open', means: 'Not locked: a refresh may still change it', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'permanence', key: null, who: 'rule', how: 'No series is locked yet' },
        ],
      },
    ],
  },
  {
    id: 'series_relation',
    name: 'Series relation',
    asks: 'How do two series in the catalog relate?',
    block: BLOCK,
    many: 'Any number',
    said: 'AniList\'s words; one direction stored',
    values: [
      { key: 'sequel', label: 'Sequel', means: 'Continues it', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_relations', column: 'kind', key: 'sequel', who: 'rule' },
        ],
      },
      { key: 'prequel', label: 'Prequel', means: 'Comes before it', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_relations', column: 'kind', key: 'prequel', who: 'rule' },
        ],
      },
      { key: 'alternative', label: 'Alternative', means: 'Another version of the same story', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_relations', column: 'kind', key: 'alternative', who: 'rule' },
        ],
      },
      { key: 'parent', label: 'Parent', means: 'The main series a side story or a spin-off belongs to', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_relations', column: 'kind', key: 'parent', who: 'rule' },
        ],
      },
      { key: 'side_story', label: 'Side story', means: 'The same events from another point of view, where I ruled it; AniList\'s broader sense where it wrote the row', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_relations', column: 'kind', key: 'side_story', who: 'rule' },
        ],
      },
      { key: 'spin_off', label: 'Spin-off', means: 'The same world, another focus', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_relations', column: 'kind', key: 'spin_off', who: 'rule' },
        ],
      },
      { key: 'remake', label: 'Remake', means: 'The same story made again', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_relations', column: 'kind', key: 'remake', who: 'rule' },
        ],
      },
      { key: 're_edit', label: 'Re-edit', means: 'The same episodes recut: One Piece Log, Dragon Ball Kai. New', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
    ],
  },
  {
    id: 'a_parallel_telling_an_arc',
    name: 'A parallel telling: an arc',
    asks: 'Who tells this arc?',
    block: BLOCK,
    many: 'One an arc',
    said: 'Dragon Ball Super only, today. anime_only here is studio padding: its episodes are filler unless the author took them in',
    values: [
      { key: 'both', label: 'Both', means: 'The anime and the manga each tell it', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_arcs', column: 'kind', key: 'shared', who: 'rule' },
        ],
      },
      { key: 'anime_alone', label: 'Anime alone', means: 'Only the anime has it: studio padding. Its episodes are filler unless the author took them in', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_arcs', column: 'kind', key: 'anime_only', who: 'rule' },
        ],
      },
      { key: 'manga_alone', label: 'Manga alone', means: 'Only the manga has it', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_arcs', column: 'kind', key: 'manga_only', who: 'rule' },
        ],
      },
      { key: 'another_work', label: 'Another work', means: 'The arc retells another licensed work, named in its note', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_arcs', column: 'kind', key: 'side_source', who: 'rule' },
        ],
      },
    ],
  },
  {
    id: 'a_parallel_telling_an_episode',
    name: 'A parallel telling: an episode',
    asks: 'Does this episode match the manga\'s version of the same event?',
    block: BLOCK,
    many: 'One an episode',
    said: 'Dragon Ball Super only, today. Stored as aligned, divergent and anime_only',
    values: [
      { key: 'same', label: 'Same', means: 'Both tell it the same way', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_correspondence', column: 'alignment', key: 'aligned', who: 'rule' },
        ],
      },
      { key: 'told_differently', label: 'Told differently', means: 'The same event, told another way', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_correspondence', column: 'alignment', key: 'divergent', who: 'rule' },
        ],
      },
      { key: 'no_manga_version', label: 'No manga version', means: 'Inside an arc both tell, the anime has an event the manga does not. Canon', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_correspondence', column: 'alignment', key: 'anime_only', who: 'rule' },
        ],
      },
      { key: 'manga_only', label: 'manga_only', means: '', status: 'retired', agreedAt: 'labels page',
        stored: [
          { table: 'episode_correspondence', column: 'alignment', key: 'manga_only', who: 'rule', how: 'On no row; the arc\'s "Manga alone" says it' },
        ],
        successor: { question: 'a_parallel_telling_an_arc', key: 'manga_alone' },
      },
    ],
  },
];
