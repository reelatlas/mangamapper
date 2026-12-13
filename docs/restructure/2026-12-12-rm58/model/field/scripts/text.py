# usage: python3 -I text.py <file> [regex] [width]  -- the page's text as rowcheck sees it; with a regex, each hit in context
import sys, re, html
raw = open(sys.argv[1], encoding="utf-8", errors="replace").read()
s = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", raw)
s = re.sub(r"(?s)<[^>]+>", " ", s)
s = re.sub(r"\s+", " ", html.unescape(s)).strip()
if len(sys.argv) < 3:
    print(len(s)); print(s[: int(sys.argv[3]) if len(sys.argv) > 3 else 3000])
else:
    w = int(sys.argv[3]) if len(sys.argv) > 3 else 300
    for m in list(re.finditer(sys.argv[2], s, re.I))[:12]:
        print("…", s[max(0, m.start()-w): m.end()+w], "…\n")
