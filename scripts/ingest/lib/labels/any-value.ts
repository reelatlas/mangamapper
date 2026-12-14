// The labels of the block "Any stored value" (RM58 wave 4b stage 1; the words are Sean's,
// settled 2026-12-13 on the labels page and in the calls that followed it).
// One record a question. A word is added, renamed or retired here, in its record;
// labels.test.ts holds the records to the frozen baseline in ./baseline/2026-12-14-rm79/.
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
      { key: 'anime_filler_list', label: 'Anime Filler List', means: 'animefillerlist.com: a fan-kept list of each episode\'s type', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episodes', column: 'minted_by', key: 'afl', who: 'rule' },
          { table: 'episodes', column: 'minted_by', key: 'stitch', who: 'rule', how: 'Two sources on one row: Anime Filler List for the type, AniList for the seasons its one page was joined from' },
        ],
      },
      { key: 'anime_filler_guide', label: 'Anime Filler Guide', means: 'animefillerguide.com: a fan-kept chart of each episode\'s type and chapters', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'afg', who: 'rule', how: 'Certainty: Derived' },
          { table: 'chapter_anchors', column: 'source', key: 'afg-continua', who: 'rule', how: 'One name on screen, two stored: each table is re-derived on its own' },
          { table: 'episodes', column: 'minted_by', key: 'afg', who: 'rule' },
        ],
      },
      { key: 'anilist', label: 'AniList', means: 'anilist.co: the catalog we read titles, formats, dates and relations from', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episodes', column: 'minted_by', key: 'anilist', who: 'rule' },
          { table: 'watch_order_entries', column: 'origin', key: 'halo', who: 'rule', how: 'The row\'s Source is AniList; its Type carries its own Certainty. A value, not a row, says where it came from' },
        ],
      },
      { key: 'mangaupdates', label: 'MangaUpdates', means: 'mangaupdates.com: the catalog we read a source\'s latest chapter from', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'mu', who: 'rule', how: 'Certainty: Derived' },
        ],
      },
      { key: 'wikipedia', label: 'Wikipedia', means: 'One site, spelled two ways today', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episodes', column: 'minted_by', key: 'wiki', who: 'rule' },
          { table: 'watch_order_entries', column: 'origin', key: 'wiki', who: 'rule', how: 'Its source is read from the entry\'s own record, not assumed' },
          { table: 'volume_boundaries', column: 'source', key: 'wikipedia', who: 'rule' },
        ],
      },
      { key: 'a_fan_wiki', label: 'A fan wiki', means: 'Named: the One Piece Wiki, Narutopedia', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'wiki', who: 'rule', how: 'Researched by hand from the Berserk fan wiki. Certainty: Researched' },
        ],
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
      { key: 'derived', label: 'Derived', means: 'Read straight from a source by a script', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      { key: 'worked_out', label: 'Worked out', means: 'Computed by a script from our own stored values', status: 'in_use', agreedAt: 'W5',
        stored: [
          { table: 'chapter_anchors', column: 'continue_source', key: 'healer', who: 'rule' },
        ],
      },
      { key: 'researched', label: 'Researched', means: 'Settled by reading several sources', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'manual', who: 'rule', how: 'Researched, all of them. Ruled is written from here on' },
          { table: 'episode_annotations', column: 'origin', key: 'research', who: 'rule' },
          { table: 'chapter_anchors', column: 'continue_source', key: 'manual', who: 'rule', how: 'Hand-set and frozen: no healer may overwrite it. Not counted yet' },
          { table: 'volume_boundaries', column: 'source', key: 'research', who: 'rule' },
        ],
      },
      { key: 'ruled', label: 'Ruled', means: 'Decided by me', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episodes', column: 'minted_by', key: 'manual', who: 'rule', how: 'Certainty: Ruled, with the source the ruling cites' },
          { table: 'episode_annotations', column: 'origin', key: 'ruling', who: 'rule' },
          { table: 'chapter_anchors', column: 'continue_source', key: 'manual', who: 'rule', how: 'Hand-set and frozen: no healer may overwrite it. Not counted yet' },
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
      { key: 'high', label: 'High', means: '2+ independent sources agree on the exact chapter', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      { key: 'medium', label: 'Medium', means: 'a single strong source, or an arc-span derivation', status: 'agreed', agreedAt: 'labels page',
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
      { key: 'look_again', label: 'Look again', means: 'Accepted for now, with the reason it should be checked again', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'unverified', who: 'rule', how: 'A chapter is in the episode; how much is not known' },
        ],
      },
    ],
  },
];
