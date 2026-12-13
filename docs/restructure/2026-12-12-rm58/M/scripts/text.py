"""Print the visible text of a saved HTML page, tags dropped, scripts/styles skipped.
Usage: python3 -I text.py <file> [--links]
"""
import sys, re, html
from html.parser import HTMLParser

class T(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.skip = 0
        self.links = []
    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self.skip += 1
        if tag == "a":
            href = dict(attrs).get("href")
            if href:
                self.links.append(href)
        if tag in ("p", "li", "h1", "h2", "h3", "h4", "tr", "br", "div", "dt", "dd", "pre"):
            self.out.append("\n")
    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self.skip:
            self.skip -= 1
    def handle_data(self, d):
        if not self.skip:
            self.out.append(d)

p = T()
p.feed(open(sys.argv[1], encoding="utf-8", errors="replace").read())
if "--links" in sys.argv:
    seen = set()
    for l in p.links:
        if l not in seen:
            seen.add(l); print(l)
else:
    txt = "".join(p.out)
    txt = re.sub(r"[ \t]+", " ", txt)
    txt = re.sub(r"\n\s*\n+", "\n", txt)
    print(txt)
