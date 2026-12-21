// history-records — the system census's check that every script in scripts/ingest/history/ says where its
// rulings live (P34: a script moves there "with its reasoning extracted first"; RM103 (m), 2026-12-20).
// What it does NOT prove: that the record holds every ruling the script made. It proves a pointer exists and
// resolves: a file under lib/rulings/ names the script, or the script's README row names a lib/rulings/ file that
// exists or a changelog section §12.N that exists, or the row says, in the fixed phrase, that it holds none, or
// that its record is owed to a plan item. An owed record is a debt the census lists and fails nothing (kit T103:
// the commit in hand cannot write a record no one has found); a row for a file not in history/ fails.
// Pure: the census reads the files and hands their text in; the cases are in lib/history-records.test.ts.

/** The fixed phrase a README row carries for a script that holds no rulings, followed by what the script is. */
export const NO_RULINGS = 'no rulings:';

/** The fixed phrase a README row carries for a script whose rulings have no typed record yet: the plan item that
 *  owns the debt (`RM` and digits, then its letter if any), then what is known. */
export const RECORD_OWED = 'record owed:';
const OWED = /record owed:\s*RM\d+/;

/** A file under scripts/ingest/lib/rulings/, its path written from scripts/ingest/ (`lib/rulings/applied/rm99.ts`). */
export type RulingsFile = { path: string; text: string };

export type HistoryRecordInput = {
  /** the `.ts` file names in scripts/ingest/history/ */
  scripts: string[];
  /** scripts/ingest/history/README.md */
  readme: string;
  /** every file under scripts/ingest/lib/rulings/ */
  rulings: RulingsFile[];
  /** docs/changelog.md */
  changelog: string;
};

export type HistoryRecordResult = {
  /** how each passing script passed, the first that holds: (a) named by a rulings file, (c) "no rulings:",
   *  (d) "record owed:" with its plan item (a debt, listed, never a failure), (b) its row's pointer resolves */
  named: string[];
  none: string[];
  owed: string[];
  pointer: string[];
  bad: { file: string; why: string }[];
};

/** The README's "file | class" table: file name → its class cell. */
export function readHistoryTable(readme: string): Map<string, string> {
  const rows = new Map<string, string>();
  for (const line of readme.split('\n')) {
    const m = /^\|\s*([^|\s]+\.ts)\s*\|\s*(.*?)\s*\|\s*$/.exec(line);
    if (m) rows.set(m[1], m[2]);
  }
  return rows;
}

/** The section numbers N of docs/changelog.md's "## 12." block (its items written `N. …`), so §12.N resolves. */
export function changelogSections(changelog: string): Set<number> {
  const out = new Set<number>();
  let inside = false;
  for (const line of changelog.split('\n')) {
    if (/^#/.test(line)) { inside = /^## 12\.\s/.test(line); continue; }
    const m = inside ? /^(\d+)\.\s/.exec(line) : null;
    if (m) out.add(Number(m[1]));
  }
  return out;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Does some rulings file name this script? The name whole: `apply-wave1.ts` is not named by `batch21-apply-wave1.ts`. */
const namedBy = (file: string, rulings: RulingsFile[]) => {
  const re = new RegExp(`(?<![\\w.-])${escape(file)}`);
  return rulings.some((r) => re.test(r.text));
};

/** A pointer to a rulings file resolves when the file exists; one written with `*` resolves when it matches one. */
const resolves = (pointer: string, paths: string[]) => {
  if (!pointer.includes('*')) return paths.includes(pointer);
  const re = new RegExp(`^${pointer.split('*').map(escape).join('[^/]*')}$`);
  return paths.some((p) => re.test(p));
};

export function historyRecordCheck({ scripts, readme, rulings, changelog }: HistoryRecordInput): HistoryRecordResult {
  const rows = readHistoryTable(readme);
  const sections = changelogSections(changelog);
  const paths = rulings.map((r) => r.path);
  const result: HistoryRecordResult = { named: [], none: [], owed: [], pointer: [], bad: [] };
  for (const file of [...scripts].sort()) {
    const cell = rows.get(file);
    if (cell === undefined) { result.bad.push({ file, why: 'no README row' }); continue; }
    const files = [...cell.matchAll(/lib\/rulings\/[\w./*-]+?\.ts/g)].map((m) => m[0]);
    const secs = [...cell.matchAll(/§12\.(\d+)/g)].map((m) => Number(m[1]));
    const missing = [...files.filter((p) => !resolves(p, paths)), ...secs.filter((n) => !sections.has(n)).map((n) => `§12.${n}`)];
    if (missing.length) { result.bad.push({ file, why: `names ${missing.join(', ')}, which does not exist` }); continue; }
    if (namedBy(file, rulings)) result.named.push(file);
    else if (cell.includes(NO_RULINGS)) result.none.push(file);
    else if (cell.includes(RECORD_OWED)) { if (OWED.test(cell)) result.owed.push(file); else result.bad.push({ file, why: `"${RECORD_OWED}" with no plan item (RM and digits) after it` }); }
    else if (files.length || secs.length) result.pointer.push(file);
    else result.bad.push({ file, why: 'no record' }); // no rulings file names it; its row names none and does not say the phrase
  }
  const present = new Set(scripts);
  for (const file of [...rows.keys()].sort()) if (!present.has(file)) result.bad.push({ file, why: 'a README row for a file not in history/' });
  return result;
}
