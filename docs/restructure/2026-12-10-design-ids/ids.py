"""Gives the design doc's rules their ids (claude-kit R40; kit docs D66 to D68): a design rule `DS<n>` in every part, in
the index's order; the motion vocabulary's patterns `MO<n>` and the interaction grammar's laws `IX<n>`, each keeping
the number it had (motion №13 is MO13, law 1 is IX1). Every word stays; only an id is added, a numbered item becomes a
bullet, and two bolds that held a bare label ("Rule:") close at their sentence's end. Run from the repo's root; prints
each changed line, before and after. `--check` writes nothing and exits 1 if anything would change."""
import re, sys
from pathlib import Path

ORDER = ["foundations", "copy", "card", "parts", "layout"]          # the index's order, motion and interaction apart
D = Path("DESIGN_SYSTEM")
changes, n = [], 0

def put(path, i, new, lines):
    changes.append((f"{path}:{i + 1}", lines[i], new)); lines[i] = new

for part in ORDER:
    p = D / f"{part}.md"; lines = p.read_text(encoding="utf-8").split("\n")
    fence = False
    for i, l in enumerate(lines):
        if l.startswith("```"):
            fence = not fence
        if fence or re.match(r"- \*\*DS\d+\.", l):
            continue
        if l.startswith("- **"):
            n += 1; put(p, i, f"- **DS{n}. " + l[4:], lines)
        elif l.startswith("**Rule:** "):
            body = l[len("**Rule:** "):]
            m = re.match(r"(.*?[.)])( .*|$)", body)          # the first sentence
            n += 1; put(p, i, f"- **DS{n}. Rule: {m.group(1)}**{m.group(2)}", lines)
        elif re.match(r"\*\*[^*]+:\*\* ", l):
            n += 1; put(p, i, f"- **DS{n}. " + l[2:], lines)
    if "--check" not in sys.argv:
        p.write_text("\n".join(lines), encoding="utf-8")

def numbered(path, prefix):
    lines = path.read_text(encoding="utf-8").split("\n")
    for i, l in enumerate(lines):
        m = re.match(r"(\d+)\. \*\*(.*)", l)
        if m:
            put(path, i, f"- **{prefix}{m.group(1)}. {m.group(2)}", lines)
        m = re.match(r"8\. (`MotionConfig reducedMotion=\"user\"` wraps the app) (.*)", l)
        if m and prefix == "MO":
            put(path, i, f"- **MO8. {m.group(1)}** {m.group(2)}", lines)
    return lines

for path, prefix in ((D / "motion.md", "MO"), (D / "interaction.md", "IX")):
    lines = numbered(path, prefix)
    if "--check" not in sys.argv:
        path.write_text("\n".join(lines), encoding="utf-8")

# the citations of the old numbers, each matched once
CITES = [
    ("DESIGN_SYSTEM.md", "the motion vocabulary №1 to №15", "the motion vocabulary MO1 to MO15"),
    ("DESIGN_SYSTEM.md", "the interaction grammar, laws 1 to 6", "the interaction grammar, laws IX1 to IX6"),
    ("DESIGN_SYSTEM/motion.md", "the motion vocabulary №1 to №15", "the motion vocabulary MO1 to MO15"),
    ("DESIGN_SYSTEM/motion.md", "№11 to №14 are the catalog field's", "MO11 to MO14 are the catalog field's"),
    ("DESIGN_SYSTEM/motion.md", "by the decode-in (№12)", "by the decode-in (MO12)"),
    ("DESIGN_SYSTEM/interaction.md", "the interaction grammar, laws 1 to 6", "the interaction grammar, laws IX1 to IX6"),
    ("DESIGN_SYSTEM/foundations.md", "(motion №15)", "(MO15)"),
    ("DESIGN_SYSTEM/foundations.md", "(motion №13)", "(MO13)"),
    ("DESIGN_SYSTEM.md", "\n| part | holds | read for |", "\nIds: a design rule is `DS<n>` in whichever part holds it, its part saying what it is about; a pattern of the motion\nvocabulary is `MO<n>` and a law of the interaction grammar `IX<n>`, each with the number it had (motion №13 is `MO13`).\n\n| part | holds | read for |"),
]
for rel, a, b in CITES:
    p = Path(rel); t = p.read_text(encoding="utf-8")
    if t.count(a) != 1:
        sys.exit(f"{rel}: {a!r} found {t.count(a)} times")
    changes.append((rel, a, b))
    if "--check" not in sys.argv:
        p.write_text(t.replace(a, b), encoding="utf-8")

for where, a, b in changes:
    print(f"{where}\n  - {a[:150]}\n  + {b[:150]}")
print(f"{n} DS, {sum(1 for c in changes if '**MO' in c[2])} MO, {sum(1 for c in changes if '**IX' in c[2])} IX, {len(CITES)} citations")
sys.exit(1 if ("--check" in sys.argv and changes) else 0)
