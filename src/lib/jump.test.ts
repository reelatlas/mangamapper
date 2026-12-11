import { describe, it, expect } from 'vitest';
import { parseEpisode, stepEpisode } from './jump';

describe('parseEpisode', () => {
  it('reads digits as an episode inside the run', () => {
    expect(parseEpisode('12', 24)).toBe(12);
  });
  it('clamps a number past the last aired episode to it', () => {
    expect(parseEpisode('999', 24)).toBe(24);
  });
  it('is null for an empty field, a zero, or a run with no episodes', () => {
    expect(parseEpisode('', 24)).toBeNull();
    expect(parseEpisode('0', 24)).toBeNull();
    expect(parseEpisode('3', 0)).toBeNull();
  });
});

describe('stepEpisode', () => {
  it('steps by one and by ten, inside 1..max', () => {
    expect(stepEpisode(5, 1, 24)).toBe(6);
    expect(stepEpisode(5, -10, 24)).toBe(1);
    expect(stepEpisode(20, 10, 24)).toBe(24);
  });
  it('seeds an empty field from the ends of the run', () => {
    expect(stepEpisode(null, 1, 24)).toBe(1);
    expect(stepEpisode(null, -1, 24)).toBe(24);
  });
  it('is null when the run has no episodes', () => {
    expect(stepEpisode(null, 1, 0)).toBeNull();
  });
});
