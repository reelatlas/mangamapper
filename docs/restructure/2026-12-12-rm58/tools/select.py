"""RM58, wave 2: pick the rows a checker reads, and write one claims file a checker.

Usage: python3 -I select.py <scratchpad>/rm58 <checker> [<checker> ...]     (c1, c2, c3, c4)

The rule, by letter: every row the worker's closing ten lines name (its strongest findings); every row at level
`reasoned` (F has 128, one a census class: 30 of them, drawn with a fixed seed); and the rows in PICKED below,
which are the ones a call of mine will rest on, named by hand from the reports. A claims line carries the row
as the worker wrote it, less nothing, plus `worker`; a `saved` path is made absolute into the worker's folder,
so a checker can fall back on a saved page that now refuses (and says so). The worker's report, its other
files and its scripts are not given to a checker.
Writes <pass>/checks/<checker>.jsonl and prints the count by letter. Ends 1 on a picked id that is not a row.
"""
import json
import os
import random
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHECKERS = {
    "c1": "DEHG",  # the pipeline, the lost anchors, the lock
    "c2": "ACFJ",  # the model, the stored disagreements, the census, the names
    "c3": "BIKL",  # the sources' terms, the app, konomi, Lovable
    "c4": "MN",  # the two practices, read off the makers' pages
}
PICKED = {
    "A": "9 10 31 36 33 45 46 32 60 19 16 17 37 7",
    "B": "14 16 17 18 44 62 63 48 42 43 49 54 58 2 6 20 31 33 35 10 3 11 59 60 66",
    "C": "24 25 26 28 29 18 20 21 32 36 39 42 40 58 48",
    "D": "9 57 58 59 10 11 13 14 16 17 18 21 22 24 47 48 53 56 44 7 8 34 52 60",
    "E": "4 5 7 8 9 10 11 12 13 14 15 20 21 28 29 30 31 34",
    "F": "168 169 182 189 190 203 204 179 180 177 178 197",
    "G": "13 14 19 24 7 25 26 22 23 15 20 28",
    "H": "8 9 10 11 13 20 22 31 34 35",
    "I": "64 65 66 25 26 27 79 80 12 13 24 41 19 22 23 75",
    "J": "11 46 28 29 30 21 25 70 71 39 40 20 24 62 65",
    "K": "48 49 50 51 52 59 18 19 6 47 26",
    "L": "26 29 50 43 51 44 22 49 23 35 36 2 5 8 4",
    "M": "17 22 61 62 63 70 71 40 52 20 25 14 65 66 67 68 28 18 33 76",
    "N": "72 13 23 26 33 48 4 35 31 49 70",
}
F_SAMPLE, SEED = 30, 58


def main(pad, checkers):
    bad = 0
    for c in checkers:
        out, counts = [], {}
        for L in CHECKERS[c]:
            folder = os.path.join(pad, L)
            path = os.path.join(folder, "rows.jsonl")
            if not os.path.isfile(path):
                print(f"{c}: no rows for {L} yet")
                bad += 1
                continue
            rows = [json.loads(x) for x in open(path, encoding="utf-8") if x.strip()]
            by_id = {r["id"]: r for r in rows}
            p = L.lower()
            report = os.path.join(HERE, L, "findings.md")
            text = open(report, encoding="utf-8").read() if os.path.isfile(report) else ""
            tail = text[text.rfind("\n---") :] if "\n---" in text else text[-1800:]
            want = set(re.findall(rf"\b{p}-\d+\b", tail))
            reasoned = sorted(r["id"] for r in rows if r["level"] == "reasoned")
            if L == "F":
                random.Random(SEED).shuffle(reasoned)
                reasoned = reasoned[:F_SAMPLE]
            want |= set(reasoned)
            for n in PICKED[L].split():
                if f"{p}-{n}" not in by_id:
                    print(f"{c}: picked {p}-{n} is not a row")
                    bad += 1
                want.add(f"{p}-{n}")
            ids = sorted((i for i in want if i in by_id), key=lambda i: int(i.split("-")[1]))
            for i in ids:
                r = dict(by_id[i])
                r["worker"] = L
                if r.get("saved") and not os.path.isabs(r["saved"]):
                    r["saved"] = os.path.join(folder, r["saved"])
                out.append(r)
            counts[L] = len(ids)
        dst = os.path.join(HERE, "checks", f"{c}.jsonl")
        with open(dst, "w", encoding="utf-8") as f:
            for r in out:
                f.write(json.dumps(r, ensure_ascii=False) + "\n")
        print(f"{c}: {len(out)} claims {counts} -> {dst}")
    return 1 if bad else 0


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(sys.argv[1], sys.argv[2:]))
