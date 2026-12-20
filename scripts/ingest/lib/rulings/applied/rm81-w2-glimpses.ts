// Applied rulings — RM81, after wave 2: Demon Slayer's three closing glimpses (P10; my call 3 of the Twelfth pass,
// answered 2026-12-20, the twelfth sitting; docs/FINDINGS.md ▸ Thirteenth pass; docs/changelog.md §12.204). Each entry
// overtakes the wave-2 entry for its episode in applied/rm81-w2.ts, marked there in place. The package:
// research/rm81/rulings-w2-demon-slayer-glimpses.ts (8b2989bf7683). A position's value holds its edges, list, volume
// and tier, and the chapter stored as a glimpse on its row; its continue is the healer's (C2).
// A record, read by docs/rulings.md, never a lookup.
import type { RulingEntry } from '../types';

export const ENTRIES: RulingEntry[] = [
  {
    seriesId: "demon-slayer-kimetsu-no-yaiba",
    ruleId: "A47",
    value: {"episode":31,"type":"canon","anchor":{"episode":31,"chapter":61,"start_chapter":60,"chapters_adapted":"60, 61, 62 (p.1-2)","volume":null,"source":"manual"},"glimpse":62},
    reason:
      "Ep 31 closes on ch 62's p.1-2: the title page and Enmu's scream, ten seconds before the credits; ep 32 replays it and adapts the chapter from p.3. The piece is a glimpse on its row, and the storyline leaves off in ch 61: END 62 -> 61. A glimpse is a brief first showing that does not carry the story (my ruling of 2026-12-20, the twelfth sitting): it is noted on its row, it is not adapted there, and it never sets an END (A47). The research weighed the piece so (a sliver, in its word); wave 2's package had kept the END on it by the letter of 'any size'. programming-cafe's row ends on the same chapter.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-20',
    cite: [
      "scripts/ingest/research/rm81/out/demon-slayer-kimetsu-no-yaiba-held.json",
      "scripts/ingest/research/rm81/verify/held-three.md",
      "scripts/ingest/research/rm81/rulings-w2-demon-slayer-glimpses.ts",
      "https://kimetsu-no-yaiba.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Episode_31",
      "https://kimetsu-no-yaiba.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Episode_32",
      "https://kimetsu-no-yaiba.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Chapter_62",
      "https://programming-cafe.com/amazon/primevideo/anime/anicomi-kimetsu-list/",
    ],
    supersedes: "applied/rm81-w2.ts A47: ep 31 END 62 (2026-12-20, wave 2), marked OVERTAKEN in place",
  },
  {
    seriesId: "demon-slayer-kimetsu-no-yaiba",
    ruleId: "A47",
    value: {"episode":32,"type":"canon","anchor":{"episode":32,"chapter":63,"start_chapter":62,"chapters_adapted":"62 (p.3-19), 63, 64 (p.1-2; the half-minute after the credits plays p.3's calls and the vow of a later page, which ep 33 adapts)","volume":null,"source":"manual"},"glimpse":64},
    reason:
      "Ep 32 closes on ch 64's p.1-2: Akaza's \"Don't die yet, Kyojuro\" and the wounded Kyojuro, just before the credits; ep 33 replays them and finishes the chapter from p.3. The piece is a glimpse on its row, and the storyline leaves off in ch 63: END 64 -> 63. Of the three it is the one whose pages hold a reveal, named to me in the report and mine to reverse. A glimpse is a brief first showing that does not carry the story (my ruling of 2026-12-20, the twelfth sitting): it is noted on its row, it is not adapted there, and it never sets an END (A47). The research weighed the piece so (a sliver, in its word); wave 2's package had kept the END on it by the letter of 'any size'. programming-cafe's row ends on the same chapter.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-20',
    cite: [
      "scripts/ingest/research/rm81/out/demon-slayer-kimetsu-no-yaiba-held.json",
      "scripts/ingest/research/rm81/verify/held-three.md",
      "scripts/ingest/research/rm81/rulings-w2-demon-slayer-glimpses.ts",
      "https://kimetsu-no-yaiba.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Episode_32",
      "https://kimetsu-no-yaiba.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Episode_33",
      "https://kimetsu-no-yaiba.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Chapter_64",
      "https://programming-cafe.com/amazon/primevideo/anime/anicomi-kimetsu-list/",
    ],
    supersedes: "applied/rm81-w2.ts A47: ep 32 END 64 (2026-12-20, wave 2), marked OVERTAKEN in place",
  },
  {
    seriesId: "demon-slayer-kimetsu-no-yaiba",
    ruleId: "A47",
    value: {"episode":45,"type":"canon","anchor":{"episode":45,"chapter":101,"start_chapter":98,"chapters_adapted":"98, 99, 100, 101, 102 (p.1-2)","volume":null,"source":"manual"},"glimpse":102},
    reason:
      "Ep 45 closes on ch 102's p.1-2: the title page and the boy refusing Muichiro the key, about thirty seconds before the credits; ep 46 replays the refusal and adapts the chapter. The piece is a glimpse on its row, and the storyline leaves off in ch 101: END 102 -> 101. A glimpse is a brief first showing that does not carry the story (my ruling of 2026-12-20, the twelfth sitting): it is noted on its row, it is not adapted there, and it never sets an END (A47). The research weighed the piece so (a sliver, in its word); wave 2's package had kept the END on it by the letter of 'any size'. programming-cafe's row ends on the same chapter.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-20',
    cite: [
      "scripts/ingest/research/rm81/out/demon-slayer-kimetsu-no-yaiba-held.json",
      "scripts/ingest/research/rm81/verify/held-three.md",
      "scripts/ingest/research/rm81/rulings-w2-demon-slayer-glimpses.ts",
      "https://kimetsu-no-yaiba.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Episode_45",
      "https://kimetsu-no-yaiba.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Episode_46",
      "https://kimetsu-no-yaiba.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Chapter_102",
      "https://programming-cafe.com/amazon/primevideo/anime/anicomi-kimetsu-list/",
    ],
    supersedes: "applied/rm81-w2.ts A47: ep 45 END 102 (2026-12-20, wave 2), marked OVERTAKEN in place",
  },
];
