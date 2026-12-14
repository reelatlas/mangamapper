# usage: claim.py CSV "claim text" SPEC [SPEC...]
# SPEC = src:relpath:LINE[-LINE2]  (quote taken from extracted source at pinned commit)
#      | url:URL|quote             (quote given literally)
import csv, sys, os
SHA = "b33ebd8cff0d5440163423af8fc7cec31258e18d"
ROOT = "/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/19/pages/src_tar/extensions-source-" + SHA
DATE = "2026-12-14"
out = csv.writer(open(sys.argv[1], "a", newline=""))
claim = sys.argv[2]
for spec in sys.argv[3:]:
    if spec.startswith("src:"):
        _, rel, ln = spec.split(":", 2)
        a, _, b = ln.partition("-"); a = int(a); b = int(b or a)
        lines = open(os.path.join(ROOT, rel), encoding="utf-8").read().split("\n")
        q = " / ".join(l.strip() for l in lines[a-1:b])
        url = f"https://github.com/keiyoushi/extensions-source/blob/{SHA}/{rel}#L{a}" + (f"-L{b}" if b != a else "")
    else:
        url, _, q = spec[4:].partition("|")
    out.writerow([claim, url, q, DATE])
    print(url, "::", q[:200])
