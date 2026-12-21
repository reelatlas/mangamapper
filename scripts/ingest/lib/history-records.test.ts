// The system census's history-records check (P34; RM103 (m), 2026-12-20): every script in history/ says where
// its rulings live. The check itself is scripts/restructure/history-records.ts; it lives there, not in lib/, so
// it is in no edge bundle (P3), and its cases sit here, where the test run reads them.
import { describe, expect, it } from 'vitest';
import { NO_RULINGS, changelogSections, historyRecordCheck, readHistoryTable } from '../../restructure/history-records';

const README = [
  '# history',
  '',
  '| file | class |',
  '|---|---|',
  '| named.ts | history |',
  '| by-file.ts | history — batch 9 (P34; rulings in lib/rulings/applied/batch-9.ts) |',
  '| by-glob.ts | history — batch 20 (P34; rulings in lib/rulings/applied/batch-20-waves-*.ts) |',
  '| by-section.ts | history — a rule\'s repair (P34; §12.199) |',
  `| none.ts | history — ${NO_RULINGS} a healer, superseded |`,
  '| bare.ts | history |',
  '| gone-file.ts | history — (P34; rulings in lib/rulings/applied/batch-99.ts) |',
  '| gone-section.ts | history — (P34; §12.999) |',
  '| apply-wave1.ts | history |',
].join('\n');

const CHANGELOG = ['# Changelog', '', '## 12. Build order & status', '', '199. ✅ **A section.**', '   9. not a section, indented', '', '### a later list', '', '300. not under ## 12.'].join('\n');

const RULINGS = [
  { path: 'lib/rulings/applied/batch-9.ts', text: '// batch 9' },
  { path: 'lib/rulings/applied/batch-20-waves-1-8.ts', text: '// batch 20' },
  { path: 'lib/rulings/applied/batch-21.ts', text: "const W1 = `${H}/batch21-apply-wave1.ts`; // and scripts/ingest/history/named.ts" },
];

const check = (scripts: string[]) => historyRecordCheck({ scripts, readme: README, rulings: RULINGS, changelog: CHANGELOG });

describe('history records (P34)', () => {
  it('reads the README table, file to class cell', () => {
    const rows = readHistoryTable(README);
    expect(rows.get('by-section.ts')).toBe("history — a rule's repair (P34; §12.199)");
    expect(rows.has('file')).toBe(false);
    expect(rows.size).toBe(9);
  });

  it('reads the changelog sections of ## 12. only, unindented', () => {
    expect([...changelogSections(CHANGELOG)]).toEqual([199]);
  });

  it('(a) passes a script a rulings file names', () => {
    expect(check(['named.ts'])).toMatchObject({ named: ['named.ts'], bad: [] });
  });

  it('(b) passes a row that names a rulings file that exists, or a pattern that matches one', () => {
    expect(check(['by-file.ts', 'by-glob.ts'])).toMatchObject({ pointer: ['by-file.ts', 'by-glob.ts'], bad: [] });
  });

  it('(b) passes a row that names a changelog section that exists', () => {
    expect(check(['by-section.ts'])).toMatchObject({ pointer: ['by-section.ts'], bad: [] });
  });

  it('(c) passes a row that says it holds no rulings, in the fixed phrase', () => {
    expect(check(['none.ts'])).toMatchObject({ none: ['none.ts'], bad: [] });
  });

  it('fails a script with no README row', () => {
    expect(check(['missing.ts']).bad).toEqual([{ file: 'missing.ts', why: 'no README row' }]);
  });

  it('fails a row whose pointer names a rulings file that does not exist', () => {
    expect(check(['gone-file.ts']).bad).toEqual([{ file: 'gone-file.ts', why: 'names lib/rulings/applied/batch-99.ts, which does not exist' }]);
  });

  it('fails a row whose pointer names a changelog section that does not exist', () => {
    expect(check(['gone-section.ts']).bad).toEqual([{ file: 'gone-section.ts', why: 'names §12.999, which does not exist' }]);
  });

  it('fails a row with no pointer, no phrase, that no rulings file names', () => {
    expect(check(['bare.ts']).bad).toEqual([{ file: 'bare.ts', why: 'no record' }]);
  });

  it('reads a name whole: batch21-apply-wave1.ts does not name apply-wave1.ts', () => {
    expect(check(['apply-wave1.ts']).bad.map((b) => b.file)).toEqual(['apply-wave1.ts']);
  });
});
