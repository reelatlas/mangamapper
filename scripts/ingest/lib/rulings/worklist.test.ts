// RM81's worklist, pure: how a cite is read, the strongest kind, what is in reach, the order and the counts. Every
// file the cases read is the case's own (a stub `look`); no clock is read.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { READ_FROM_KINDS } from '../read-from/types';
import type { RulingEntry } from './types';
import { KIND_STRENGTH, NO_KIND, NO_RECORD, countsOf, historyByName, inReach, kindsOf, movedTo, ordered, readCite, renamesOf, rowOf, scriptSpans, scriptUrls, sourceClassOf, subtitleSurvey, urlsInWords, type Look, type MoveRecord } from './worklist';

const WIKI = 'https://en.wikipedia.org/wiki/List_of_Bleach_episodes';
const FILES: Record<string, Look> = {
  'scripts/ingest/research/b1/out/bleach.json': { file: JSON.stringify({ sources: [WIKI, { url: 'en.wikipedia.org/wiki/Bleach_(manga)' }], note: 'see https://nowhere.invalid-host.example/x' }) },
  'scripts/ingest/research/b1/verify/bleach.md': { file: 'No address here, only words.' },
  'scripts/ingest/apply-x.ts': { file: 'export {}' },
  'scripts/ingest/research/b1': { dir: true },
};
const look = (p: string): Look => FILES[p] ?? null;

const entry = (o: Partial<RulingEntry>): RulingEntry => ({ seriesId: 'bleach', ruleId: 'A1', value: null, reason: 'r', ruledBy: 'Sean', ruledOn: '2026-08-24', ...o });
const none = { catalog: new Set<string>(), noFolder: new Set<string>(), emptyFolder: new Set<string>() };

describe('readCite (RM81)', () => {
  it('a URL to a known record, an archived copy, an unknown host', () => {
    expect(readCite(WIKI, look)).toMatchObject({ as: 'url', kind: 'wikipedia', archived: false });
    expect(readCite(`https://web.archive.org/web/20200101000000/${WIKI}`, look)).toMatchObject({ as: 'url', kind: 'wikipedia', archived: true });
    expect(readCite('https://nowhere.invalid-host.example/page', look)).toMatchObject({ as: 'url', site: null, kind: null });
  });
  it('a verdict path whose file holds URLs gives their kinds, once each; a verdict with none says so', () => {
    const r = readCite('scripts/ingest/research/b1/out/bleach.json', look);
    expect(r).toMatchObject({ as: 'verdict', kinds: ['wikipedia'], noRecord: 1 });
    expect(r.as === 'verdict' && r.urls).toBe(3);
    expect(readCite('scripts/ingest/research/b1/verify/bleach.md', look)).toMatchObject({ as: 'verdict', kinds: [], urls: 0 });
  });
  it('a path with nothing there is a missing file, never skipped', () => {
    expect(readCite('scripts/ingest/research/b1/out/gone.json', look)).toMatchObject({ as: 'missing file', path: 'scripts/ingest/research/b1/out/gone.json' });
    expect(readCite('scripts/ingest/apply-research-batch-12.ts#CURATED', look)).toMatchObject({ as: 'missing file' });
  });
  it('a changelog §, another repo file, a folder, free text', () => {
    expect(readCite('docs/changelog.md §12.66', look).as).toBe('record');
    expect(readCite('§12.42', look).as).toBe('record');
    expect(readCite('scripts/ingest/apply-x.ts#HEAL', look)).toMatchObject({ as: 'repo file', path: 'scripts/ingest/apply-x.ts' });
    expect(readCite('scripts/ingest/research/b1', look).as).toBe('repo file');
    expect(readCite('GamesRadar Final Chapters guide', look).as).toBe('free text');
    expect(readCite('dualshockers/comicbook/epicdope vol-34 coverage', look).as).toBe('free text');
  });
});

describe('the strongest kind and what is in reach (RM81)', () => {
  it('KIND_STRENGTH holds the register kinds, each once', () => {
    expect([...KIND_STRENGTH].sort()).toEqual([...READ_FROM_KINDS].sort());
  });
  it('the strongest kind is read across URLs and verdicts; none when no record is named', () => {
    const readings = ['https://nowhere.invalid-host.example/', 'scripts/ingest/research/b1/out/bleach.json', 'docs/changelog.md §1'].map((c) => readCite(c, look));
    expect(kindsOf(readings)).toEqual(['wikipedia']);
    expect(rowOf('m', entry({ cite: ['§12.1', 'free words'] }), look, none).strongest).toBe(NO_KIND);
    expect(rowOf('m', entry({}), look, none)).toMatchObject({ strongest: NO_KIND, cites: [], citeKinds: [] });
  });
  it('a subtitle track is in reach only for a series of ours with a folder, not named empty, resting on less than a track', () => {
    const o = { catalog: new Set(['bleach', 'btooom', 'x']), noFolder: new Set(['x']), emptyFolder: new Set(['btooom']) };
    expect(inReach('bleach', 'wikipedia', o)).toBe('subtitle track');
    expect(inReach('bleach', NO_KIND, o)).toBe('subtitle track');
    expect(inReach('bleach', 'subtitle_track', o)).toBe('none known');
    expect(inReach('bleach', 'my_viewing', o)).toBe('none known');
    expect(inReach('x', 'wikipedia', o)).toBe('none known');
    expect(inReach('btooom', 'wikipedia', o)).toBe('none known');
    expect(inReach('anilist:43', 'wikipedia', o)).toBe('none known');
  });
  it("SUB-SURVEY-3's lists are read from its words, and a moved line is refused", () => {
    const s = subtitleSurvey(readFileSync(join(process.cwd(), 'scripts/ingest/research/batch26/SUB-SURVEY-3.md'), 'utf8'));
    expect(s.noFolder.size).toBe(45);
    expect([...s.emptyFolder]).toEqual(['btooom', 'heavens-lost-property', 'naruto-shippuden']);
    expect(s.noFolder.has('yu-no-a-girl-who-chants-love-at-the-bound-of-this-world')).toBe(true);
    expect(() => subtitleSurvey('# nothing here')).toThrow('not where SUB-SURVEY-3 had it');
  });
});

describe('the order and the counts (RM81)', () => {
  const rows = [
    rowOf('b', entry({ seriesId: 's1', ruledOn: '2026-12-16', cite: [WIKI] }), look, none),
    rowOf('a', entry({ seriesId: 's2', ruledOn: '2026-08-24', cite: [WIKI] }), look, none),
    rowOf('a', entry({ seriesId: 's3', ruledOn: '2026-09-01', cite: ['§12.1'] }), look, none),
    rowOf('c', entry({ seriesId: 's4', ruledOn: '2026-12-19', cite: ['free words'] }), look, none), // the weakest kind, in the newest tier
  ];
  it('by tier, the oldest first, then the weakest strongest kind first', () => {
    expect(ordered(rows).map((r) => r.seriesId)).toEqual(['s3', 's2', 's1', 's4']);
  });
  it('every count is from the rows and sums to the row count', () => {
    const c = countsOf(rows);
    const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
    expect(c.rows).toBe(4);
    expect(c.byTier).toEqual({ revalidate: 2, reliable: 1, more_reliable: 1 });
    expect(c.byStrongest).toEqual({ wikipedia: 2, [NO_KIND]: 2 });
    expect(c.byMap).toEqual({ a: 2, b: 1, c: 1 });
    for (const o of [c.byTier, c.byMap, c.byStrongest, c.byInReach]) expect(sum(o)).toBe(4);
    expect(Object.values(c.byTierAndStrongest).reduce((a, o) => a + sum(o), 0)).toBe(4);
    expect(c.byTierAndStrongest.revalidate).toEqual({ wikipedia: 1, [NO_KIND]: 1 });
  });
});

describe('a cited file that has moved (RM81)', () => {
  // git's renames as `git log --diff-filter=R --name-status --format=` prints them, newest first
  const LOG = [
    'R100\tscripts/ingest/research/b1/mid.json\tscripts/ingest/research/b2/out/bleach.json',
    '',
    'R099\tscripts/ingest/apply-old.ts\tscripts/ingest/history/apply-old-renamed.ts',
    'R095\tscripts/ingest/research/b1/old.json\tscripts/ingest/research/b1/mid.json',
    'R090\tscripts/ingest/apply-old.ts\tscripts/ingest/apply-older-guess.ts',
    'M\tscripts/ingest/other.ts',
  ].join('\n');
  const HERE: Record<string, Look> = {
    'scripts/ingest/research/b2/out/bleach.json': { file: JSON.stringify({ sources: [WIKI] }) },
    'scripts/ingest/history/apply-old-renamed.ts': { file: 'export {}' },
    'scripts/ingest/history/apply-batch-7.ts': { file: 'export {}' },
    'scripts/ingest/history/a/twice.ts': { file: '' },
    'scripts/ingest/history/b/twice.ts': { file: '' },
  };
  const here = (p: string): Look => HERE[p] ?? null;
  const moves: MoveRecord = { renames: renamesOf(LOG), history: historyByName(Object.keys(HERE).filter((p) => p.startsWith('scripts/ingest/history/'))) };

  it("git's renames are chained to the path they reached, the newest rename winning", () => {
    const r = renamesOf(LOG);
    expect(r.get('scripts/ingest/research/b1/old.json')).toBe('scripts/ingest/research/b2/out/bleach.json');
    expect(r.get('scripts/ingest/apply-old.ts')).toBe('scripts/ingest/history/apply-old-renamed.ts');
    expect(r.has('scripts/ingest/other.ts')).toBe(false);
  });
  it("git's record finds a moved verdict, and its kinds are read where it is now", () => {
    expect(movedTo('scripts/ingest/research/b1/old.json', here, moves)).toEqual({ now: 'scripts/ingest/research/b2/out/bleach.json', by: 'git' });
    const r = readCite('scripts/ingest/research/b1/old.json §2', here, moves);
    expect(r).toMatchObject({ as: 'moved', path: 'scripts/ingest/research/b1/old.json', now: 'scripts/ingest/research/b2/out/bleach.json', by: 'git', kinds: ['wikipedia'] });
    expect(rowOf('m', entry({ cite: ['scripts/ingest/research/b1/old.json'] }), here, none, moves)).toMatchObject({
      citeKinds: ['moved: scripts/ingest/research/b2/out/bleach.json (wikipedia)'], strongest: 'wikipedia',
      moved: [{ from: 'scripts/ingest/research/b1/old.json', now: 'scripts/ingest/research/b2/out/bleach.json', by: 'git' }],
    });
  });
  it('failing git, the one file of the same name under the history folder', () => {
    expect(readCite('scripts/ingest/apply-batch-7.ts#CURATED', here, moves)).toMatchObject({ as: 'moved', now: 'scripts/ingest/history/apply-batch-7.ts', by: 'history', kinds: [] });
    expect(readCite('scripts/ingest/apply-old.ts', here, moves)).toMatchObject({ as: 'moved', now: 'scripts/ingest/history/apply-old-renamed.ts', by: 'git' });
  });
  it('a cite neither finds stays a missing file, and two of one name are no answer', () => {
    expect(readCite('scripts/ingest/research/b9/gone.json', here, moves)).toMatchObject({ as: 'missing file', path: 'scripts/ingest/research/b9/gone.json' });
    expect(readCite('scripts/ingest/twice.ts', here, moves).as).toBe('missing file');
    expect(readCite('scripts/ingest/apply-batch-7.ts', here).as).toBe('missing file');
  });
});


describe('URLs named in a cited script, a source of their own kind (RM81 call 5)', () => {
  // a script as the history folder holds them: a comment, a map of notes, a regex, a template that builds an address,
  // a note template around a substitution, and a division that must not open a regex
  const SCRIPT = [
    '// read from https://trigun.fandom.com/wiki/Episodes and the licensor, www.toei-anim.co.jp',
    "const NOTES: Record<string, string> = { 'trigun#3': 'per animefillerguide.com/anime/trigun', 'trigun#4': \"see https://nowhere.invalid-host.example/p\" };",
    'const WIKI = /^https?:\\/\\/(?:www\\.)?en.wikipedia.org\\/wiki\\//;',
    'const half = episodes / 2 / 1; // https://mangadex.org/title/x',
    'const page = `https://anilist.co/anime/${id}/`;',
    'const note = `${prior} read live: https://lineup.toei-anim.co.jp/ja/x/`;',
    'export {};',
  ].join('\n');
  const S: Record<string, Look> = {
    'scripts/ingest/apply-here.ts': { file: SCRIPT },
    'scripts/ingest/history/apply-moved.ts': { file: '// https://mangadex.org/title/y' },
    'scripts/ingest/research/b1/out/bleach.json': FILES['scripts/ingest/research/b1/out/bleach.json'],
  };
  const sl = (p: string): Look => S[p] ?? null;
  const moves: MoveRecord = { renames: renamesOf('R100\tscripts/ingest/apply-moved.ts\tscripts/ingest/history/apply-moved.ts'), history: new Map() };

  it('reads a comment and a map, skips a regex and a built address, and reads a note template', () => {
    const u = scriptUrls(SCRIPT);
    expect(u.read).toEqual([
      'https://trigun.fandom.com/wiki/Episodes', 'www.toei-anim.co.jp',
      'animefillerguide.com/anime/trigun', 'https://nowhere.invalid-host.example/p',
      'https://mangadex.org/title/x', 'https://lineup.toei-anim.co.jp/ja/x/',
    ]);
    expect(u.skipped).toEqual([{ url: 'en.wikipedia.org', in: 'regex' }, { url: 'https://anilist.co/anime/${id}/', in: 'template' }]);
  });
  it('the lexer tells a division from a regex, and a template with a substitution from a plain one', () => {
    expect(scriptSpans('const a = b / c / d;')).toEqual([]);
    expect(scriptSpans('const h = (a + b) / 2 / c[0] / 3;')).toEqual([]);
    expect(scriptSpans('return /x\\/y[/]/g.test(s)').map((x) => x.as)).toEqual(['regex']);
    expect(scriptSpans('f(`a ${g(`b ${"c"}`)} d`, `plain`)').map((x) => x.as)).toEqual(['string', 'template', 'template', 'string']);
    expect(urlsInWords('lib.ts and kingdom.fandom and en.wikipedia.org')).toEqual(['en.wikipedia.org']);
  });
  it("matches TypeScript's own parser over every script in the history folder", () => {
    const dir = join(process.cwd(), 'scripts/ingest/history');
    const files = readdirSync(dir).filter((f) => f.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(50);
    for (const f of files) {
      const text = readFileSync(join(dir, f), 'utf8');
      const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true);
      const read = new Set<string>();
      const skipped = new Set<string>();
      const comments = new Set<number>();
      const comment = (r: ts.CommentRange) => {
        if (comments.has(r.pos)) return;
        comments.add(r.pos);
        for (const u of urlsInWords(text.slice(r.pos + 2, r.kind === ts.SyntaxKind.MultiLineCommentTrivia ? r.end - 2 : r.end))) read.add(u);
      };
      const visit = (n: ts.Node) => {
        for (const r of [...(ts.getLeadingCommentRanges(text, n.pos) ?? []), ...(ts.getTrailingCommentRanges(text, n.end) ?? [])]) comment(r);
        const raw = text.slice(n.getStart(sf) + 1, n.end - 1);
        if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) for (const u of urlsInWords(raw)) read.add(u);
        else if (ts.isTemplateExpression(n)) for (const u of urlsInWords(raw)) (u.includes('${') ? skipped : read).add(u);
        else if (ts.isRegularExpressionLiteral(n)) for (const u of urlsInWords(text.slice(n.getStart(sf), n.end))) skipped.add(u);
        n.forEachChild(visit);
      };
      visit(sf);
      visit(sf.endOfFileToken);
      const mine = scriptUrls(text);
      expect([...mine.read].sort(), f).toEqual([...read].sort());
      expect(mine.skipped.map((x) => x.url).sort(), f).toEqual([...skipped].filter((u) => !read.has(u)).sort());
    }
  });
  it('a ruling gets the kinds its cited scripts name, a moved script read where it now is, each kind once', () => {
    const row = rowOf('m', entry({ cite: ['scripts/ingest/apply-here.ts#NOTES', 'scripts/ingest/apply-moved.ts'] }), sl, none, moves);
    expect(row.moved).toEqual([{ from: 'scripts/ingest/apply-moved.ts', now: 'scripts/ingest/history/apply-moved.ts', by: 'git' }]);
    expect(row.named_in_script).toEqual(['scan_reader', 'licensor', 'a_fan_wiki', 'anime_filler_guide', NO_RECORD]);
    expect(rowOf('m', entry({ cite: ['scripts/ingest/apply-moved.ts'] }), sl, none, moves).named_in_script).toEqual(['scan_reader']);
  });
  it("a ruling with a verdict and a script: its strongest from the verdict alone", () => {
    const row = rowOf('m', entry({ cite: ['scripts/ingest/research/b1/out/bleach.json', 'scripts/ingest/apply-here.ts'] }), sl, none);
    expect(row.strongest).toBe('wikipedia');
    expect(row.named_in_script[0]).toBe('scan_reader');
    expect(sourceClassOf(row)).toBe('verdict kinds');
  });
  it('a ruling whose only kinds are named in a script sorts with none, and the counts sum', () => {
    const scriptOnly = rowOf('a', entry({ seriesId: 's1', cite: ['scripts/ingest/apply-moved.ts'] }), sl, none, moves);
    const nothing = rowOf('b', entry({ seriesId: 's2', cite: ['free words'] }), sl, none);
    const verdict = rowOf('a', entry({ seriesId: 's0', cite: [WIKI] }), sl, none);
    const fresh = rowOf('a', entry({ seriesId: 's3', ruledOn: '2026-12-16', cite: ['scripts/ingest/apply-moved.ts'] }), sl, none, moves);
    expect(scriptOnly).toMatchObject({ strongest: NO_KIND, named_in_script: ['scan_reader'] });
    expect(sourceClassOf(scriptOnly)).toBe('script only');
    expect(ordered([verdict, nothing, fresh, scriptOnly]).map((r) => r.seriesId)).toEqual(['s1', 's2', 's0', 's3']);
    const c = countsOf([verdict, nothing, fresh, scriptOnly]);
    expect(c.withNamedInScript).toBe(2);
    expect(c.scriptOnly).toBe(2);
    expect(c.byTierAndSource).toEqual({ revalidate: { 'verdict kinds': 1, 'script only': 1, none: 1 }, reliable: { 'verdict kinds': 0, 'script only': 1, none: 0 } });
    expect(Object.values(c.byTierAndSource).reduce((a, o) => a + Object.values(o).reduce((x, y) => x + y, 0), 0)).toBe(4);
  });
});
