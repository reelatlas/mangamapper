// The Internet Archive and the shared hosts a site can sit on (LIST.md section 3, "The Internet Archive and fetching
// rules"). An archive's copy of a page resolves to the page's own site, labeled archived (index.ts#siteOf): it is the
// same lineage as the live page, never a second one.
import { AGENT, FINDINGS, LIST, PROTOCOL, SCAN2, SUB2, VERIFIER } from './homes';
import type { ReadFromSite } from './types';

export const ARCHIVE_SITES: ReadFromSite[] = [
  {
    id: 'wayback-machine',
    name: "The Internet Archive's Wayback Machine",
    hosts: ['web.archive.org'],
    kind: 'another_site',
    tells: ['mapping', 'chapters', 'episode'],
    serves: "a public page's copy, with its capture date, where the live host refused or the page is gone",
    standing: 'read by a plain script',
    standingReadOn: '2026-12-16',
    how: "its own robots file first and alone; only for a public page whose live host answers a challenge, a 403 or a country block, or a page that is gone (404 or no host); labeled \"archive of <host>, captured <date>\" (\"page gone\" added where it is), the url the archive's own; the live refusal still recorded in could_not_reach. Never for a host whose robots file names an Anthropic agent with Disallow: /",
    confidenceCap: null,
    homes: [{ path: PROTOCOL, lines: '145-180, 319-321' }, { path: FINDINGS, lines: '336' }, { path: AGENT, lines: '24-27, 268' }, { path: VERIFIER, lines: '25' }, { path: LIST, lines: '288, 347' }],
    ruledBy: 'call 40',
    ruledOn: '2026-12-16',
    notes:
      "My call 40 (2026-12-16, 16:00 UTC) and my standing rule S57 since kit b6655d0: the one open route. Older and stale: research-agent.md:24-27 and verdict-verifier.md:25 say a refused page is never read from \"a mirror, a cached or archived copy\"; PROTOCOL.md:163 replaced that for batch 26, and the later word stands. The verdicts cite it 614 times in 95 files; 123 batch-26 entries rest on one.",
    cited: { entries: 614, files: 95 },
  },
  {
    id: 'internet-archive-lending',
    name: "The Internet Archive's lending library (archive.org)",
    hosts: ['archive.org'],
    kind: 'another_site',
    tells: ['chapters', 'episode'],
    serves: 'printed volumes to borrow; item packs',
    standing: 'lending only',
    standingReadOn: '2026-12-17',
    how: 'its search API reads; a volume is access-restricted (borrowed), so no page is read',
    confidenceCap: null,
    homes: [{ path: SCAN2, lines: '25' }, { path: SUB2, lines: '20' }],
    notes: 'Project ARMS: four volumes, all lending only (SCAN-SURVEY-2.md, 2026-12-16); no subtitle packs for the test titles (SUB-SURVEY-2.md, 2026-12-17).',
  },
  {
    id: 'github',
    name: 'GitHub',
    hosts: ['github.com', 'api.github.com', 'raw.githubusercontent.com'],
    kind: 'another_site',
    tells: ['episode'],
    serves: "repositories: a site's own record sits on its path (urlPrefixes) where one is written",
    standing: 'an API or a dump',
    standingReadOn: '2026-12-17',
    how: "api.github.com and raw.githubusercontent.com (their robots files answer 404), or a clone; github.com's pages are a stop",
    confidenceCap: null,
    homes: [{ path: SUB2, lines: '177-180' }, { path: LIST, lines: '290' }],
    notes: "github.com's robots file names ClaudeBot, Claude-User and Claude-SearchBot with Disallows on paths only; the survey's reading (a judgment call put to me, not yet ruled): a file naming ClaudeBot bars crawling the pages, not the site's channel for programs, as this repo reads it (CLAUDE.md, \"Where this project differs\").",
  },
];
