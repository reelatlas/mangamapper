# Counts from my saved query output that the rows cite: labeled watch-order rows, the annotation kinds the app acts on.
import json, collections, sys
D = sys.argv[1]
wo = [l for l in open(f"{D}/wo.jsonl") if l.strip()]
print("watch_order_entries with a display_label:", len(wo))
A = collections.Counter(json.loads(l)["kind"] for l in open(f"{D}/ann.jsonl") if l.strip())
print("annotation rows", sum(A.values()), "kinds", len(A), "acted on by the app: adopted", A["adopted"], "side_source", A["side_source"])
sch = [json.loads(l) for l in open(f"{D}/schema.jsonl")]
print("schema tables", len({r["table"] for r in sch}), "columns", len(sch))
