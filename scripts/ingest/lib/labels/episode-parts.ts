// The labels of the block "Each part of an episode" (RM58 wave 4b stage 1; the words are Sean's,
// settled 2026-12-13 on the labels page and in the calls that followed it).
// One record a question. A word is added, renamed or retired here, in its record;
// labels.test.ts holds the records to the frozen baseline LABELS_BASELINE names (./index.ts).
// Pure: no database import (P2).
import type { LabelQuestion } from './types';

const BLOCK = 'Each part of an episode';

export const EPISODE_PARTS: LabelQuestion[] = [
  {
    id: 'from',
    name: 'From',
    asks: 'Where does the material come from?',
    block: BLOCK,
    many: 'One',
    said: 'Three notes today; the rest is unsaid',
    values: [
      { key: 'the_source', label: 'The source', means: 'The manga or novel the series adapts', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      { key: 'same_story_other_series', label: 'Same story, other series', means: 'Another manga on this series\' reading chain, as my chain map names it', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'chain_source', who: 'rule' },
        ],
      },
      { key: 'another_work', label: 'Another work', means: 'A different work, with two sub-values: its name, and its medium (a novel, a game, a film)', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'side_source', who: 'look', how: 'The work\'s name and medium are in the note\'s words, not stored apart' },
        ],
      },
      { key: 'the_author_unpublished', label: 'The author, unpublished', means: 'Written by the source\'s author, in no published book', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      { key: 'added_by_the_studio', label: 'Added by the studio', means: 'Not in the source: made by the studio', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      { key: 'recap_of_earlier_episodes', label: 'Recap of earlier episodes', means: 'Footage or events already shown', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'recap', who: 'rule', how: 'Each is also read once: is the whole episode a recap' },
          { table: 'episode_annotations', column: 'kind', key: 'divergence', who: 'look', how: 'A recap inside a canon or mixed episode' },
        ],
      },
    ],
  },
  {
    id: 'adapted',
    name: 'Adapted',
    asks: 'Is this where that material is adapted?',
    block: BLOCK,
    many: 'One',
    said: 'Nothing stored today. My rulings say sole adaptation and duplicate',
    values: [
      { key: 'only_here', label: 'Only here', means: 'No other episode adapts it', status: 'agreed', agreedAt: 'labels page',
        stored: [],
        ruled: [{ word: 'sole adaptation', who: 'look' }],
      },
      { key: 'also_elsewhere', label: 'Also elsewhere', means: 'Another episode adapts it too: this is a repeat or a preview', status: 'agreed', agreedAt: 'labels page',
        stored: [],
        ruled: [{ word: 'weightless', who: 'look', how: 'Or From: Recap of earlier episodes, ruling by ruling' }],
      },
    ],
  },
  {
    id: 'affects_the_type',
    name: 'Affects the type',
    asks: 'Is the part enough to change the episode\'s type?',
    block: BLOCK,
    many: 'Worked out, not stored',
    said: 'Worked out from Adapted and Story weight. My rulings say significant, sliver and weightless',
    values: [
      { key: 'yes', label: 'Yes', means: 'Adapted only here, and the story moves in it', status: 'agreed', agreedAt: 'labels page',
        stored: [],
        ruled: [{ word: 'significant', who: 'look', how: 'Worked out, once Adapted and Story weight are recorded' }],
      },
      { key: 'no', label: 'No', means: 'A glimpse or a repeat: noted, and the type ignores it', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
    ],
  },
  {
    id: 'treated',
    name: 'Treated',
    asks: 'How is the material handled?',
    block: BLOCK,
    many: 'Any number',
    said: 'divergence splits into Minor changes and Different events; a recap inside an episode lands on Recap of earlier episodes',
    values: [
      { key: 'as_written', label: 'As written', means: 'Follows the chapter as it is', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      // RM78 call 1 (2026-12-15)
      { key: 'whole_chapter', label: 'Whole chapter', means: 'The episode adapts the whole chapter: shown as the bare number, never as a tag', status: 'in_use', agreedAt: 'RM78',
        stored: [
          { table: 'episode_chapters', column: 'extent', key: 'whole', who: 'rule' },
        ],
      },
      // RM78 step 4 (my ruling of 2026-12-20, RULES.md line 23): episode_chapters.placement says whether a piece is in the
      // source's order, apart from its extent (20261220200000). out_of_order lands here, where rearranged does: one idea,
      // one name; in_order is the value after it; nothing set (not read yet) is left empty (outside.ts)
      { key: 'out_of_order', label: 'Out of order', means: 'The source\'s events in another order', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'rearranged', who: 'rule' },
          { table: 'episode_chapters', column: 'placement', key: 'out_of_order', who: 'rule' },
        ],
      },
      { key: 'in_order', label: 'In order', means: 'The source\'s events in the order the source tells them', status: 'in_use', agreedAt: 'RM78',
        stored: [
          { table: 'episode_chapters', column: 'placement', key: 'in_order', who: 'rule' },
        ],
      },
      { key: 'shortened', label: 'Shortened', means: 'Chapters cut down', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'abridged', who: 'rule' },
          { table: 'episode_chapters', column: 'extent', key: 'shortened', who: 'rule' },
        ],
      },
      { key: 'partially_adapted', label: 'Partially adapted', means: 'Only part of the chapter, or of the chapters, it covers', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'partial', who: 'rule' },
          { table: 'episode_chapters', column: 'extent', key: 'partially_adapted', who: 'rule' },
        ],
      },
      // RM78 call 2 (2026-12-15); retired 2026-12-20 (RM101, my call 5 of RM81 wave 2): START and END are decided by story
      // order and a first showing, never by pages, so a part is a part at any size. Its stored word kept, as hole's is, so a
      // row that still carried it would read retired; 20261220100000 moved its 512 rows to partially_adapted
      { key: 'few_pages', label: 'A few pages', means: 'Five pages or fewer at an episode\'s edge, owned by the neighboring episode', status: 'retired', agreedAt: 'RM78',
        stored: [
          { table: 'episode_chapters', column: 'extent', key: 'few_pages', who: 'rule' },
        ],
        note: 'A10 and A47 ruled again 2026-12-20: no page count decides an edge',
      },
      { key: 'minor_changes', label: 'Minor changes', means: 'The same events, with small differences in staging or detail', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'divergence', who: 'look', how: '430 on a canon episode, 282 on a filler one, 133 on a mixed one. The type alone cannot say which (of all 845 notes; the 3 that record a recap are among them)' },
        ],
      },
      { key: 'different_events', label: 'Different events', means: 'What happens is not what the source has', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'divergence', who: 'look', how: '430 on a canon episode, 282 on a filler one, 133 on a mixed one. The type alone cannot say which (of all 845 notes; the 3 that record a recap are among them)' },
        ],
      },
      { key: 'loosely_follows', label: 'Loosely follows', means: 'Echoes the arc\'s shape, a beat or an outcome, and adapts no scene', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'loose_parallel', who: 'rule' },
        ],
      },
      { key: 'moved_scene', label: 'Moved scene', means: 'A scene or a bonus chapter from elsewhere in the source, placed here', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'graft', who: 'rule' },
          { table: 'episode_chapters', column: 'extent', key: 'moved_scene', who: 'rule' },
        ],
      },
      // RM78 call 3 (2026-12-15). reshown is a boolean column: its true is read as the text 'true' (index.ts#resolveStored);
      // its false says nothing and is left empty (outside.ts)
      { key: 're_shown', label: 'Re-shown', means: 'Shown before, and shown again here: first adapted in an earlier episode', status: 'in_use', agreedAt: 'RM78',
        stored: [
          { table: 'episode_chapters', column: 'reshown', key: 'true', who: 'rule' },
        ],
      },
    ],
  },
  {
    id: 'story_weight',
    name: 'Story weight',
    asks: 'What is it to the story?',
    block: BLOCK,
    many: 'One',
    said: 'One note today. My rulings say load-bearing',
    values: [
      { key: 'turning_point', label: 'Turning point', means: 'The story turns on it: a death, a reveal, an arc\'s end', status: 'agreed', agreedAt: 'labels page',
        stored: [],
        ruled: [{ word: 'load-bearing', who: 'look' }],
      },
      { key: 'main_story', label: 'Main story', means: 'Ordinary main-story material', status: 'agreed', agreedAt: 'labels page',
        stored: [],
      },
      { key: 'side_story', label: 'Side story', means: 'From the source, outside the main line: a one-shot, an extra chapter', status: 'in_use', agreedAt: 'labels page',
        stored: [
          { table: 'episode_annotations', column: 'kind', key: 'side_story', who: 'rule', how: 'Moves from a note to its own answer' },
        ],
      },
      // RM101 (2026-12-20, my yes): stored on the row (20261220100000); it never sets START or END. Its meaning ruled again the
      // same day (the twelfth sitting, FINDINGS ▸ Thirteenth pass, call 1): brief AND carrying no story; a first showing that
      // carries the story is a part at any size, and a replay by the next episode does not make a glimpse
      { key: 'glimpse', label: 'Glimpse', means: 'A brief first showing (about a page, a few seconds, a line) that does not carry the story: noted, not adapted, and it never sets an episode\'s START or END', status: 'in_use', agreedAt: 'RM101',
        stored: [
          { table: 'episode_chapters', column: 'story_weight', key: 'glimpse', who: 'rule' },
        ],
      },
    ],
  },
];
