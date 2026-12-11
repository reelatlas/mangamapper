import type { EpisodeType } from '@/types/anime';

// The episode jump (detail page): the pure half — reading the field and
// stepping it within the run. The component (EpisodeJump) and the page own
// the rest; this file holds no React, so the bounds are unit-tested here.

// The jump flash wears the row's OWN type color (ruling 2026-08-21, DS16):
// --pulse-color feeds the `animate-row-pulse` utility in index.css. Shared by
// the card's EpisodeList and the detail page's jump, so one list of colors.
export const PULSE_COLOR: Record<EpisodeType, string> = {
  canon: 'hsl(var(--type-canon) / 0.18)',
  mixed: 'hsl(var(--type-mixed) / 0.18)',
  filler: 'hsl(var(--type-filler) / 0.18)',
};

/** The field's digits as an episode number inside 1..max; null when empty or out of the run. */
export const parseEpisode = (raw: string, max: number): number | null => {
  if (raw === '' || max < 1) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1) return null;
  return Math.min(n, max);
};

/**
 * One step of the field (dir is ±1, or ±10 with shift), clamped to 1..max.
 * An empty field seeds from the run's ends: up starts at the first episode,
 * down at the last aired one.
 */
export const stepEpisode = (current: number | null, dir: number, max: number): number | null => {
  if (max < 1) return null;
  if (current === null) return dir > 0 ? 1 : max;
  return Math.min(max, Math.max(1, current + dir));
};
