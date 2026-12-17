// The Internet Archive and the shared hosts a site can sit on (LIST.md section 3, "The Internet Archive and fetching
// rules"). An archive's copy of a page resolves to the page's own site, labeled archived (index.ts#siteOf): it is the
// same lineage as the live page, never a second one, and it is never more open than that site's own record.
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
    how: "its own robots file first and alone; only for a public page whose live host answers a challenge, a 403 or a country block, or a page that is gone (404 or no host); labeled \"archive of <host>, captured <date>\" (\"page gone\" added where it is), the url the archive's own; the live refusal still recorded in could_not_reach. Still a stop: a host whose robots file names an Anthropic agent with Disallow: /, no page of it live or archived; and no archived Fandom page until I rule (the fandom record)",
    confidenceCap: null,
    homes: [
      { path: PROTOCOL, mark: '- **An archived copy, in one case.**' },
      { path: PROTOCOL, mark: '- **Still a stop:** a robots file that names an Anthropic' },
      { path: FINDINGS, mark: '40. Where research may read when a page refuses' },
      { path: AGENT, mark: 'another way (another client name, a mirror, a cached' },
      { path: VERIFIER, mark: 'or archived copy). A fact that rests only on such a page' },
      { path: LIST, mark: 'An archived copy: barred by AGENT:24-27' },
    ],
    ruledBy: 'call 40',
    ruledOn: '2026-12-16',
    notes:
      'My call 40 (2026-12-16, 16:00 UTC) and my standing rule S57 since kit b6655d0: the one open route. Older and stale: research-agent.md and verdict-verifier.md say a refused page is never read from "a mirror, a cached or archived copy"; PROTOCOL.md replaced that for batch 26, and the later word stands. The verdicts cite it 614 times in 95 files; 123 batch-26 entries rest on one, 120 of them a Fandom page.',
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
    homes: [
      { path: SCAN2, mark: '| archive.org | 200, disallows `/control/`' },
      { path: SUB2, mark: '| 8 | Internet Archive (archive.org search API)' },
    ],
    notes: 'Project ARMS: four volumes, all lending only (SCAN-SURVEY-2.md, 2026-12-16); no subtitle packs for the test titles (SUB-SURVEY-2.md, 2026-12-17).',
  },
  {
    id: 'github-pages',
    name: "GitHub's pages (github.com)",
    hosts: ['github.com'],
    kind: 'another_site',
    tells: ['episode'],
    serves: 'repositories as web pages',
    standing: 'barred by its robots file',
    standingReadOn: '2026-12-17',
    how: "not read; a repository is read through GitHub's channels for programs (the github-api record)",
    confidenceCap: null,
    homes: [{ path: SUB2, mark: "1. **GitHub.** github.com's robots names ClaudeBot" }],
    notes: "Its robots file names ClaudeBot, Claude-User and Claude-SearchBot in a group with Disallows on paths only; the survey read that as a stop for github.com's pages (its judgment call 1, put to me).",
  },
  {
    id: 'github-api',
    name: "GitHub's channels for programs (api.github.com, raw.githubusercontent.com)",
    hosts: ['api.github.com', 'raw.githubusercontent.com'],
    kind: 'another_site',
    tells: ['episode'],
    serves: "a repository's tree and files; a site's own record sits on its path where one is written",
    standing: 'an API or a dump',
    standingReadOn: '2026-12-17',
    how: 'the API unauthenticated and raw files; their robots files answer 404',
    confidenceCap: null,
    homes: [
      { path: SUB2, mark: "I used api.github.com and raw.githubusercontent.com" },
      { path: LIST, mark: 'pages a stop; `api.github.com` and raw used' },
      { path: FINDINGS, mark: '73. **Ruled yes 2026-12-17 (my words' },
    ],
    ruledBy: 'call 73',
    ruledOn: '2026-12-17',
    notes: "Ruled by my call 73: the kitsunekko mirror is read through GitHub's channels for programs (api.github.com, raw.githubusercontent.com). As this repo reads a file that names ClaudeBot (CLAUDE.md, \"Where this project differs\"), it bars crawling the pages, not the site's channel for programs.",
  },
];
