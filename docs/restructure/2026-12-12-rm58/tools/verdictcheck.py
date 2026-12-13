"""RM58, wave 2: check a checker's verdicts before it replies.

Usage: python3 -I verdictcheck.py <claims file> <verdicts file>

Each line of the verdicts file is a JSON object: `id` (a claim's id), `verdict` (confirmed | corrected |
could not reach | wrong), `found` (the words or the figure the checker itself read or counted), `how` (the file
and line read, the command run, the page fetched), `correction` (the right words or figure, for corrected and
wrong; else null). It proves: every claim has exactly one verdict, every verdict is one of the four, a
corrected or wrong row says what is right, and no verdict names an id the claims file lacks. It does not prove
that a verdict is right. Prints each fault, then the count by verdict, then `ok` or `<n> failing`; exit 1 on any.
"""
import collections
import json
import sys

VERDICTS = {"confirmed", "corrected", "could not reach", "wrong"}


def main(claims_path, verdicts_path):
    claims = [json.loads(x)["id"] for x in open(claims_path, encoding="utf-8") if x.strip()]
    bad, seen, by = 0, collections.Counter(), collections.Counter()
    for n, line in enumerate(open(verdicts_path, encoding="utf-8"), 1):
        if not line.strip():
            continue
        try:
            v = json.loads(line)
        except Exception as e:
            print(f"line {n}: not JSON: {e}")
            bad += 1
            continue
        miss = [k for k in ("id", "verdict", "found", "how", "correction") if k not in v]
        if miss:
            print(f"line {n}: missing {miss}")
            bad += 1
            continue
        if v["id"] not in claims:
            print(f"line {n}: {v['id']!r} is not a claim")
            bad += 1
            continue
        seen[v["id"]] += 1
        if v["verdict"] not in VERDICTS:
            print(f"line {n}: verdict {v['verdict']!r}")
            bad += 1
            continue
        by[v["verdict"]] += 1
        if v["verdict"] in ("corrected", "wrong") and not v["correction"]:
            print(f"line {n}: {v['id']} is {v['verdict']} with no correction")
            bad += 1
        if not v["how"]:
            print(f"line {n}: {v['id']} does not say how it was read")
            bad += 1
    for i in claims:
        if seen[i] != 1:
            print(f"{i}: {seen[i]} verdicts")
            bad += 1
    print(f"{len(claims)} claims: " + ", ".join(f"{by[k]} {k}" for k in sorted(VERDICTS)))
    print("ok" if bad == 0 else f"{bad} failing")
    return 1 if bad else 0


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(sys.argv[1], sys.argv[2]))
