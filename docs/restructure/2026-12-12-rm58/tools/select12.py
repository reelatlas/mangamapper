"""RM58 question 12: pick the rows a checker reads, and write one claims file a checker.

Usage: python3 -I select12.py        (writes checks/q12-c1.jsonl to q12-c4.jsonl, prints the count by worker)

The rule. For a family worker: every row named by a rule whose verdict is `contradicts`, `unclear`, `stale` or
`unheld`, every row of a rule whose `held_by_checked` is false, and every row a question of mine names. For the
four workers of 12a: every row their closing files name (pairs, says, rates, shapes, steps, verdict_shape, and for
`sites` the rows of the ten most cited sites and of the cut-off notes). A claims line is the row as the worker
wrote it, plus `worker` and, for a family row, `rule` and `verdict` (the worker's verdict on the rule the row
stands behind, which is the claim being checked). A worker's report and its other files are not given to a checker.
Past 90 rows a checker, the rows of `contradicts` and of questions stay and the rest are drawn with a fixed seed.
"""
import json
import os
import random

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Q = os.path.join(HERE, "q12")
CHECKERS = {
    "q12-c1": ["method", "sites", "restates", "overturned"],
    "q12-c2": ["fam-A", "fam-CV", "fam-T"],
    "q12-c3": ["fam-N", "fam-I", "fam-G"],
    "q12-c4": ["fam-R", "fam-P", "words"],
}
FILES_12A = ["pairs.jsonl", "says.jsonl", "rates.jsonl", "shapes.jsonl", "steps.jsonl", "verdict_shape.jsonl",
             "crossings.jsonl", "sets.jsonl"]
WEIGHTY = ("contradicts", "unclear", "stale", "unheld")
CAP = 90


def lines(path):
    if not os.path.isfile(path):
        return []
    return [json.loads(l) for l in open(path, encoding="utf-8") if l.strip().startswith("{")]


def pick(worker):
    rows = {r["id"]: r for r in lines(os.path.join(Q, worker, "rows.jsonl"))}
    must, may = {}, {}
    for rule in lines(os.path.join(Q, worker, "rules.jsonl")):
        weighty = rule["verdict"] in WEIGHTY or rule.get("held_by_checked") is False
        if not weighty:
            continue
        for i in rule.get("rows") or []:
            into = must if rule["verdict"] == "contradicts" else may
            into.setdefault(i, {"rule": rule["id"], "verdict": rule["verdict"]})
    for q in lines(os.path.join(Q, worker, "questions.jsonl")):
        for i in q.get("rows") or []:
            must.setdefault(i, {"rule": q.get("rule"), "verdict": "question"})
    for name in FILES_12A:
        for line in lines(os.path.join(Q, worker, name)):
            for i in line.get("rows") or []:
                (must if name in ("pairs.jsonl", "rates.jsonl") else may).setdefault(i, {})
    if worker == "sites":
        top = sorted(lines(os.path.join(Q, worker, "sites.jsonl")), key=lambda s: -s.get("cited", 0))[:10]
        for s in top:
            for i in s.get("rows") or []:
                may.setdefault(i, {})
    out = []
    for group in (must, {k: v for k, v in may.items() if k not in must}):
        for i, extra in group.items():
            if i in rows:
                out.append((group is must, {**rows[i], "worker": worker, **extra}))
    return out


def main():
    os.makedirs(os.path.join(HERE, "checks"), exist_ok=True)
    for checker, workers in CHECKERS.items():
        picked = []
        for w in workers:
            picked += pick(w)
        must = [r for m, r in picked if m]
        may = [r for m, r in picked if not m]
        random.Random(12).shuffle(may)
        keep = must + may[: max(0, CAP - len(must))]
        with open(os.path.join(HERE, "checks", checker + ".jsonl"), "w", encoding="utf-8") as f:
            for r in keep:
                f.write(json.dumps(r, ensure_ascii=False) + "\n")
        by = {}
        for r in keep:
            by[r["worker"]] = by.get(r["worker"], 0) + 1
        print(checker, len(keep), "rows", by, f"(must {len(must)}, drawn {len(keep) - len(must)} of {len(may)})")


main()
