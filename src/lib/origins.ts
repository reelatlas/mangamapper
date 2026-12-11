// RM59 (my yes, 2026-12-10): a series' origins in words, and the language its native title is written in. The
// countries are stored as ISO 3166-1 alpha-2 codes (series.origin_country, source_origin_country); the browser's own
// Intl.DisplayNames names them, so no table of countries is kept here.
import type { AnimeSeries } from '@/types/anime';

const regions = typeof Intl !== 'undefined' && 'DisplayNames' in Intl ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;

/** A country's name from its code ("KR" → "South Korea"); the code itself where the browser has no name. */
export const countryName = (code: string | null | undefined) => (code ? (regions?.of(code) ?? code) : null);

// the language a native title is written in, from the anime's country, so the browser picks the right font for its
// characters: Chinese and Japanese share many and draw some differently (RM59, the fonts for every native script)
const LANG: Record<string, string> = { JP: 'ja', KR: 'ko', CN: 'zh-Hans', TW: 'zh-Hant', HK: 'zh-Hant' };
export const langOf = (code: string | null | undefined) => (code ? LANG[code] : undefined);

const SOURCE_WORD: Record<string, string> = {
  manga: 'manga',
  manhwa: 'manhwa',
  manhua: 'manhua',
  webtoon: 'webtoon',
  light_novel: 'light novel',
  visual_novel: 'visual novel',
  video_game: 'game',
};

/**
 * The card's origin: the anime's country as its code in lower case ("jp"), and the source's where it differs ("jp ·
 * kr manhwa"); my words of 2026-12-10: "so when they differ its known", then "do the abbreviation ... so jp ... kr ...
 * cn ... us", lower case; null with no country stored (P6).
 */
export const originLine = (
  s: Pick<AnimeSeries, 'originCountry' | 'sourceOriginCountry'>,
  sourceType: string | null | undefined,
) => {
  const anime = s.originCountry?.toLowerCase();
  if (!anime) return null;
  const source = s.sourceOriginCountry?.toLowerCase();
  if (!source || source === anime) return anime;
  return `${anime} · ${source} ${(sourceType && SOURCE_WORD[sourceType]) || 'source'}`;
};
