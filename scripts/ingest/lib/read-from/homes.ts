// The repo files the register's facts were read from, by a short name (LIST.md section 3's own short names). A
// record's `homes` name one of these with the lines its facts sit on; checkSites() holds that every path exists.
export const LIST = 'docs/restructure/2026-12-17-rm96/LIST.md';
export const PROTOCOL = 'scripts/ingest/research/batch26/PROTOCOL.md';
export const READERS = 'docs/restructure/2026-12-14-rm73-sources/READERS.md';
export const READERS_JSON = 'docs/restructure/2026-12-14-rm73-sources/readers/readers.json';
export const SOURCES = 'docs/restructure/2026-12-14-rm73-sources/SOURCES.md';
export const SCAN1 = 'scripts/ingest/research/batch26/SCAN-SURVEY.md';
export const SCAN2 = 'scripts/ingest/research/batch26/SCAN-SURVEY-2.md';
export const SCAN3 = 'scripts/ingest/research/batch26/SCAN-SURVEY-3.md';
export const CAL = 'scripts/ingest/research/batch26/SCAN-CALIBRATION.md';
export const SUB1 = 'scripts/ingest/research/batch26/SUB-SURVEY-1.md';
export const SUB2 = 'scripts/ingest/research/batch26/SUB-SURVEY-2.md';
export const SUB3 = 'scripts/ingest/research/batch26/SUB-SURVEY-3.md';
export const WCGET = 'scripts/ingest/research/batch26/wcget.py';
export const AGENT = '.claude/agents/research-agent.md';
export const VERIFIER = '.claude/agents/verdict-verifier.md';
export const ARCH = 'docs/architecture.md';
/** the reader and source workers' reports of 2026-12-14 (RM73), by file name */
export const RM73_REPORT = (name: string) => `docs/restructure/2026-12-14-rm73-sources/reports/${name}.md`;
/** the reader survey's worker folders of 2026-12-14 (RM73), by worker number */
export const RM73_WORKER = (n: number) => `docs/restructure/2026-12-14-rm73-sources/readers/${n}/findings.md`;
export const RUNBOOK = 'docs/runbook.md';
export const FINDINGS = 'docs/FINDINGS.md';
/** what three robots files say for every program, read 2026-12-17 */
export const ROBOTS = 'docs/restructure/2026-12-17-rm96/ROBOTS.md';
/** my calls 83, 84 and 87 in docs/FINDINGS.md, by the words each opens with */
export const CALL_83 = { path: FINDINGS, mark: '83. **RULED 2026-12-17, evening: (a), with the API first' };
export const CALL_84 = { path: FINDINGS, mark: '84. **RULED 2026-12-17, evening: a scheduled script of ours' };
/** my call 87: a robots file that names only training crawlers does not stop a research agent */
export const CALL_87 = { path: FINDINGS, mark: '87. **Ruled 2026-12-17, about midnight UTC: (a).' };
/** batch 26's verdicts, where a refusal is recorded with the robots file's own words */
export const B26 = (series: string) => `scripts/ingest/research/batch26/out/${series}.json`;
/** any verdict file, by its path under scripts/ingest/research (`batch20/out/pluto.json`) */
export const RESEARCH = (path: string) => `scripts/ingest/research/${path}`;
