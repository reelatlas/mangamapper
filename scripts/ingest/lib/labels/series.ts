// The labels of the block "A series" (RM58 wave 4b stage 1; the words are Sean's,
// settled 2026-12-13 on the labels page and in the calls that followed it).
// One record a question. A word is added, renamed or retired here, in its record;
// labels.test.ts holds the records to the frozen baseline in ./baseline/2026-12-13/.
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
    said: 'original becomes Anime; that the anime came first is said by the relation below',
    values: [
      { key: 'manga', label: 'Manga', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'manga', who: 'rule' },
        ],
      },
      { key: 'light_novel', label: 'Light novel', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'light_novel', who: 'rule' },
        ],
      },
      { key: 'manhwa', label: 'Manhwa', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'manhwa', who: 'rule' },
        ],
      },
      { key: 'webtoon', label: 'Webtoon', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'webtoon', who: 'rule' },
        ],
      },
      { key: 'visual_novel', label: 'Visual novel', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'visual_novel', who: 'rule' },
        ],
      },
      { key: 'video_game', label: 'Video game', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_type', key: 'video_game', who: 'rule' },
        ],
      },
      { key: 'anime', label: 'Anime', means: 'The story\'s first form is the anime itself', status: 'in_use', agreedAt: 'labels page',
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
    asks: 'Which came first, the source or the anime?',
    block: BLOCK,
    many: 'One',
    said: 'Anime-first is new as a value: the 39 series with no relation today are the 39 stored as original',
    values: [
      { key: 'adaptation', label: 'Adaptation', means: 'The source came first, and the anime adapts it', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_relation', key: 'adaptation', who: 'rule' },
        ],
      },
      { key: 'anime_first', label: 'Anime-first', means: 'The anime came first. A manga or novel made later adapts the anime, and is not its source', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_relation', key: null, who: 'rule', how: 'The same series as source type Anime' },
        ],
      },
      { key: 'parallel_telling', label: 'Parallel telling', means: 'Both were made at the same time from the author\'s outline; neither adapts the other', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'source_relation', key: 'parallel', who: 'rule' },
        ],
      },
    ],
  },
  {
    id: 'chapters',
    name: 'Chapters',
    asks: 'Can episodes be tied to chapters?',
    block: BLOCK,
    many: 'One',
    said: 'loose becomes Unmapped',
    values: [
      { key: 'mapped', label: 'Mapped', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'mapping_mode', key: 'chapter', who: 'rule' },
        ],
      },
      { key: 'unmapped', label: 'Unmapped', means: 'Too loose an adaptation to tie to chapters', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'mapping_mode', key: 'loose', who: 'rule' },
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
    said: 'Stored as "manga_status" today; None is wrong on 57 series that have a source',
    values: [
      { key: 'finished', label: 'Finished', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'manga_status', key: 'finished', who: 'rule' },
          { table: 'series', column: 'manga_status', key: 'none', who: 'fix', how: 'A series with a source: read from the source' },
        ],
      },
      { key: 'publishing', label: 'Publishing', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'manga_status', key: 'publishing', who: 'rule' },
          { table: 'series', column: 'manga_status', key: 'none', who: 'fix', how: 'A series with a source: read from the source' },
        ],
      },
      { key: 'hiatus', label: 'Hiatus', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'manga_status', key: 'none', who: 'fix', how: 'A series with a source: read from the source' },
          { table: 'series', column: 'manga_status', key: 'hiatus', who: 'rule', how: 'On no series today' },
        ],
      },
      { key: 'none', label: 'None', means: 'No separate source: an anime-first series', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'manga_status', key: 'publishing', who: 'fix', how: 'An anime-first series whose source says publishing' },
          { table: 'series', column: 'manga_status', key: 'none', who: 'rule', how: 'Anime-first: no separate source' },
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
      { key: 'finished', label: 'Finished', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'status', key: 'finished', who: 'rule' },
        ],
      },
      { key: 'airing', label: 'Airing', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'status', key: 'airing', who: 'rule' },
        ],
      },
      { key: 'upcoming', label: 'Upcoming', means: 'Announced, not aired', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'status', key: 'upcoming', who: 'rule' },
        ],
      },
      { key: 'hiatus', label: 'Hiatus', means: 'Started, and paused', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      { key: 'cancelled', label: 'Cancelled', means: '', status: 'agreed', agreedAt: 'labels page',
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
      { key: 'public', label: 'Public', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series', column: 'visibility', key: 'public', who: 'rule' },
        ],
      },
      { key: 'staged', label: 'Staged', means: 'Held back until its types are classified', status: 'in_use', agreedAt: 'labels page',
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
      { key: 'open', label: 'Open', means: '', status: 'in_use', agreedAt: 'labels page',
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
      { key: 'parent', label: 'Parent', means: 'The main series a side story belongs to', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_relations', column: 'kind', key: 'parent', who: 'rule' },
        ],
      },
      { key: 'side_story', label: 'Side story', means: 'A side story of its parent', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_relations', column: 'kind', key: 'side_story', who: 'rule' },
        ],
      },
      { key: 'spin_off', label: 'Spin-off', means: 'The same world, another focus', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_relations', column: 'kind', key: 'spin_off', who: 'rule' },
        ],
      },
      { key: 'remake', label: 'Remake', means: '', status: 'in_use', agreedAt: 'labels page',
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
    said: 'Dragon Ball Super only, today. anime_only here is not the anime-only that means filler',
    values: [
      { key: 'both', label: 'Both', means: 'The anime and the manga each tell it', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_arcs', column: 'kind', key: 'shared', who: 'rule' },
        ],
      },
      { key: 'anime_alone', label: 'Anime alone', means: 'Only the anime has it. It is still canon: the anime is one of the two tellings', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_arcs', column: 'kind', key: 'anime_only', who: 'rule' },
        ],
      },
      { key: 'manga_alone', label: 'Manga alone', means: 'Only the manga has it', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'series_arcs', column: 'kind', key: 'manga_only', who: 'rule' },
        ],
      },
      { key: 'from_a_film', label: 'From a film', means: 'The arc retells a film', status: 'in_use', agreedAt: 'labels page',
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
      { key: 'no_manga_version', label: 'No manga version', means: 'The manga does not have this event', status: 'in_use', agreedAt: 'labels page',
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
