// read-from-doc — render docs/read-from.md and tool-hosts.json from the Read-from register (RM96). Pure: it returns
// text, it writes nothing. gen-read-from.ts writes the two files; ledger-check compares them to what is on disk, so a
// record changed without a regeneration fails the gate.
import { valueOf } from '../ingest/lib/labels';
import { LOOK_AGAIN_DAYS, READ_FROM_KINDS, SITES, STANDINGS, STANDING_MEANS, closedDoors, dueToLookAgain, lookAgainOn, toolHosts } from '../ingest/lib/read-from';
import { CLOSED_STANDINGS } from '../ingest/lib/read-from';
import type { ReadFromSite } from '../ingest/lib/read-from';

const closedWords = new Set<string>(CLOSED_STANDINGS);

export const READ_FROM_DOC = 'docs/read-from.md';
export const TOOL_HOSTS_JSON = 'scripts/ingest/lib/read-from/tool-hosts.json';

const esc = (s: string) => String(s).replace(/\|/g, '\\|').replace(/\n+/g, ' ');
const SHOWN_HOSTS = 8;
const kindLabel = (k: string) => valueOf('read_from', k)?.label ?? `${k} (no label yet)`;

function hostsCell(s: ReadFromSite): string {
  const all = [...(s.urlPrefixes ?? []).map((p) => `${p}/…`), ...s.hosts, ...(s.hostSuffixes ?? []).map((x) => `*${x}`)];
  if (!all.length) return 'a kind, no host';
  const shown = all.slice(0, SHOWN_HOSTS).map((h) => `\`${h}\``).join(', ');
  return all.length > SHOWN_HOSTS ? `${shown} and ${all.length - SHOWN_HOSTS} more` : shown;
}
function standingCell(s: ReadFromSite): string {
  const parts = [`${s.standing} (${s.standingReadOn})`];
  if (s.ruledBy) parts.push(`ruled: ${s.ruledBy}, ${s.ruledOn}`);
  const again = lookAgainOn(s);
  if (again) parts.push(`look again ${again}`);
  return parts.join('; ');
}
const homesCell = (s: ReadFromSite) => [...new Set(s.homes.map((h) => `\`${h.path.split('/').pop()}\``))].join(', ');
/** the doc's own day, the first line under its heading: `As of YYYY-MM-DD` */
export const AS_OF = /^- as of: (\d{4}-\d{2}-\d{2})/m;

/** the page, as of `today` (a day the caller hands in: the generator takes the machine's local date, the checks the
 * day the page on disk was written for, so the checks never fail on the calendar alone) */
export function renderReadFromDoc(today: string, sites: ReadFromSite[] = SITES): string {
  const L: string[] = [];
  const byStanding = STANDINGS.map((st) => [st, sites.filter((s) => s.standing === st).length] as const).filter(([, n]) => n);
  L.push('# Read from: every site and source the research and the pipeline read', '');
  L.push(
    '> GENERATED from `scripts/ingest/lib/read-from/*.ts` by `scripts/restructure/gen-read-from.ts` (`npm run ledger:docs`) — do not edit by hand. A site is added, or its standing moved, in its record; `npm run ledger:check` fails while this page or `tool-hosts.json` is behind the records (RM96, my call 78 of 2026-12-17).',
    '',
  );
  L.push(
    `- as of: ${today}`,
    `- records: ${sites.length} · kinds: ${READ_FROM_KINDS.length} · closed doors: ${closedDoors(sites).length} (each looked at again ${LOOK_AGAIN_DAYS} days after its reading unless its record names a day)`,
    `- by standing: ${byStanding.map(([st, n]) => `${st} ${n}`).join(' · ')}`,
    `- the shared fetch tool (\`scripts/ingest/research/batch26/wcget.py\`) reaches only: ${toolHosts(sites).map((h) => `\`${h}\``).join(', ')}`,
    '- an archive\'s copy of a page (`web.archive.org/web/<stamp>/<url>`) resolves to the page\'s own site, labeled archived, one lineage with the live page, and is read only where that site\'s record and my rulings allow',
    '- each record\'s homes are the repo files its facts were read from, each with a mark (a run of words found once in the file); the record also holds what this page leaves out: `serves`, `tells`, `notes`, `joinKey`, `pipeline` and the verdicts\' citation count',
    '',
  );
  const due = dueToLookAgain(today, sites);
  L.push('## Due to look again', '', `Closed doors whose day to look again is ${today} or earlier.`, '');
  if (due.length) {
    L.push('| day | site | standing (read) |', '|---|---|---|');
    for (const d of due) L.push(`| ${d.lookAgainOn} | ${esc(d.site.name)} \`${d.site.id}\` | ${d.site.standing} (${d.site.standingReadOn}) |`);
  } else L.push('None.');
  L.push('', '## What each standing means', '', '| standing | means | closed door |', '|---|---|---|');
  for (const st of STANDINGS) L.push(`| ${st} | ${esc(STANDING_MEANS[st])} | ${closedWords.has(st) ? 'yes' : ''} |`);
  L.push('');
  for (const kind of READ_FROM_KINDS) {
    const rows = sites.filter((s) => s.kind === kind);
    if (!rows.length) continue;
    L.push(`## ${kindLabel(kind)} (\`${kind}\`)`, '');
    L.push('| site | hosts | standing | how it is read | cap | homes |', '|---|---|---|---|---|---|');
    for (const s of rows) L.push(`| ${esc(s.name)} \`${s.id}\` | ${esc(hostsCell(s))} | ${esc(standingCell(s))} | ${esc(s.how)} | ${s.confidenceCap ?? ''} | ${esc(homesCell(s))} |`);
    L.push('');
  }
  L.push('## Closed doors, by the day each is looked at again', '');
  L.push('| look again | site | standing (read) |', '|---|---|---|');
  for (const d of closedDoors(sites)) L.push(`| ${d.lookAgainOn} | ${esc(d.site.name)} \`${d.site.id}\` | ${d.site.standing} (${d.site.standingReadOn}) |`);
  L.push('');
  return L.join('\n');
}

export const renderToolHosts = (sites: ReadFromSite[] = SITES): string =>
  JSON.stringify(
    {
      generated: 'by scripts/restructure/gen-read-from.ts from scripts/ingest/lib/read-from (RM96): the hosts whose record says they are read through the shared tool only. Do not edit by hand.',
      hosts: toolHosts(sites),
    },
    null,
    2,
  ) + '\n';
