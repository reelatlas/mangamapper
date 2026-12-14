// The labels of the block "A chapter position" (RM58 wave 4b stage 1; the words are Sean's,
// settled 2026-12-13 on the labels page and in the calls that followed it).
// One record a question. A word is added, renamed or retired here, in its record;
// labels.test.ts holds the records to the frozen baseline in ./baseline/2026-12-14-rm79/.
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
      { key: 'mid_chapter', label: 'Mid-chapter', means: 'The episode stopped partway through: start that chapter again', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'continue_kind', key: 'open', who: 'rule' },
        ],
      },
      { key: 'next_chapter', label: 'Next chapter', means: 'The episode ended on a chapter\'s last page', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'continue_kind', key: 'walk', who: 'rule' },
        ],
      },
      { key: 'skipped_chapter', label: 'Skipped chapter', means: 'The anime jumped over a chapter: read it first', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'continue_kind', key: 'hole', who: 'rule' },
        ],
      },
      { key: 'after_the_finale', label: 'After the finale', means: 'The anime is over, and the source goes on from here', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'chapter_anchors', column: 'continue_kind', key: 'post_series', who: 'rule' },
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
