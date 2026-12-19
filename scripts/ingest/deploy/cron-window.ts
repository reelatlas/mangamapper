/**
 * Whether a cron run fires near a moment: the deploy's guard (§12.155, the near miss of 2026-12-19).
 *
 * A deploy that lands while an edge function's run is under way kills that run. The schedules are read from
 * `cron.job` at the moment of the deploy (scripts/ingest/deploy-functions.ts), never copied here, so a changed
 * schedule cannot go stale in this file. pg_cron reads its schedules in UTC, and so does this.
 *
 * Only the forms pg_cron's five fields take are read: `*`, a number, a range `a-b`, a step `* /n` or `a-b/n`, and
 * comma lists of those. Anything else (a name such as `MON`, `@hourly`, a seconds field) is refused by a throw, so
 * the guard fails closed rather than reading an unknown schedule as never firing.
 */

export interface CronJob {
  jobname: string;
  schedule: string;
  active: boolean;
}

export interface Clash {
  jobname: string;
  schedule: string;
  /** The minute the run fires, as an ISO time in UTC. */
  firesAt: string;
}

/** Minutes kept clear before a run (the deploy's own length) and after it starts (the run's length). */
export const CLEAR_BEFORE_MIN = 3;
export const CLEAR_AFTER_MIN = 4;

const RANGES: Array<[number, number]> = [
  [0, 59], // minute
  [0, 23], // hour
  [1, 31], // day of month
  [1, 12], // month
  [0, 7], // day of week, 0 and 7 both Sunday
];

function parseField(field: string, [lo, hi]: [number, number], schedule: string): Set<number> {
  const out = new Set<number>();
  for (const part of field.split(',')) {
    const m = /^(\*|(\d+)(?:-(\d+))?)(?:\/(\d+))?$/.exec(part);
    if (!m) throw new Error(`cron-window: cannot read "${part}" in the schedule "${schedule}"`);
    const step = m[4] ? Number(m[4]) : 1;
    const from = m[1] === '*' ? lo : Number(m[2]);
    const to = m[1] === '*' ? hi : m[3] !== undefined ? Number(m[3]) : m[4] ? hi : from;
    if (step < 1 || from < lo || to > hi || from > to) {
      throw new Error(`cron-window: "${part}" is out of range in the schedule "${schedule}"`);
    }
    for (let v = from; v <= to; v += step) out.add(v);
  }
  return out;
}

/** Whether the schedule fires in the UTC minute that holds `at`. */
export function firesAt(schedule: string, at: Date): boolean {
  const fields = schedule.trim().split(/\s+/);
  if (fields.length !== 5) throw new Error(`cron-window: "${schedule}" is not five fields`);
  const [min, hour, dom, mon, dow] = fields.map((f, i) => parseField(f, RANGES[i], schedule));
  if (dow.has(7)) dow.add(0);
  const domAny = fields[2] === '*';
  const dowAny = fields[4] === '*';
  const dayOk =
    domAny && dowAny
      ? true
      : domAny
        ? dow.has(at.getUTCDay())
        : dowAny
          ? dom.has(at.getUTCDate())
          : dom.has(at.getUTCDate()) || dow.has(at.getUTCDay()); // cron's rule: either day field matches
  return min.has(at.getUTCMinutes()) && hour.has(at.getUTCHours()) && mon.has(at.getUTCMonth() + 1) && dayOk;
}

/**
 * Every active job that fires from `before` minutes after `now` back to `after` minutes before it: a deploy now
 * would land in its run. Inactive jobs fire nothing and are left out.
 */
export function clashes(
  jobs: CronJob[],
  now: Date,
  before = CLEAR_BEFORE_MIN,
  after = CLEAR_AFTER_MIN,
): Clash[] {
  const start = Math.floor(now.getTime() / 60_000) * 60_000;
  const out: Clash[] = [];
  for (const job of jobs) {
    if (!job.active) continue;
    for (let k = -after; k <= before; k++) {
      const t = new Date(start + k * 60_000);
      if (firesAt(job.schedule, t)) {
        out.push({ jobname: job.jobname, schedule: job.schedule, firesAt: t.toISOString() });
        break;
      }
    }
  }
  return out;
}
