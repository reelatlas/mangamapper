// The system census's checks of the Read-from register over the repo's files (RM96 piece 4; R32). Three lines: the
// register's coverage of what the verdicts cite (the hosts with no record, the first 30: never a failure, they are the
// next records to write), the closed doors due to look again on the day handed in (listed, never a failure), and the
// register's own check (checkSites), the one that fails the census. Pure but for what it is handed: the day, the
// coverage (scripts/restructure/verdict-sources.ts#verdictCoverage) and a reader of the repo's files; no clock.
import type { Coverage } from '../ingest/lib/read-from/coverage';
import { SITES, checkSites, dueToLookAgain, type ReadFromSite } from '../ingest/lib/read-from';

export const UNRESOLVED_SHOWN = 30;

export function readFromFileChecks(o: { today: string; coverage: Coverage & { files: number }; read: (path: string) => string | null; sites?: ReadFromSite[] }): { lines: string[]; failed: boolean } {
  const sites = o.sites ?? SITES;
  const c = o.coverage;
  const share = c.entries ? ((100 * c.resolved) / c.entries).toFixed(1) : '0.0';
  const hosts = c.unresolved.slice(0, UNRESOLVED_SHOWN).map((h) => `${h.host} ${h.entries}`).join(', ');
  const due = dueToLookAgain(o.today, sites);
  const errors = checkSites(sites, { read: o.read });
  return {
    lines: [
      `  info read-from coverage: ${c.resolved} of ${c.entries} source entries in ${c.files} verdict files resolve to a record (${share} %); ${c.unresolved.length} hosts have none${c.unresolved.length ? `, the first ${Math.min(UNRESOLVED_SHOWN, c.unresolved.length)} by entries: ${hosts}` : ''}`,
      `  info read-from doors due to look again on ${o.today}: ${due.length}${due.length ? ` — ${due.map((d) => `${d.site.id} (${d.lookAgainOn})`).join(', ')}` : ''}`,
      errors.length
        ? `  FAIL read-from register: ${errors.length} error(s) in checkSites — ${errors.slice(0, 5).join('; ')}${errors.length > 5 ? '; …' : ''}`
        : `  ok   read-from register: ${sites.length} records pass checkSites`,
    ],
    failed: errors.length > 0,
  };
}
