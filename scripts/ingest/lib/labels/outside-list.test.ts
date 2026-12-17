import { describe, expect, it } from 'vitest';
import { wordsOutsideList } from './outside-list';

describe('wordsOutsideList (RM58 wave 4b stage 1)', () => {
  it('lists nothing for the words the records name', () => {
    expect(wordsOutsideList('episodes', 'type', ['canon', 'mixed', 'filler', 'canon'])).toEqual([]);
    expect(wordsOutsideList('chapter_anchors', 'continue_kind', ['open', 'walk', 'hole', 'post_series', 'parity', null])).toEqual([]);
  });
  it('lists a word no record names, with its rows, most rows first', () => {
    expect(wordsOutsideList('episodes', 'type', ['canon', 'semi-canon', 'semi-canon', 'bonus'])).toEqual([
      { value: 'semi-canon', rows: 2 },
      { value: 'bonus', rows: 1 },
    ]);
  });
  it('reads a word by its column: recap is a format and a note, never a type', () => {
    expect(wordsOutsideList('episodes', 'format', ['recap'])).toEqual([]);
    expect(wordsOutsideList('episode_annotations', 'kind', ['recap'])).toEqual([]);
    expect(wordsOutsideList('episodes', 'type', ['recap'])).toEqual([{ value: 'recap', rows: 1 }]);
  });
  it('lists an empty column only where the records do not say it may be empty', () => {
    expect(wordsOutsideList('episodes', 'format', [null, undefined])).toEqual([]);
    expect(wordsOutsideList('episodes', 'type', [null])).toEqual([{ value: null, rows: 1 }]);
  });
  it('reads a boolean column by its value, and lists nothing for the words of episode_chapters (RM78)', () => {
    expect(wordsOutsideList('episode_chapters', 'reshown', [false, false, true])).toEqual([]);
    expect(wordsOutsideList('episode_chapters', 'source_kind', ['anime_filler_guide', null])).toEqual([]);
    expect(wordsOutsideList('episode_chapters', 'extent', ['whole', 'sliver'])).toEqual([{ value: 'sliver', rows: 1 }]);
  });
  it('lists nothing for the words of episode_chapters_read_from, and a kind outside the thirteen (RM96)', () => {
    expect(wordsOutsideList('episode_chapters_read_from', 'kind', ['licensor', 'stills', 'a_fan_wiki'])).toEqual([]);
    expect(wordsOutsideList('episode_chapters_read_from', 'written_by', ['manual', 'wiki'])).toEqual([]);
    expect(wordsOutsideList('episode_chapters_read_from', 'kind', ['licensor', 'archive', 'archive'])).toEqual([{ value: 'archive', rows: 2 }]);
  });
  it('keeps AniList\'s relation words, joined ones too, and lists one AniList added since', () => {
    expect(wordsOutsideList('watch_order_entries', 'relation', ['SEQUEL', 'ALTERNATIVE/SEQUEL', null])).toEqual([]);
    expect(wordsOutsideList('watch_order_entries', 'relation', ['SAME_UNIVERSE'])).toEqual([{ value: 'SAME_UNIVERSE', rows: 1 }]);
  });
});
