# Turns a saved HTML page into plain text (tags dropped), printing the main text; optional grep words.
import re, sys, html
s = open(sys.argv[1], encoding="utf-8", errors="replace").read()
s = re.sub(r"(?is)<(script|style|svg|noscript)[^>]*>.*?</\1>", " ", s)
s = re.sub(r"(?s)<[^>]+>", "\n", s)
s = html.unescape(s)
lines = [re.sub(r"\s+", " ", l).strip() for l in s.split("\n")]
lines = [l for l in lines if l]
out = "\n".join(lines)
if len(sys.argv) > 2:
    pat = re.compile(sys.argv[2], re.I)
    for i, l in enumerate(lines):
        if pat.search(l): print(i, l[:400])
else:
    print(out[: int(sys.argv[3]) if len(sys.argv) > 3 else 200000])
