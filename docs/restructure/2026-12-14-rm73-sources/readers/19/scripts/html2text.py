import sys, re, html
t = open(sys.argv[1], encoding="utf-8", errors="replace").read()
t = re.sub(r"(?is)<(script|style).*?</\1>", " ", t)
links = re.findall(r'href="([^"]+)"', t)
t = re.sub(r"(?s)<[^>]+>", "\n", t)
t = html.unescape(t)
lines = [l.strip() for l in t.split("\n") if l.strip()]
print("\n".join(lines))
print("\n--LINKS--"); print("\n".join(l for l in links if l.startswith("http")))
