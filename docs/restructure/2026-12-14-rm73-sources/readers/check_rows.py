"""Check a reader-survey worker's rows file before it replies.

Usage: python3 -I check_rows.py <rows.jsonl> <site1,site2,...>

One JSON object a line. Three kinds of row:
  site   - one for every site in the brief's list
  series - one for every site x series the worker looked for
  image  - one for every site where a chapter page was opened
Exit 0 when every line parses, every row has its keys, and every site named has a site row.
"""
import json
import sys

SITE = ["kind", "site", "url", "robots", "home_status", "answers_plain", "refusal",
        "js_needed", "platform", "terms", "verdict", "why"]
SERIES = ["kind", "site", "series", "page", "found", "count", "first", "last", "gaps",
          "titles", "volumes", "dates", "lang"]
IMAGE = ["kind", "site", "chapter_page", "images_in_source", "image_status", "bytes"]
KEYS = {"site": SITE, "series": SERIES, "image": IMAGE}
ANSWERS = {"yes", "partly", "no"}
VERDICTS = {"usable", "cross-check", "skip"}
JS = {"none", "lists", "images", "both", "unknown"}


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__)
        return 2
    path, wanted = sys.argv[1], [s.strip() for s in sys.argv[2].split(",") if s.strip()]
    faults, seen = [], set()
    with open(path, encoding="utf-8") as fh:
        for n, line in enumerate(fh, 1):
            if not line.strip():
                continue
            try:
                row = json.loads(line)
            except json.JSONDecodeError as err:
                faults.append(f"line {n}: not JSON ({err.msg})")
                continue
            kind = row.get("kind")
            if kind not in KEYS:
                faults.append(f"line {n}: kind is {kind!r}, not site, series or image")
                continue
            missing = [k for k in KEYS[kind] if k not in row]
            if missing:
                faults.append(f"line {n}: {kind} row lacks {', '.join(missing)}")
            if kind == "site":
                seen.add(row.get("site"))
                if row.get("answers_plain") not in ANSWERS:
                    faults.append(f"line {n}: answers_plain is not yes, partly or no")
                if row.get("verdict") not in VERDICTS:
                    faults.append(f"line {n}: verdict is not usable, cross-check or skip")
                if row.get("js_needed") not in JS:
                    faults.append(f"line {n}: js_needed is not none, lists, images, both or unknown")
                ref = row.get("refusal")
                if ref is not None and not (isinstance(ref, dict) and {"before", "refused", "how"} <= set(ref)):
                    faults.append(f"line {n}: refusal needs before, refused and how")
    for site in wanted:
        if site not in seen:
            faults.append(f"no site row for {site}")
    for f in faults:
        print(f)
    print(f"{'FAIL' if faults else 'ok'}: {len(seen)} site rows, {len(faults)} faults")
    return 1 if faults else 0


if __name__ == "__main__":
    sys.exit(main())
