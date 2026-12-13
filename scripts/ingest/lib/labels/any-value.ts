// The labels of the block "Any stored value" (RM58 wave 4b stage 1; the words are Sean's,
// settled 2026-12-13 on the labels page and in the calls that followed it).
// One record a question. A word is added, renamed or retired here, in its record;
// labels.test.ts holds the records to the frozen baseline in ./baseline/2026-12-13/.
// Pure: no database import (P2).
import type { LabelQuestion } from './types';

const BLOCK = 'Any stored value';

export const ANY_VALUE: LabelQuestion[] = [
  {
    id: 'source',
    name: 'Source',
    asks: 'Where was it read?',
    block: BLOCK,
    many: 'One or several',
    said: 'Six lists today; "research" is how a value was settled, not where it was read',
    values: [
      { key: 'anime_filler_list', label: 'Anime Filler List', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episodes', column: 'minted_by', key: 'afl', who: 'rule' },
          { table: 'episodes', column: 'minted_by', key: 'stitch', who: 'rule', how: 'Two sources on one row: Anime Filler List for the type, AniList for the seasons its one page was joined from' },
        ],
      },
      { key: 'anime_filler_guide', label: 'Anime Filler Guide', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'afg', who: 'rule', how: 'Certainty: Derived' },
          { table: 'chapter_anchors', column: 'source', key: 'afg-continua', who: 'rule', how: 'One name on screen, two stored: each table is re-derived on its own' },
          { table: 'episodes', column: 'minted_by', key: 'afg', who: 'rule' },
        ],
      },
      { key: 'anilist', label: 'AniList', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episodes', column: 'minted_by', key: 'anilist', who: 'rule' },
          { table: 'watch_order_entries', column: 'origin', key: 'halo', who: 'rule' },
        ],
      },
      { key: 'mangaupdates', label: 'MangaUpdates', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'mu', who: 'rule', how: 'Certainty: Derived' },
        ],
      },
      { key: 'wikipedia', label: 'Wikipedia', means: 'One site, spelled two ways today', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'wiki', who: 'rule', how: 'Certainty: Derived' },
          { table: 'episodes', column: 'minted_by', key: 'wiki', who: 'rule' },
          { table: 'watch_order_entries', column: 'origin', key: 'wiki', who: 'rule' },
          { table: 'volume_boundaries', column: 'source', key: 'wikipedia', who: 'rule' },
        ],
      },
      { key: 'a_fan_wiki', label: 'A fan wiki', means: 'Named: the One Piece Wiki, Narutopedia', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      { key: 'another_site', label: 'Another site', means: 'Kept by its address, with its class in the source register', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
    ],
  },
  {
    id: 'certainty',
    name: 'Certainty',
    asks: 'How settled is it?',
    block: BLOCK,
    many: 'One',
    said: 'manual splits into Researched and Ruled. A lock is not here: it is a fact of the series',
    values: [
      { key: 'derived', label: 'Derived', means: 'Read straight from a source by a script', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'continue_source', key: 'healer', who: 'rule' },
        ],
      },
      { key: 'researched', label: 'Researched', means: 'Settled by reading several sources', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'manual', who: 'rule', how: 'Ruled where one of my rulings maps holds the position. Not counted yet' },
          { table: 'episode_annotations', column: 'origin', key: 'research', who: 'rule' },
          { table: 'chapter_anchors', column: 'continue_source', key: 'manual', who: 'rule', how: 'As on the chapter position. Not counted yet' },
          { table: 'volume_boundaries', column: 'source', key: 'research', who: 'rule' },
        ],
      },
      { key: 'ruled', label: 'Ruled', means: 'Decided by me', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'manual', who: 'rule', how: 'Ruled where one of my rulings maps holds the position. Not counted yet' },
          { table: 'episodes', column: 'minted_by', key: 'manual', who: 'rule', how: 'A list of mine: no source to name' },
          { table: 'episode_annotations', column: 'origin', key: 'ruling', who: 'rule' },
          { table: 'chapter_anchors', column: 'continue_source', key: 'manual', who: 'rule', how: 'As on the chapter position. Not counted yet' },
        ],
      },
    ],
  },
  {
    id: 'confidence',
    name: 'Confidence',
    asks: 'How sure was the research?',
    block: BLOCK,
    many: 'One, on a researched value',
    said: 'Research states it, and no stored value keeps it today',
    values: [
      { key: 'high', label: 'High', means: '', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      { key: 'medium', label: 'Medium', means: '', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
    ],
  },
  {
    id: 'differs_from_its_source',
    name: 'Differs from its source',
    asks: 'Did we correct the source?',
    block: BLOCK,
    many: 'When it applies',
    said: 'Nothing stored today: a corrected value looks like any other',
    values: [
      { key: 'adjusted', label: 'Adjusted', means: 'With what the source said, and why ours differs', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
    ],
  },
  {
    id: 'look_again',
    name: 'Look again',
    asks: 'Was it accepted only for now, and why?',
    block: BLOCK,
    many: 'When it applies',
    said: 'One note today, for one case',
    values: [
      { key: 'look_again', label: 'Look again', means: '', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'unverified', who: 'rule', how: 'With its reason kept' },
        ],
      },
    ],
  },
];
