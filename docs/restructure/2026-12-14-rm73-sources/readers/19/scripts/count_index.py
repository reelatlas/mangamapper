import json, sys, collections
d = json.load(open(sys.argv[1]))
exts = d["extensionList"]["extensions"]
srcs = [s for e in exts for s in e["sources"]]
print("extensions", len(exts), "sources", len(srcs))
print("distinct source ids", len({s["id"] for s in srcs}))
lang = collections.Counter(s["language"] for s in srcs)
print("languages", len(lang))
for k, v in lang.most_common(): print(f"  {k}\t{v}")
cw = collections.Counter(e.get("contentWarning") for e in exts)
print("contentWarning", dict(cw))
print("top keys", list(d.keys()), "ext keys", list(exts[0].keys()))
