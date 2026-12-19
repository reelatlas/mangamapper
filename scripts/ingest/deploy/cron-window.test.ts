import { describe, expect, it } from 'vitest';
import { clashes, firesAt, type CronJob } from './cron-window';

// The live schedule as cron.job held it on 2026-12-19.
const JOBS: CronJob[] = [
  { jobname: 'refresh-afg-daily', schedule: '20 9 * * *', active: true },
  { jobname: 'refresh-afl-hourly', schedule: '40 * * * *', active: true },
  { jobname: 'refresh-anilist-daily', schedule: '10 8 * * *', active: true },
  { jobname: 'refresh-discovery-weekly', schedule: '30 10 * * 0', active: true },
  { jobname: 'refresh-mu-daily', schedule: '50 9 * * *', active: true },
];

const at = (iso: string) => new Date(iso);
const names = (iso: string) => clashes(JOBS, at(iso)).map((c) => c.jobname);

describe('firesAt', () => {
  it('reads a minute, an hour and a weekday', () => {
    expect(firesAt('40 * * * *', at('2026-12-19T20:40:30Z'))).toBe(true);
    expect(firesAt('40 * * * *', at('2026-12-19T20:41:00Z'))).toBe(false);
    expect(firesAt('30 10 * * 0', at('2026-12-20T10:30:00Z'))).toBe(true); // a Sunday
    expect(firesAt('30 10 * * 0', at('2026-12-19T10:30:00Z'))).toBe(false); // a Saturday
    expect(firesAt('30 10 * * 7', at('2026-12-20T10:30:00Z'))).toBe(true); // 7 is Sunday too
  });

  it('reads steps, ranges and lists', () => {
    expect(firesAt('*/15 * * * *', at('2026-12-19T03:45:00Z'))).toBe(true);
    expect(firesAt('*/15 * * * *', at('2026-12-19T03:46:00Z'))).toBe(false);
    expect(firesAt('5 8-10 * * *', at('2026-12-19T09:05:00Z'))).toBe(true);
    expect(firesAt('5 8-10/2 * * *', at('2026-12-19T09:05:00Z'))).toBe(false);
    expect(firesAt('0,30 * * * *', at('2026-12-19T09:30:00Z'))).toBe(true);
  });

  it('matches either day field when both are set, as cron does', () => {
    expect(firesAt('0 0 1 * 0', at('2026-12-20T00:00:00Z'))).toBe(true); // Sunday, not the 1st
    expect(firesAt('0 0 1 * 0', at('2027-01-01T00:00:00Z'))).toBe(true); // the 1st, a Friday
  });

  it('refuses a form it cannot read, so the guard fails closed', () => {
    expect(() => firesAt('@hourly', at('2026-12-19T00:00:00Z'))).toThrow(/five fields/);
    expect(() => firesAt('0 0 * * MON', at('2026-12-19T00:00:00Z'))).toThrow(/cannot read/);
    expect(() => firesAt('61 * * * *', at('2026-12-19T00:00:00Z'))).toThrow(/out of range/);
  });
});

describe('clashes', () => {
  it('refuses the near miss of 2026-12-19: a deploy at 20:40 UTC', () => {
    expect(names('2026-12-19T20:40:05Z')).toEqual(['refresh-afl-hourly']);
  });

  it('keeps 3 minutes clear before a run and 4 after it starts', () => {
    expect(names('2026-12-19T20:36:59Z')).toEqual([]);
    expect(names('2026-12-19T20:37:00Z')).toEqual(['refresh-afl-hourly']);
    expect(names('2026-12-19T20:44:59Z')).toEqual(['refresh-afl-hourly']);
    expect(names('2026-12-19T20:45:00Z')).toEqual([]);
  });

  it('names the daily and weekly runs on their own minutes', () => {
    expect(names('2026-12-19T08:11:00Z')).toEqual(['refresh-anilist-daily']);
    expect(names('2026-12-19T09:48:00Z')).toEqual(['refresh-mu-daily']);
    expect(names('2026-12-20T10:31:00Z')).toEqual(['refresh-discovery-weekly']);
    expect(names('2026-12-19T10:31:00Z')).toEqual([]);
  });

  it('leaves out a job that is not active', () => {
    const off = JOBS.map((j) => ({ ...j, active: j.jobname !== 'refresh-afl-hourly' }));
    expect(clashes(off, at('2026-12-19T20:40:00Z'))).toEqual([]);
  });

  it('says the minute the run fires', () => {
    expect(clashes(JOBS, at('2026-12-19T20:42:10Z'))[0].firesAt).toBe('2026-12-19T20:40:00.000Z');
  });
});
