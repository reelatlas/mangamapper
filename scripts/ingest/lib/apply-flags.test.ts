// The apply flags' shared rules (lib/apply-flags.ts; RM100 (b), RM103 (b), 2026-12-20): both or neither refused, an
// --apply short of an expectation refused, a count whole digits with no leading zero, a hash twelve hex digits; each
// caller's own words kept. The callers in the lib and the batch helper read through it, so the strict count holds there.
import { describe, expect, it } from 'vitest';
import { PLAN_HASH, WHOLE_COUNT, flagValue, hashFlag, readApplyFlags, wholeFlag } from './apply-flags';
import { readEmptyingFlags, readFlags, readListFlags, readTopUpFlags } from './episode-chapters-write';
import { volumeTableMode } from './volume-research-write';
import { readMode } from '../research/batch26/w1-common';

const H = '0123456789ab';
const WORDS = { both: 'both words', neither: 'neither words', missing: 'missing words' };

describe('the words after a flag', () => {
  it('reads the next word, or null where the flag is absent or last', () => {
    expect(flagValue(['--apply', '--expect-rows', '5'], '--expect-rows')).toBe('5');
    expect(flagValue(['--apply'], '--expect-rows')).toBeNull();
    expect(flagValue(['--apply', '--expect-rows'], '--expect-rows')).toBeNull();
    expect(flagValue(['--expect-rows', '--expect-plan', H], '--expect-rows')).toBe('--expect-plan');
  });
  it('a count is whole digits, no sign, no leading zero; 0 is a count', () => {
    for (const ok of ['0', '5', '15637', '100']) expect(wholeFlag(['--n', ok], '--n'), ok).toBe(Number(ok));
    for (const bad of ['', '-3', '+3', '007', '00', '1.5', '5x', ' 5', '1e3', 'many', '--expect-plan']) expect(wholeFlag(['--n', bad], '--n'), bad).toBeNull();
    expect(WHOLE_COUNT.test('012')).toBe(false);
  });
  it('a plan hash is twelve lower-case hex digits, after --expect-plan unless another flag is named', () => {
    expect(hashFlag(['--expect-plan', H])).toBe(H);
    expect(hashFlag(['--other', H], '--other')).toBe(H);
    for (const bad of ['0123456789a', '0123456789abc', '0123456789AB', '0123456789ag', '', 'f6d50f1ed2c6 ']) expect(hashFlag(['--expect-plan', bad]), bad).toBeNull();
    expect(PLAN_HASH.test('f6d50f1ed2c6')).toBe(true);
  });
});

describe('readApplyFlags', () => {
  const E = { '--expect-rows': 'count', '--expect-plan': 'hash' } as const;
  it('both --dry-run and --apply, or neither, is refused in the caller\'s words', () => {
    expect(readApplyFlags(['--dry-run', '--apply', '--expect-rows', '1', '--expect-plan', H], E, WORDS)).toEqual({ refused: 'both words' });
    expect(readApplyFlags([], E, WORDS)).toEqual({ refused: 'neither words' });
    expect(readApplyFlags(['--expect-rows', '1'], E, { both: 'one of the two', missing: 'm' })).toEqual({ refused: 'one of the two' });
  });
  it('a dry run needs no expectation and reads none', () => {
    expect(readApplyFlags(['--dry-run'], E, WORDS)).toEqual({ mode: 'dry' });
    expect(readApplyFlags(['--dry-run', '--expect-rows', 'nonsense'], E, WORDS)).toEqual({ mode: 'dry' });
  });
  it('an apply reads every expectation the caller names, in any order of the argv', () => {
    expect(readApplyFlags(['--expect-plan', H, '--apply', '--expect-rows', '12'], E, WORDS)).toEqual({ mode: 'apply', expect: { '--expect-rows': 12, '--expect-plan': H } });
    expect(readApplyFlags(['--apply', '--expect-plan', H], { '--expect-plan': 'hash' }, WORDS)).toEqual({ mode: 'apply', expect: { '--expect-plan': H } });
  });
  it('an apply short of an expectation, or holding a malformed one, is refused in one sentence', () => {
    for (const argv of [['--apply'], ['--apply', '--expect-rows', '1'], ['--apply', '--expect-plan', H], ['--apply', '--expect-rows', '01', '--expect-plan', H], ['--apply', '--expect-rows', '1', '--expect-plan', 'ABCDEF012345']])
      expect(readApplyFlags(argv, E, WORDS), argv.join(' ')).toEqual({ refused: 'missing words' });
  });
  it('or in a sentence a flag, the first missing in the order the caller names them', () => {
    const words = { both: 'b', missing: { '--expect-rows': 'no rows', '--expect-plan': 'no plan' } };
    expect(readApplyFlags(['--apply'], E, words)).toEqual({ refused: 'no rows' });
    expect(readApplyFlags(['--apply', '--expect-plan', H], E, words)).toEqual({ refused: 'no rows' });
    expect(readApplyFlags(['--apply', '--expect-rows', '3'], E, words)).toEqual({ refused: 'no plan' });
  });
});

describe('the callers read through it', () => {
  const lists = ['--expect-lists', '3', '--expect-plan', H];
  it('a leading zero is no count in any of them (the strictest copy, kept)', () => {
    expect('refused' in readFlags(['--apply', '--expect-rows', '07'])).toBe(true);
    expect('refused' in readListFlags(['--apply', '--expect-rows', '07', ...lists])).toBe(true);
    expect('refused' in readTopUpFlags(['--apply', '--expect-rows', '07', ...lists])).toBe(true);
    expect('refused' in readEmptyingFlags(['--apply', '--expect-rows', '07', '--expect-plan', H])).toBe(true);
    expect('refused' in volumeTableMode(['--apply', '--expect-rows', '07', '--expect-plan', H])).toBe(true);
    expect('refused' in readMode(['--apply', '--expect-changes', '07', '--expect-plan', H])).toBe(true);
  });
  it('each keeps its own words and its own shape', () => {
    expect(readFlags(['--dry-run', '--apply'])).toEqual({ refused: 'give --dry-run or --apply, never both' });
    expect(readFlags([])).toEqual({ refused: 'give --dry-run (writes nothing) or --apply --expect-rows N (writes the rows)' });
    expect(readFlags(['--apply'])).toEqual({ refused: '--apply needs --expect-rows N, the row count of the dry run that was read' });
    expect(readListFlags(['--dry-run', '--replace'])).toEqual({ refused: '--replace goes with --apply, never with --dry-run (a dry run lists every replacement)' });
    expect(readListFlags(['--dry-run', '--apply', '--replace'])).toEqual({ refused: 'give --dry-run or --apply, never both' });
    expect(readListFlags(['--apply', '--expect-rows', '0', ...lists])).toEqual({ mode: 'apply', expectRows: 0, expectLists: 3, expectPlan: H, replace: false });
    expect(readEmptyingFlags(['--dry-run', '--replace'])).toEqual({ refused: 'an emptying replaces nothing: --replace is refused' });
    expect(readEmptyingFlags([])).toEqual({ refused: 'give --dry-run (writes nothing) or --apply --expect-rows N --expect-plan H (empties the positions)' });
    expect(volumeTableMode([])).toEqual({ refused: 'give exactly one of --dry-run (writes nothing) and --apply --expect-rows N --expect-plan H' });
    expect(readMode([])).toEqual({ refused: 'give exactly one of --dry-run or --apply --expect-changes N --expect-plan H' });
    expect(readMode(['--apply', '--expect-changes', '9'])).toEqual({ refused: '--apply needs --expect-changes N and --expect-plan H, the dry run\'s' });
    expect(readMode(['--apply', '--expect-changes', '9', '--expect-plan', 'f6d50f1ed2c6'])).toEqual({ mode: 'apply', expectChanges: 9, expectPlan: 'f6d50f1ed2c6' });
  });
});
