import os, re, sys, collections, csv
root = sys.argv[1]
rows = []
for lang in sorted(os.listdir(os.path.join(root, "src"))):
    for ext in sorted(os.listdir(os.path.join(root, "src", lang))):
        p = os.path.join(root, "src", lang, ext, "build.gradle.kts")
        if not os.path.exists(p): continue
        t = open(p, encoding="utf-8").read()
        m = re.search(r'^\s*theme\s*=\s*"([^"]+)"', t, re.M)
        n_src = len(re.findall(r'^\s*source\s*\{', t, re.M))
        urls = re.findall(r'baseUrl\s*=\s*"([^"]+)"', t)
        name = re.search(r'name\s*=\s*"([^"]+)"', t)
        rows.append((lang, ext, m.group(1) if m else "", n_src, name.group(1) if name else "", " ".join(urls)))
out = csv.writer(open(sys.argv[2], "w", newline=""))
out.writerow(["lang","ext","theme","source_blocks","name","baseUrls"])
out.writerows(rows)
c = collections.Counter(r[2] for r in rows)
cs = collections.Counter()
for r in rows: cs[r[2]] += r[3]
print("extensions", len(rows), "with theme", sum(v for k,v in c.items() if k), "without", c[""])
for k, v in c.most_common():
    print(f"{k or '(standalone)'}\t{v}\tsource_blocks={cs[k]}")
