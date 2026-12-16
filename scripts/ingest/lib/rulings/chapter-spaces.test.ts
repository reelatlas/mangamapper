// N35 sourceShifts — a source's chapter numbers converted into the ruled (printed) space (2026-09-02, the Dai case)
import { describe, expect, it } from 'vitest';
import { CHAPTER_SPACE_OVERRIDES, ENTRIES, ruledChapterSpace, toRuledChapter } from './chapter-spaces';

// RM82 wave 2 (Sean 2026-12-16, calls 16, 18 and 19): each total as ruled, chapters only (volumes stay AniList's).
// A wrong number, a dropped entry or a stray volumes key fails here.
const WAVE2: Record<string, number> = {
  'you-and-i-are-polar-opposites': 65, relife: 222, 'elfen-lied': 107, 'attack-on-titan': 139, 'my-dress-up-darling': 115,
  'soul-eater': 113, 'akame-ga-kill': 78, 'food-wars': 315, 'vinland-saga': 220, 'oshi-no-ko': 166,
  'demon-slayer-kimetsu-no-yaiba': 205, 'a-certain-scientific-railgun': 170, 'twin-star-exorcists': 134, 'to-love-ru': 162,
  'call-of-the-night': 200, 'my-hero-academia-vigilantes': 126, 'jujutsu-kaisen': 271, claymore: 155,
  'boruto-naruto-next-generations': 80, 'fairy-tail': 545, 'undead-unluck': 239, 'boarding-school-juliet': 119,
  'chrono-crusade': 56, 'prison-school': 277, 'blade-of-the-immortal-ona': 206, 'yu-yu-hakusho-ghostfiles': 175,
  'rave-master': 296, 'zatch-bell': 323, hellsing: 89, 'deadman-wonderland': 57,
  // the scope rulings (call 18) and Kamisama Kiss (call 19)
  'komi-cant-communicate': 500, 'dr-stone': 232, beelzebub: 240, 'shugo-chara': 48, 'kamisama-kiss': 149,
};

describe('RM82 wave 2 totals (N35, read as N36)', () => {
  it('holds all 35 rulings', () => expect(Object.keys(WAVE2)).toHaveLength(35));
  it.each(Object.entries(WAVE2))('%s is ruled at %i chapters, with no volumes of its own', (id, chapters) => {
    expect(CHAPTER_SPACE_OVERRIDES[id]).toEqual({ chapters });
    expect(ruledChapterSpace(id, { total_chapters: 999, total_volumes: 7 })).toEqual({ total_chapters: chapters, total_volumes: 7 });
  });
  it('each wave-2 entry is ruled by Sean on 2026-12-16 under N35 and cites its verdict file', () => {
    for (const id of Object.keys(WAVE2)) {
      const e = ENTRIES.find((x) => x.seriesId === id)!;
      expect([e.ruleId, e.ruledBy, e.ruledOn]).toEqual(['N35', 'Sean', '2026-12-16']);
      expect(e.cite?.[0]).toBe(`docs/restructure/2026-12-15-rm82/wave2/${id}-total.json`);
    }
  });
});

it('ENTRIES holds each series once (toRecord keeps the last, so a second entry would silently win)', () => {
  const ids = ENTRIES.map((e) => e.seriesId);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
});

describe('toRuledChapter (N35 sourceShifts)', () => {
  it('dai: the 349-slot list numbers (en-WP / MU / AniList) are printed + 1 from 123', () => {
    expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'wikipedia', 122)).toBe(121); // the removed slot: an END resolves to the last printed chapter
    expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'wikipedia', 123)).toBe(122);
    expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'mu', 349)).toBe(348);
    expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'afg', 200)).toBe(199);
  });
  it('dai: the fandom has NO ruled shift (wave 13\'s inferred from-208 window was refuted by wave 14 B — the title test)', () => {
    expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'fandom', 206)).toBe(206);
    expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'fandom', 208)).toBe(208);
    expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'fandom', 221)).toBe(221);
  });
  it('identity for a series with no ruled shift, and for null', () => {
    expect(toRuledChapter('orange', 'mu', 22)).toBe(22);
    expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'mu', null)).toBeNull();
  });
});

it('N35 sourceShifts: a list number ON a removed slot resolves by role — the last printed chapter as an END, the next as a START (dai list 122 = the unnumbered 番外編)', () => {
  expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'wikipedia', 122)).toBe(121);
  expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'wikipedia', 122, 'end')).toBe(121);
  expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'wikipedia', 122, 'start')).toBe(122);
  expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'wikipedia', 121, 'start')).toBe(121);
  expect(toRuledChapter('dragon-quest-the-adventure-of-dai', 'wikipedia', 123, 'start')).toBe(122);
});
