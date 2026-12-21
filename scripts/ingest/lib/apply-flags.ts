// The apply flags (P2, P15; RM100 (b), RM103 (b), 2026-12-20): an event writer or a one-shot apply runs with --dry-run,
// or with --apply and the expectations its dry run printed (--expect-rows N, --expect-lists M, --expect-plan H, …). The
// rules every reader of them shares are written once, here:
//   - both --dry-run and --apply, or neither, is refused;
//   - an --apply missing an expectation, or holding a malformed one, is refused;
//   - a count is whole digits with no sign and no leading zero ("0" is a count): the strictest of the copies this
//     replaced (lib/volume-research-write.ts's), so "007" or "-3" is never read as a count;
//   - a plan hash is twelve lower-case hex digits.
// Each caller names the expectations it requires and keeps its own refusal words, so its output does not change; a flag
// of its own (--replace, --after, --top-up) it reads itself, before or after. Pure: it reads only the argv it is given.

/** what a count holds: whole digits, no sign, no leading zero */
export const WHOLE_COUNT = /^(?:0|[1-9]\d*)$/;
/** what a plan hash holds: twelve lower-case hex digits */
export const PLAN_HASH = /^[0-9a-f]{12}$/;

/** the word after `flag`, or null where the flag is absent or the last word */
export function flagValue(argv: readonly string[], flag: string): string | null {
  const at = argv.indexOf(flag);
  return at >= 0 && at + 1 < argv.length ? argv[at + 1] : null;
}
/** the count after `flag` (WHOLE_COUNT), or null */
export function wholeFlag(argv: readonly string[], flag: string): number | null {
  const v = flagValue(argv, flag);
  return v !== null && WHOLE_COUNT.test(v) ? Number(v) : null;
}
/** the plan hash after `flag`, --expect-plan unless named (PLAN_HASH), or null */
export function hashFlag(argv: readonly string[], flag = '--expect-plan'): string | null {
  const v = flagValue(argv, flag);
  return v !== null && PLAN_HASH.test(v) ? v : null;
}

/** what an expectation holds: a count, or a plan hash */
export type Expectation = 'count' | 'hash';
/** the expectations as read, by flag: a number for a count, the hash's text for a hash */
export type Expected<E extends Record<string, Expectation>> = { [K in keyof E]: E[K] extends 'count' ? number : string };
export type ApplyFlags<E extends Record<string, Expectation>> = { mode: 'dry' } | { mode: 'apply'; expect: Expected<E> } | { refused: string };
/** a caller's refusal words: `both` for --dry-run with --apply, `neither` for neither (`both` where the caller says the
 * two in one sentence), and `missing` for an --apply short of an expectation or holding a malformed one: one sentence
 * for any, or one a flag, the first in the order the expectations are named */
export type ApplyFlagWords<E extends Record<string, Expectation>> = { both: string; neither?: string; missing: string | { readonly [K in keyof E]: string } };

/** --dry-run, or --apply with every expectation of `expectations` (flag to kind, in the order they are checked) */
export function readApplyFlags<const E extends Record<string, Expectation>>(argv: readonly string[], expectations: E, words: ApplyFlagWords<E>): ApplyFlags<E> {
  const dry = argv.includes('--dry-run'), apply = argv.includes('--apply');
  if (dry && apply) return { refused: words.both };
  if (!dry && !apply) return { refused: words.neither ?? words.both };
  if (dry) return { mode: 'dry' };
  const expect: Record<string, number | string> = {};
  let short = false;
  for (const [flag, kind] of Object.entries(expectations)) {
    const v = kind === 'count' ? wholeFlag(argv, flag) : hashFlag(argv, flag);
    if (v !== null) { expect[flag] = v; continue; }
    if (typeof words.missing !== 'string') return { refused: words.missing[flag] };
    short = true;
  }
  if (short) return { refused: words.missing as string };
  return { mode: 'apply', expect: expect as Expected<E> };
}
