// RM59 — namesAndOrigins, pure
import { describe, expect, it } from 'vitest';
import { namesAndOrigins, shortNamesOf } from './names';

const media = (over: Record<string, unknown> = {}) =>
  ({
    title: { romaji: 'Shingeki no Kyojin', english: 'Attack on Titan', native: '進撃の巨人' },
    countryOfOrigin: 'JP',
    relations: { edges: [{ relationType: 'ADAPTATION', node: { id: 53390, countryOfOrigin: 'JP' } }, { relationType: 'SIDE_STORY', node: { id: 99, countryOfOrigin: 'KR' } }] },
    ...over,
  }) as never;

describe('namesAndOrigins (RM59)', () => {
  it('takes the romanized title and the anime\'s country', () => {
    expect(namesAndOrigins(media(), 53390)).toEqual({ title_romanized: 'Shingeki no Kyojin', origin_country: 'JP', source_origin_country: 'JP' });
  });
  it('reads the source country from the linked manga\'s node, never another relation', () => {
    expect(namesAndOrigins(media(), 99).source_origin_country).toBe('KR');
    expect(namesAndOrigins(media(), null).source_origin_country).toBeNull();
    expect(namesAndOrigins(media(), 12345).source_origin_country).toBeNull(); // a link the media does not list
  });
  it('stores no country that is not an ISO code, and no blank romanized title (P6)', () => {
    const odd = namesAndOrigins(media({ countryOfOrigin: 'Japan', title: { romaji: '  ', english: null, native: null } }), null);
    expect(odd).toEqual({ title_romanized: null, origin_country: null, source_origin_country: null });
  });
});

describe('shortNamesOf (RM60)', () => {
  it('keeps the synonyms of two to six letters or digits, once each, in order', () => {
    expect(shortNamesOf(['Jujutsu Kaisen Season 2', 'JJK', 'jjk', 'JJK2', '呪術廻戦', 'J', 'Re:Zero', 'TooLongName'])).toEqual(['JJK', 'JJK2']);
    expect(shortNamesOf(['HxH', 'SnK', 'AoT'])).toEqual(['HxH', 'SnK', 'AoT']);
    expect(shortNamesOf(null)).toEqual([]);
  });
});
