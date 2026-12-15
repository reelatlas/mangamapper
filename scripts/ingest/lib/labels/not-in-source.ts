// The labels of the block "Material that is not in the source" (RM58 wave 4b stage 1; the words are Sean's,
// settled 2026-12-13 on the labels page and in the calls that followed it).
// One record a question. A word is added, renamed or retired here, in its record;
// labels.test.ts holds the records to the frozen baseline in ./baseline/2026-12-15-continue/.
// Pure: no database import (P2).
import type { LabelQuestion } from './types';

const BLOCK = 'Material that is not in the source';

export const NOT_IN_SOURCE: LabelQuestion[] = [
  {
    id: 'accepted_as_canon',
    name: 'Accepted as canon',
    asks: 'Is it accepted as canon though the source does not have it?',
    block: BLOCK,
    many: 'When it applies',
    said: 'One value with who as a sub-value today (adopted, with author, studio or community). "Credited, not canon" has no home today',
    values: [
      { key: 'accepted_by_the_author', label: 'Accepted, by the author', means: 'By a specific act: wrote it, supervised it, declared it, or later put its events in the source. Never a blanket credit', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'adopted', who: 'rule', how: 'Who took it in is stored beside the note today' },
          { table: 'episode_annotations', column: 'basis', key: 'author', who: 'rule', how: 'The same rows as adopted: one value where there are two today' },
        ],
      },
      { key: 'accepted_by_the_studio', label: 'Accepted, by the studio', means: 'The studio\'s own addition, ruled canon. Beastars 44: a bridge the later episodes build on', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'adopted', who: 'rule' },
          { table: 'episode_annotations', column: 'basis', key: 'studio', who: 'rule', how: 'The same row as adopted: one value where there are two today' },
        ],
      },
      { key: 'accepted_by_the_fans', label: 'Accepted, by the fans', means: 'The fans and the later story treat it as having happened. Boruto 221 to 281', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'adopted', who: 'rule' },
          { table: 'episode_annotations', column: 'basis', key: 'community', who: 'rule', how: 'The same rows as adopted: one value where there are two today' },
        ],
      },
      { key: 'credited_not_canon', label: 'Credited, not canon', means: 'The author\'s name is on it and it still does not count. Black Butler 37: the author wrote the script, and it stayed filler', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      { key: 'rejected_later', label: 'Rejected later', means: 'Dropped later, by the source or by a later season. World Trigger 49 to 63: season 2 goes on as if it never happened', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'retconned', who: 'rule' },
        ],
      },
    ],
  },
  {
    id: 'placed_outside_the_story',
    name: 'Placed outside the story',
    asks: 'Who placed a Filler episode outside the story its creators tell?',
    block: BLOCK,
    many: 'When it applies, on an anime-first series',
    said: 'New, from call 8. Nothing stored today',
    values: [
      { key: 'by_the_creator', label: 'By the creator', means: 'The creator says it stands outside the main line. Paranoia Agent 8 to 10', status: 'agreed', agreedAt: 'call 8',
        stored: [],
      },
      { key: 'by_the_studio', label: 'By the studio', means: 'The studio says so', status: 'agreed', agreedAt: 'call 8',
        stored: [],
      },
      { key: 'by_the_fans', label: 'By the fans', means: 'Read as filler by viewers and critics, with nothing from the makers', status: 'agreed', agreedAt: 'call 8',
        stored: [],
      },
    ],
  },
];
