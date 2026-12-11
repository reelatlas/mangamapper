import { describe, expect, it } from 'vitest';
import { countryName, langOf, originLine } from './origins';

describe('origins (RM59)', () => {
  it('names a country from its code', () => {
    expect(countryName('JP')).toBe('Japan');
    expect(countryName('KR')).toBe('South Korea');
    expect(countryName(null)).toBeNull();
  });
  it('says the source country only where it differs', () => {
    expect(originLine({ originCountry: 'JP', sourceOriginCountry: 'JP' }, 'manga')).toBe('jp');
    expect(originLine({ originCountry: 'JP', sourceOriginCountry: 'KR' }, 'manhwa')).toBe('jp · kr manhwa');
    expect(originLine({ originCountry: 'JP', sourceOriginCountry: null }, 'light_novel')).toBe('jp');
    expect(originLine({ originCountry: null, sourceOriginCountry: null }, null)).toBeNull();
  });
  it('marks the native title\'s language from the anime\'s country', () => {
    expect(langOf('JP')).toBe('ja');
    expect(langOf('CN')).toBe('zh-Hans');
    expect(langOf('KR')).toBe('ko');
    expect(langOf(null)).toBeUndefined();
  });
});
