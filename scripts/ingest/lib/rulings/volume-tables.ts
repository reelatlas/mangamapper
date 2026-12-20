// RESEARCHED VOLUME TABLES — V6's research tier (RM99 call 6, Sean's yes of 2026-12-19, docs/FINDINGS.md ▸ Eleventh pass).
// Volumes came only from Wikipedia's chapter lists (volumes-backfill.ts), so a manga with no list had no volume table and
// its positions lost their volume (Soul Eater Not!'s episode 12 lost its stored "vol 5" in the apply of §12.194). A
// manga's table ruled from research (the publisher's contents, two lineages) is an entry here, keyed 'manga:<anilistId>'
// as a manga-keyed ruling is (types.ts), and lands as `volume_boundaries` rows of source `research` through the one
// writer, lib/volume-research-write.ts (P2, P10): the table is checked there before it is planned (V1 starts that
// rise, V9 a volume ending where the next begins, a closed manga's last volume ending at its N35 total).
//
// A volume's chapters are in the manga's ruled space (N35), its own printed numbering; `end` null is an open final
// volume (V9), allowed only while the manga runs. Pure (no db import).
//
// A WHOLE TABLE or A PATCH, told apart by one field of the value, `patch` (my call 5 of RM81 wave 1, 2026-12-20):
// - no `patch` field: a WHOLE TABLE, every volume of the manga from v1 with none skipped. The manga holds no row of
//   another source (a Wikipedia row refuses it: a ruled table does not replace a page's table).
// - `patch: true`: a PATCH, only some volumes of the manga, from any volume, numbers that may skip. It stands beside
//   the manga's Wikipedia rows (or an AFG continua row) or with no row around it (a partial table alone), the pattern
//   lib/anchors.ts#boundariesBesideHeld gives the continua (V7): each source holds its own volumes, and neither writer
//   deletes the other's rows. A patch names no volume a Wikipedia row holds (the pair is refused, named), and its
//   volumes are checked against the manga's other stored rows: their starts rise (V1), each ends where the next named
//   or stored volume begins (V9), and the N35 total is read only when the patch names the manga's last volume (no
//   stored row of a higher volume).
import { toRecord, type RulingEntry } from './types';

export type RuledVolume = { volume: number; start: number; end: number | null };
/** `patch: true` marks a patch (some volumes, beside the manga's other rows); without it the table is whole (the head) */
export type VolumeTable = { volumes: RuledVolume[]; patch?: true };

export const ENTRIES: RulingEntry<VolumeTable>[] = [
  {
    seriesId: 'manga:53661',
    ruleId: 'V6',
    value: {
      volumes: [
        { volume: 1, start: 1, end: 6 },
        { volume: 2, start: 7, end: 15 },
        { volume: 3, start: 16, end: 20 },
        { volume: 4, start: 21, end: 25 },
        { volume: 5, start: 26, end: 31 },
      ],
    },
    reason:
      "Soul Eater Not!, ruled by Sean 2026-12-19 (RM99 call 6): the volumes' own numbering, in N35's 31-chapter space. Yen Press's contents for all five volumes (the verdict's F2): vol 1 Chapters 1-6, vol 2 7-15, vol 3 16-20, vol 4 21-25, vol 5 26-30 and the final chapter printed with no number, 31 (N36). The ten 'Soul Eater JOT!' extras of vols 3 and 4 carry no number and are not chapters. No Wikipedia chapter list exists for the manga, so no table stood.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-19',
    cite: ['docs/restructure/2026-12-19-rm99/verdicts/soul-eater-not.json', 'docs/restructure/2026-12-19-rm99/verdicts/soul-eater-not-jp.json'],
  },
  {
    seriesId: 'manga:30041',
    ruleId: 'V6',
    value: {
      volumes: [
        { volume: 1, start: 1, end: 7 },
        { volume: 2, start: 8, end: 17 },
        { volume: 3, start: 18, end: 26 },
        { volume: 4, start: 27, end: 36 },
        { volume: 5, start: 37, end: 45 },
        { volume: 6, start: 46, end: 54 },
        { volume: 7, start: 55, end: 63 },
        { volume: 8, start: 64, end: 73 },
        { volume: 9, start: 74, end: 80 },
        { volume: 10, start: 81, end: 83 },
      ],
    },
    reason: "Moved into the map 2026-12-19 from the rows as written (2026-08-25), unchanged (RM99 item 3: one writer for every research row of volume_boundaries). The rows' own record: batch 17: no boundaries stored; 83-unit space (chs 1-79 WSJ + Finale 80 + Period 81 + Embalming one-shot 82 + After 83) per MangaDex aggregate + en-WP + fandom (verifier-confirmed; flag #699). v10 starts at 81 (80.5 is a bonus, boundaries stay integer)",
    ruledBy: 'session',
    ruledOn: '2026-08-25',
    cite: ["batch 17: no boundaries stored; 83-unit space (chs 1-79 WSJ + Finale 80 + Period 81 + Embalming one-shot 82 + After 83) per MangaDex aggregate + en-WP + fandom (verifier-confirmed; flag #699). v10 starts at 81 (80.5 is a bonus, boundaries stay integer)"],
  },
  {
    seriesId: 'manga:30119',
    ruleId: 'V6',
    value: {
      volumes: [
        { volume: 1, start: 1, end: 5 },
        { volume: 2, start: 6, end: 10 },
        { volume: 3, start: 11, end: 15 },
      ],
    },
    reason: "Moved into the map 2026-12-19 from the rows as written (2026-08-25), unchanged (RM99 item 3: one writer for every research row of volume_boundaries). The rows' own record: batch 17: Sean's 15-ruling (2026-08-25, verifier-corrected): MKR I serialization numbering 1-15 over 3 volumes (Nakayoshi record + tankōbon; the storefront re-cut's 5b/14 labels rejected)",
    ruledBy: 'Sean',
    ruledOn: '2026-08-25',
    cite: ["batch 17: Sean's 15-ruling (2026-08-25, verifier-corrected): MKR I serialization numbering 1-15 over 3 volumes (Nakayoshi record + tankōbon; the storefront re-cut's 5b/14 labels rejected)"],
  },
  {
    seriesId: 'manga:31503',
    ruleId: 'V6',
    value: {
      volumes: [
        { volume: 1, start: 1, end: 10 },
        { volume: 2, start: 11, end: 21 },
        { volume: 3, start: 22, end: 32 },
        { volume: 4, start: 33, end: 43 },
        { volume: 5, start: 44, end: 54 },
        { volume: 6, start: 55, end: 65 },
        { volume: 7, start: 66, end: 77 },
        { volume: 8, start: 78, end: 88 },
        { volume: 9, start: 89, end: 99 },
        { volume: 10, start: 100, end: 110 },
        { volume: 11, start: 111, end: 121 },
        { volume: 12, start: 122, end: 132 },
        { volume: 13, start: 133, end: 143 },
        { volume: 14, start: 144, end: 154 },
        { volume: 15, start: 155, end: 165 },
        { volume: 16, start: 166, end: 176 },
        { volume: 17, start: 177, end: 187 },
        { volume: 18, start: 188, end: 198 },
        { volume: 19, start: 199, end: 209 },
        { volume: 20, start: 210, end: 220 },
        { volume: 21, start: 221, end: 231 },
        { volume: 22, start: 232, end: 242 },
      ],
    },
    reason: "Moved into the map 2026-12-19 from the rows as written (2026-08-25), unchanged (RM99 item 3: one writer for every research row of volume_boundaries). The rows' own record: batch 17: stored table was EMPTY; rebuilt from Shogakukan per-volume TOCs (Kinokuniya 出版社内容情報) for 19/22 volumes + MangaDex chapter feed for all 22, zero mismatches (verifier-confirmed; v7=12 chapters is the load-bearing count)",
    ruledBy: 'session',
    ruledOn: '2026-08-25',
    cite: ["batch 17: stored table was EMPTY; rebuilt from Shogakukan per-volume TOCs (Kinokuniya 出版社内容情報) for 19/22 volumes + MangaDex chapter feed for all 22, zero mismatches (verifier-confirmed; v7=12 chapters is the load-bearing count)"],
  },
  {
    seriesId: 'manga:86399',
    ruleId: 'V6',
    value: {
      volumes: [
        { volume: 1, start: 1, end: 6 },
        { volume: 2, start: 7, end: 11 },
        { volume: 3, start: 12, end: 17 },
        { volume: 4, start: 18, end: 22 },
        { volume: 5, start: 23, end: 27 },
        { volume: 6, start: 28, end: 31 },
        { volume: 7, start: 32, end: 35 },
        { volume: 8, start: 36, end: 39 },
        { volume: 9, start: 40, end: 43 },
        { volume: 10, start: 44, end: 47 },
        { volume: 11, start: 48, end: 52 },
        { volume: 12, start: 53, end: 58 },
        { volume: 13, start: 59, end: 63 },
        { volume: 14, start: 64, end: 67 },
        { volume: 15, start: 68, end: 70 },
        { volume: 16, start: 71, end: 74 },
        { volume: 17, start: 75, end: 79 },
        { volume: 18, start: 80, end: 83 },
        { volume: 19, start: 84, end: 87 },
        { volume: 20, start: 88, end: 92 },
        { volume: 21, start: 93, end: 96 },
        { volume: 22, start: 97, end: 101 },
        { volume: 23, start: 102, end: 105 },
        { volume: 24, start: 106, end: 109 },
        { volume: 25, start: 110, end: 113 },
        { volume: 26, start: 114, end: 117 },
        { volume: 27, start: 118, end: 120 },
        { volume: 28, start: 121, end: 124 },
        { volume: 29, start: 125, end: 128 },
        { volume: 30, start: 129, end: 132 },
        { volume: 31, start: 133, end: 136 },
        { volume: 32, start: 137, end: 140 },
      ],
    },
    reason: "Moved into the map 2026-12-19 from the rows as written (2026-08-24), unchanged (RM99 item 3: one writer for every research row of volume_boundaries). The rows' own record: batch 14 Slime verdict — Wikipedia volume list + fandom Chapters index (the previous rows were scraped from Cells at Work!'s page)",
    ruledBy: 'session',
    ruledOn: '2026-08-24',
    cite: ["batch 14 Slime verdict — Wikipedia volume list + fandom Chapters index (the previous rows were scraped from Cells at Work!'s page)"],
  },
  {
    seriesId: 'manga:129117',
    ruleId: 'V6',
    value: {
      volumes: [
        { volume: 1, start: 1, end: 5 },
        { volume: 2, start: 6, end: 14 },
        { volume: 3, start: 15, end: 23 },
        { volume: 4, start: 24, end: 32 },
        { volume: 5, start: 33, end: 41 },
        { volume: 6, start: 42, end: 50 },
        { volume: 7, start: 51, end: 59 },
        { volume: 8, start: 60, end: 68 },
        { volume: 9, start: 69, end: 77 },
      ],
    },
    reason: "Moved into the map 2026-12-19 from the rows as written (2026-09-03), unchanged (RM99 item 3: one writer for every research row of volume_boundaries). The rows' own record: scripts/ingest/research/batch20/out/the-seven-deadly-sins-four-knights-of-the-apocalypse-w12a.json structure.notes (agrees with -w12b, -w12c; fandom Volume pages + programming-cafe 単行本 + Kodansha)",
    ruledBy: 'session',
    ruledOn: '2026-09-03',
    cite: ["scripts/ingest/research/batch20/out/the-seven-deadly-sins-four-knights-of-the-apocalypse-w12a.json structure.notes (agrees with -w12b, -w12c; fandom Volume pages + programming-cafe 単行本 + Kodansha)"],
  },
  {
    seriesId: 'manga:30014',
    ruleId: 'V6',
    value: {
      patch: true,
      volumes: [
        { volume: 9, start: 65, end: 73 },
        { volume: 10, start: 74, end: 79 },
      ],
    },
    reason: "A patch, moved into the map 2026-12-20 from the rows as written (2026-08-23), unchanged (my call 5 of RM81 wave 1: researched rows held beside the page's table). The rows' own record: batch 17: stored v9 \"65-14\" and v10 \"15-79\" are corrupt (omake chapter numbering 0014/0015 polluted the parse); true v9=65-73, v10=74-79 per Wikipedia chapter list + fandom chapter pages",
    ruledBy: 'session',
    ruledOn: '2026-08-23',
    cite: ["batch 17: stored v9 \"65-14\" and v10 \"15-79\" are corrupt (omake chapter numbering 0014/0015 polluted the parse); true v9=65-73, v10=74-79 per Wikipedia chapter list + fandom chapter pages"],
  },
  {
    seriesId: 'manga:30092',
    ruleId: 'V6',
    value: {
      patch: true,
      volumes: [
        { volume: 4, start: 14, end: 17 },
        { volume: 7, start: 25, end: 27 },
      ],
    },
    reason: "A patch, moved into the map 2026-12-20 from the rows as written (2026-08-24), unchanged (my call 5 of RM81 wave 1: researched rows held beside the page's table). The rows' own record: batch 17: restores two of the volumes the monotonic-start heal dropped (their parsed starts were the VOLUME NUMBER — v4 \"4\", v7 \"7\" — the corruption signature): true v4 = Acts 14-17 and v7 = Acts 25-27 per the crystal verdict's volume fields (Wikipedia original-18-volume distribution). Shared manga ",
    ruledBy: 'session',
    ruledOn: '2026-08-24',
    cite: ["batch 17: restores two of the volumes the monotonic-start heal dropped (their parsed starts were the VOLUME NUMBER — v4 \"4\", v7 \"7\" — the corruption signature): true v4 = Acts 14-17 and v7 = Acts 25-27 per the crystal verdict's volume fields (Wikipedia original-18-volume distribution). Shared manga "],
  },
  {
    seriesId: 'manga:30658',
    ruleId: 'V6',
    value: {
      patch: true,
      volumes: [
        { volume: 30, start: 198, end: 206 },
      ],
    },
    reason: "A patch, moved into the map 2026-12-20 from the rows as written (2026-08-25), unchanged (my call 5 of RM81 wave 1: researched rows held beside the page's table). The rows' own record: JP v30 = acts 198-206 (Wikipedia chapter list; verifier 2026-08-25) — stored v31 was Dark Horse volume-count leakage",
    ruledBy: 'session',
    ruledOn: '2026-08-25',
    cite: ["JP v30 = acts 198-206 (Wikipedia chapter list; verifier 2026-08-25) — stored v31 was Dark Horse volume-count leakage"],
  },
  {
    seriesId: 'manga:31512',
    ruleId: 'V6',
    value: {
      patch: true,
      volumes: [
        { volume: 6, start: 56, end: 66 },
        { volume: 7, start: 67, end: 77 },
      ],
    },
    reason: "A patch, moved into the map 2026-12-20 from the rows as written (2026-08-23), unchanged (my call 5 of RM81 wave 1: researched rows held beside the page's table). The rows' own record: batch 17: stored v6 \"56-77\" merges v6+v7 (v7 row missing); Coamix MangaHot + en-WP + fr-WP chapter lists all agree v6 = 56-66, v7 = 67-77 (out/angel-heart.json)",
    ruledBy: 'session',
    ruledOn: '2026-08-23',
    cite: ["batch 17: stored v6 \"56-77\" merges v6+v7 (v7 row missing); Coamix MangaHot + en-WP + fr-WP chapter lists all agree v6 = 56-66, v7 = 67-77 (out/angel-heart.json)"],
  },
];

/** the ruled tables by key ('manga:<anilistId>'); a later entry for one manga wins */
export const VOLUME_TABLES: Record<string, VolumeTable> = toRecord(ENTRIES);

/** the AniList manga id a key names, or null when the key is not 'manga:<digits>' */
export const mangaIdOfKey = (key: string): number | null => {
  const m = /^manga:([1-9]\d*)$/.exec(key);
  return m ? Number(m[1]) : null;
};
