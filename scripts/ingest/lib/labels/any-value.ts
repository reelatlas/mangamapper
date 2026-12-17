// The labels of the block "Any stored value" (RM58 wave 4b stage 1; the words are Sean's,
// settled 2026-12-13 on the labels page and in the calls that followed it).
// One record a question. A word is added, renamed or retired here, in its record;
// labels.test.ts holds the records to the frozen baseline LABELS_BASELINE names (./index.ts).
// Pure: no database import (P2).
import type { LabelQuestion } from './types';

const BLOCK = 'Any stored value';

export const ANY_VALUE: LabelQuestion[] = [
  {
    // RM80 row 6 (my yes of 2026-12-16): "Source" names only the work an anime adapts; this question is "Read from".
    // Its id follows its name (types.ts); the words stored under it keep their keys
    id: 'read_from',
    name: 'Read from',
    asks: 'Where was it read?',
    block: BLOCK,
    many: 'One or several',
    said: 'Six lists today; "research" is how a value was settled, not where it was read',
    values: [
      { key: 'anime_filler_list', label: 'Anime Filler List', means: 'animefillerlist.com: a fan-kept list of each episode\'s type', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episodes', column: 'minted_by', key: 'afl', who: 'rule' },
          { table: 'episodes', column: 'minted_by', key: 'stitch', who: 'rule', how: 'Two sources on one row: Anime Filler List for the type, AniList for the seasons its one page was joined from' },
          { table: 'episode_chapters', column: 'source_kind', key: 'anime_filler_list', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'anime_filler_list', who: 'rule' },
        ],
      },
      { key: 'anime_filler_guide', label: 'Anime Filler Guide', means: 'animefillerguide.com: a fan-kept chart of each episode\'s type and chapters', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'afg', who: 'rule', how: 'Certainty: Derived' },
          { table: 'chapter_anchors', column: 'source', key: 'afg-continua', who: 'rule', how: 'One name on screen, two stored: each table is re-derived on its own' },
          { table: 'episodes', column: 'minted_by', key: 'afg', who: 'rule' },
          // RM78: episode_chapters.written_by lands where chapter_anchors.source lands the same word
          { table: 'episode_chapters', column: 'written_by', key: 'afg', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'written_by', key: 'afg', who: 'rule' },
          { table: 'episode_chapters', column: 'written_by', key: 'afg-continua', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'written_by', key: 'afg-continua', who: 'rule' },
          { table: 'episode_chapters', column: 'source_kind', key: 'anime_filler_guide', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'anime_filler_guide', who: 'rule' },
        ],
      },
      { key: 'anilist', label: 'AniList', means: 'anilist.co: the catalog we read titles, formats, dates and relations from', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episodes', column: 'minted_by', key: 'anilist', who: 'rule' },
          { table: 'watch_order_entries', column: 'origin', key: 'halo', who: 'rule', how: 'The row is read from AniList; its Type carries its own Certainty. A value, not a row, says where it came from' },
          { table: 'episode_chapters', column: 'source_kind', key: 'anilist', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'anilist', who: 'rule' },
        ],
      },
      { key: 'mangaupdates', label: 'MangaUpdates', means: 'mangaupdates.com: the catalog we read a source\'s latest chapter from', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'mu', who: 'rule', how: 'Certainty: Derived' },
          { table: 'episode_chapters', column: 'written_by', key: 'mu', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'written_by', key: 'mu', who: 'rule' },
          { table: 'episode_chapters', column: 'source_kind', key: 'mangaupdates', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'mangaupdates', who: 'rule' },
        ],
      },
      { key: 'wikipedia', label: 'Wikipedia', means: 'One site, spelled two ways today', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episodes', column: 'minted_by', key: 'wiki', who: 'rule' },
          { table: 'watch_order_entries', column: 'origin', key: 'wiki', who: 'rule', how: 'Its source is read from the entry\'s own record, not assumed' },
          { table: 'volume_boundaries', column: 'source', key: 'wikipedia', who: 'rule' },
          { table: 'episode_chapters', column: 'source_kind', key: 'wikipedia', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'wikipedia', who: 'rule' },
        ],
      },
      { key: 'a_fan_wiki', label: 'A fan wiki', means: 'Named: the One Piece Wiki, Narutopedia', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'wiki', who: 'rule', how: 'Researched by hand from the Berserk fan wiki. Certainty: Researched' },
          { table: 'episode_chapters', column: 'written_by', key: 'wiki', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'written_by', key: 'wiki', who: 'rule' },
          { table: 'episode_chapters', column: 'source_kind', key: 'a_fan_wiki', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'a_fan_wiki', who: 'rule' },
        ],
      },
      { key: 'another_site', label: 'Another site', means: 'Kept by its address, with its class in the source register', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_chapters', column: 'source_kind', key: 'another_site', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'another_site', who: 'rule' },
        ],
      },
      // RM78 (DESIGN §3; my ruling of 2026-12-14 that scan readers are a source): after the seven, as lib/episode-chapters.ts lists it
      { key: 'scan_reader', label: 'Scan reader', means: 'A scanned copy of the source, read to check a page', status: 'in_use', agreedAt: 'RM78',
        stored: [
          { table: 'episode_chapters', column: 'source_kind', key: 'scan_reader', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'scan_reader', who: 'rule' },
        ],
      },
      // RM96 (my rulings of 2026-12-17, calls 76, 77 and 80): five more places a researched fact is read, last, as
      // lib/episode-chapters.ts lists them; an archive's copy is not one (it is `archived` beside the kind). In use, not
      // agreed: a value with a stored word is in use (labels.test.ts), as Scan reader has been at no row since RM78
      { key: 'licensor', label: 'Licensor', means: 'The maker\'s, a broadcaster\'s, a publisher\'s or a streaming service\'s own page', status: 'in_use', agreedAt: 'RM96',
        stored: [
          { table: 'episode_chapters', column: 'source_kind', key: 'licensor', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'licensor', who: 'rule' },
        ],
      },
      { key: 'episode_writeup', label: 'Episode writeup', means: 'A review or a recap of an episode', status: 'in_use', agreedAt: 'RM96',
        stored: [
          { table: 'episode_chapters', column: 'source_kind', key: 'episode_writeup', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'episode_writeup', who: 'rule' },
        ],
      },
      { key: 'subtitle_track', label: 'Subtitle track', means: 'A timed subtitle track', status: 'in_use', agreedAt: 'RM96',
        stored: [
          { table: 'episode_chapters', column: 'source_kind', key: 'subtitle_track', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'subtitle_track', who: 'rule' },
        ],
      },
      { key: 'my_viewing', label: 'My viewing', means: 'My own viewing of the episode', status: 'in_use', agreedAt: 'RM96',
        stored: [
          { table: 'episode_chapters', column: 'source_kind', key: 'my_viewing', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'my_viewing', who: 'rule' },
        ],
      },
      { key: 'stills', label: 'Stills', means: 'Stills of a named window of an episode', status: 'in_use', agreedAt: 'RM96',
        stored: [
          { table: 'episode_chapters', column: 'source_kind', key: 'stills', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'kind', key: 'stills', who: 'rule' },
        ],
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
          { table: 'episode_chapters', column: 'certainty', key: 'derived', who: 'rule' },
        ],
      },
      { key: 'best_estimate', label: 'Best estimate', means: 'Inferred by our own rule from what is stored; no source says it. Replaced when research reaches it', status: 'in_use', agreedAt: 'W5',
        stored: [
          { table: 'chapter_anchors', column: 'continue_source', key: 'healer', who: 'rule' },
          { table: 'episode_chapters', column: 'certainty', key: 'worked_out', who: 'rule' },
        ],
      },
      { key: 'researched', label: 'Researched', means: 'Settled by reading several sources', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'source', key: 'manual', who: 'rule', how: 'Researched, all of them. Ruled is written from here on' },
          { table: 'episode_annotations', column: 'origin', key: 'research', who: 'rule' },
          { table: 'chapter_anchors', column: 'continue_source', key: 'manual', who: 'rule', how: 'Hand-set and frozen: no healer may overwrite it' },
          { table: 'volume_boundaries', column: 'source', key: 'research', who: 'rule' },
          { table: 'episode_chapters', column: 'written_by', key: 'manual', who: 'rule' },
          { table: 'episode_chapters_read_from', column: 'written_by', key: 'manual', who: 'rule' },
          { table: 'episode_chapters', column: 'certainty', key: 'researched', who: 'rule' },
        ],
      },
      { key: 'ruled', label: 'Ruled', means: 'Decided by me', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episodes', column: 'minted_by', key: 'manual', who: 'rule', how: 'Certainty: Ruled, with the source the ruling cites' },
          { table: 'episode_annotations', column: 'origin', key: 'ruling', who: 'rule' },
          { table: 'chapter_anchors', column: 'continue_source', key: 'manual', who: 'rule', how: 'Hand-set and frozen: no healer may overwrite it' },
          { table: 'episode_chapters', column: 'certainty', key: 'ruled', who: 'rule' },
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
