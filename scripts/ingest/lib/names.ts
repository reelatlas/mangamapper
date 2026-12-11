// RM59 (my yes, 2026-12-10): a series' romanized title and both its origins, under source-neutral names (RM58, my
// note the same day: "a similar shape or function that allows us to pull it into our UI in a very consistent way
// where it kind of normalizes all the data we have"). One derivation, used by every writer of a series row
// (resolve.ts, chain.ts) and re-applied from staging by heal-names-origins.ts (P2); the audit's names_origins_drift
// compares a stored row with it (P5).
import type { AniListMedia } from './anilist';

/** ISO 3166-1 alpha-2: two capitals. Anything else is no country (P6: an honest null, never a guess). */
const ISO_COUNTRY = /^[A-Z]{2}$/;
const country = (c: string | null | undefined) => (c && ISO_COUNTRY.test(c) ? c : null);

export interface NamesAndOrigins {
  /** The title in Latin letters (romaji for Japanese, pinyin for Chinese): AniList's title.romaji. */
  title_romanized: string | null;
  /** The anime's country of origin. */
  origin_country: string | null;
  /** The source work's country of origin: the linked manga's (a manga, a manhwa); null with no linked manga. */
  source_origin_country: string | null;
}

/**
 * The three values for a series, from its AniList media and the AniList id of the manga it is linked to (the stored
 * `manga_anilist_id`), whose node is read from the media's own related works.
 */
export function namesAndOrigins(
  media: Pick<AniListMedia, 'title' | 'countryOfOrigin' | 'relations'>,
  mangaAnilistId: number | null | undefined,
): NamesAndOrigins {
  const node = mangaAnilistId == null ? undefined : media.relations?.edges?.find((e) => e.node.id === mangaAnilistId)?.node;
  return {
    title_romanized: media.title.romaji?.trim() || null,
    origin_country: country(media.countryOfOrigin),
    source_origin_country: country(node?.countryOfOrigin),
  };
}

/**
 * The short forms fans use for a series (RM60, my yes of 2026-12-10): the synonyms that are two to six letters or
 * digits and nothing else ("JJK", "HxH", "SnK", "OPM2"), in their order, once each, case aside. The one formula every
 * source's synonyms pass through, so a source added later feeds the same field the same way (RM58). The search reads
 * them as abbreviations; the initials of a title's words need no list and match as typed.
 */
export function shortNamesOf(synonyms: readonly (string | null | undefined)[] | null | undefined): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of synonyms ?? []) {
    const n = raw?.trim();
    if (!n || !/^[A-Za-z0-9]{2,6}$/.test(n) || seen.has(n.toLowerCase())) continue;
    seen.add(n.toLowerCase());
    out.push(n);
  }
  return out;
}
