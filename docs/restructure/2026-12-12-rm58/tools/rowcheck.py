"""RM58: check a worker's rows before it replies.

Usage: python3 -I rowcheck.py <the worker's folder>

Reads <folder>/rows.jsonl, one JSON object a line, with these keys:
  id      the worker's letter and a number, unique ("a-12")
  q       the question of RM58 the row answers, 1 to 11
  claim   one sentence, what the row says
  kind    code | doc | data | web
  source  code, doc: the file's absolute path; data: the q.mjs path or the script that printed it; web: the URL
  line    code, doc: the line the quote starts at; data, web: null
  quote   the exact words; "..." splits a quote into parts, each found in order
  saved   data: the file holding the output, in this folder; web: the saved page, or null when only the fetcher read it
  read_by web only: "curl", "browser" (my Chrome, the page's text saved whole) or "fetcher"
  date    the day read, yyyy-mm-dd
  level   measured | reasoned | asserted
  check   what would confirm the row, for a checker

What it proves: every line parses and has its keys; a code or doc quote stands in its file within five lines
of its line; a data quote stands in its saved output; a web quote stands in its saved page (tags dropped).
What it does not prove: that the claim reads the words rightly, or that a page the fetcher alone read says
them (those rows are counted "unproven" and a checker reads them first).
Prints each failing row, then a count by kind, then `ok` or `<n> failing`. Exit 1 when any fail.
"""
import html
import json
import os
import re
import sys

KEYS = ["id", "q", "claim", "kind", "source", "line", "quote", "saved", "date", "level", "check"]
KINDS = {"code", "doc", "data", "web"}
LEVELS = {"measured", "reasoned", "asserted"}
SLACK = 5


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


def parts_of(quote):
    return [norm(p) for p in quote.split("...") if norm(p)]


def found_in(text, quote):
    pos = 0
    for part in parts_of(quote):
        i = text.find(part, pos)
        if i < 0:
            return part
        pos = i + len(part)
    return None


def strip_tags(s):
    s = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", s)
    s = re.sub(r"(?s)<[^>]+>", " ", s)
    return html.unescape(s)


def read(path):
    with open(path, encoding="utf-8", errors="replace") as f:
        return f.read()


def main(folder):
    path = os.path.join(folder, "rows.jsonl")
    if not os.path.isfile(path):
        print(f"no {path}")
        return 1
    bad = 0
    seen = set()
    counts = {k: 0 for k in KINDS}
    unproven = 0
    cache = {}

    def fail(n, msg):
        nonlocal bad
        bad += 1
        print(f"line {n}: {msg}")

    with open(path, encoding="utf-8") as f:
        for n, line in enumerate(f, 1):
            if not line.strip():
                continue
            try:
                row = json.loads(line)
            except Exception as e:
                fail(n, f"not JSON: {e}")
                continue
            missing = [k for k in KEYS if k not in row]
            if missing:
                fail(n, f"missing {missing}")
                continue
            if row["id"] in seen:
                fail(n, f"id {row['id']!r} twice")
            seen.add(row["id"])
            if row["kind"] not in KINDS:
                fail(n, f"kind {row['kind']!r}")
                continue
            if row["level"] not in LEVELS:
                fail(n, f"level {row['level']!r}")
            if not isinstance(row["q"], int) or not 1 <= row["q"] <= 12:
                fail(n, f"q {row['q']!r} is not 1 to 12")
            if not parts_of(row["quote"] or ""):
                fail(n, "no quote")
                continue
            if not row["source"]:
                fail(n, "no source")
                continue
            counts[row["kind"]] += 1
            kind = row["kind"]

            if kind in ("code", "doc"):
                src = row["source"]
                if not os.path.isabs(src) or not os.path.isfile(src):
                    fail(n, f"no file at {src!r} (an absolute path)")
                    continue
                if not isinstance(row["line"], int) or row["line"] < 1:
                    fail(n, f"line {row['line']!r}")
                    continue
                if src not in cache:
                    cache[src] = read(src).split("\n")
                lines = cache[src]
                first = parts_of(row["quote"])[0]
                lo = max(0, row["line"] - 1 - SLACK)
                # the quote may start up to SLACK lines off its line, and run on from there
                starts = norm(" ".join(lines[lo : row["line"] + SLACK + first.count(" ") // 3 + 2]))
                rest = norm(" ".join(lines[lo:]))
                if first[:60] not in starts:
                    fail(n, f"quote does not start within {SLACK} lines of {row['line']} in {src}: {first[:70]!r}")
                    continue
                miss = found_in(rest, row["quote"])
                if miss:
                    fail(n, f"words not found after line {row['line']} in {src}: {miss[:70]!r}")
                continue

            if kind == "web" and not re.match(r"https?://", row["source"]):
                fail(n, f"a web row's source is a URL: {row['source']!r}")
                continue
            if kind == "web" and row.get("read_by") not in ("curl", "browser", "fetcher"):
                fail(n, f"read_by {row.get('read_by')!r} is not curl, browser or fetcher")
                continue
            if kind == "web" and not row["saved"]:
                if row.get("read_by") != "fetcher":
                    fail(n, "no saved page, and read_by is not fetcher")
                else:
                    unproven += 1
                continue
            if not row["saved"]:
                fail(n, "a data row names the file its output was saved to")
                continue
            sp = row["saved"] if os.path.isabs(row["saved"]) else os.path.join(folder, row["saved"])
            if not os.path.isfile(sp):
                fail(n, f"no saved file {row['saved']!r}")
                continue
            if sp not in cache:
                raw = read(sp)
                cache[sp] = norm(strip_tags(raw) if kind == "web" else raw) + " \u0000 " + norm(raw)
            miss = found_in(cache[sp], row["quote"])
            if miss:
                fail(n, f"words not found in {row['saved']}: {miss[:70]!r}")

    total = sum(counts.values())
    by = ", ".join(f"{counts[k]} {k}" for k in ("code", "doc", "data", "web"))
    print(f"{total} rows: {by}; {unproven} web unproven (read by the fetcher alone)")
    print("ok" if bad == 0 else f"{bad} failing")
    return 1 if bad else 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(sys.argv[1]))
