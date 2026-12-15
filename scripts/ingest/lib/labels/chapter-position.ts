// The labels of the block "A chapter position" (RM58 wave 4b stage 1; the words are Sean's,
// settled 2026-12-13 on the labels page and in the calls that followed it).
// One record a question. A word is added, renamed or retired here, in its record;
// labels.test.ts holds the records to the frozen baseline in ./baseline/2026-12-15-continue/ (the continue point's
// words of RM58 rows L1 to L9, my calls of 2026-12-13 to 2026-12-15).
// Pure: no database import (P2).
import type { LabelQuestion } from './types';

const BLOCK = 'A chapter position';

export const CHAPTER_POSITION: LabelQuestion[] = [
  {
    id: 'continue_point',
    name: 'Continue point',
    asks: 'Where does the reader pick up the source?',
    block: BLOCK,
    many: 'One',
    said: 'Renamed; no screen reads them yet',
    values: [
      // walk lands on three values, told apart by the two chapter numbers (RM58 L8, L9)
      { key: 'partially_adapted', label: 'Partially adapted', means: 'The episode stopped partway through: start that chapter again', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'continue_kind', key: 'open', who: 'rule' },
          { table: 'chapter_anchors', column: 'continue_kind', key: 'walk', who: 'rule', how: 'The point is the episode\'s last chapter' },
        ],
      },
      { key: 'next_chapter', label: 'Next chapter', means: 'The episode finished its last chapter: start the next one', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'continue_kind', key: 'walk', who: 'rule', how: 'The point is the chapter after the episode\'s last' },
        ],
      },
      { key: 'next_new_chapter', label: 'Next new chapter', means: 'The next chapters were adapted earlier: start at the first one that was not', status: 'in_use', agreedAt: 'RM58',
        stored: [
          { table: 'chapter_anchors', column: 'continue_kind', key: 'walk', who: 'rule', how: 'The point is further on, past chapters an earlier episode adapted' },
        ],
      },
      { key: 'last_episode', label: 'Last episode', means: 'The source goes on past the anime', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'continue_kind', key: 'post_series', who: 'rule' },
        ],
      },
      { key: 'manga_fully_adapted', label: 'Manga fully adapted', means: 'The anime reached the source\'s last chapter and left none out', status: 'agreed', agreedAt: 'RM58',
        stored: [],
      },
      // retired the way parity is (RM58 L3): its stored word kept, so a row that still carries it reads retired; the
      // key is the stored word, as the baseline's Retired row names it
      { key: 'hole', label: 'Skipped chapter', means: 'The anime jumped over a chapter: read it first', status: 'retired', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'continue_kind', key: 'hole', who: 'rule' },
        ],
      },
      { key: 'parity', label: 'parity', means: '', status: 'retired', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'continue_kind', key: 'parity', who: 'fix', how: 'Its healer is written; the dry run comes to me first' },
        ],
      },
    ],
  },
  {
    id: 'source_beyond_the_anime',
    name: 'Source beyond the anime',
    asks: 'Which chapters has the anime not reached?',
    block: BLOCK,
    many: 'Worked out, not stored',
    said: 'Shown today as "manga only" on a series\' page',
    values: [
      { key: 'not_animated_yet', label: 'Not animated yet', means: 'Source chapters after the last one adapted', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
    ],
  },
];
