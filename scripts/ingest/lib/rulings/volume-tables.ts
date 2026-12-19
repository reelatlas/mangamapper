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
import { toRecord, type RulingEntry } from './types';

export type RuledVolume = { volume: number; start: number; end: number | null };
export type VolumeTable = { volumes: RuledVolume[] };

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
];

/** the ruled tables by key ('manga:<anilistId>'); a later entry for one manga wins */
export const VOLUME_TABLES: Record<string, VolumeTable> = toRecord(ENTRIES);

/** the AniList manga id a key names, or null when the key is not 'manga:<digits>' */
export const mangaIdOfKey = (key: string): number | null => {
  const m = /^manga:([1-9]\d*)$/.exec(key);
  return m ? Number(m[1]) : null;
};
