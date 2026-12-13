"""Count the reasons' own words for how much / how much it matters / what role, over PAD/groups.jsonl,
write PAD/labels.jsonl and PAD/shapes.jsonl, and list episodes pinned in more than one case.
Run: python3 -I labels.py <PAD>"""
import json, os, re, sys
from collections import defaultdict

PAD = sys.argv[1]
groups = [json.loads(l) for l in open(os.path.join(PAD, "groups.jsonl"), encoding="utf-8") if l.strip()]


def reason_words(g):
    # only fields that hold the reason's (or a stored note's) own words, never my 'what'
    t = [g["decided_by"], g["source_weight_quote"], g["story_quote"]] + [s["act"] for s in g["standing"]]
    for p in g["parts"]:
        t += [p["quote"], p["measure_words"]]
    return " | ".join(x for x in t if x and x != "not_said")


LABELS = [
    ("sliver", r"sliver", "a source tie too small to carry the type (weightless)"),
    ("fragment", r"fragment", "a source piece smaller than a scene"),
    ("half (first half, second half, back half, original half, ~half the episode, Germany half)", r"half",
     "a runtime share of the episode, or half of a chapter"),
    ("a timestamp (~14:05, 19:14 ... ~23-minute)", r"\d{1,2}:\d{2}|minute", "runtime position or duration"),
    ("about a third of the episode", r"a third of the episode", "a runtime share"),
    ("page ranges (p.3-9, pp.30-34, pp. 2-10 of 18, the two pages, two-panel)", r"\bpp?\.\s?\d|two pages|two-panel|page-level|page-set|pages",
     "the amount of source adapted, in pages or panels"),
    ("beat (a single beat, defining beats, title beat, framing beat, manga beats)", r"\bbeats?\b",
     "one story moment; sometimes the episode's defining moments"),
    ("scene (opening scene, closing scene)", r"\bscene", "one scene of a chapter"),
    ("opening / closing / tail / coda / closer", r"opening|closing|\btail\b|coda|closer|cold open",
     "where in the chapter or episode the piece sits, used as a size"),
    ("premise", r"premise", "the source supplies the set-up idea, not the events"),
    ("framing", r"framing", "material around other material; a frame, not the story"),
    ("gag", r"\bgag", "a comic bit, flavor"),
    ("excuse / tease / recall / punchline / cameo", r"excuse|tease|recall|punchline|cameo",
     "a minor role of the source piece inside an original episode"),
    ("zero canon / zero source content / zero source pages / adapts no chapter / no source segment / adapts no source scene",
     r"zero canon|zero source|adapts no chapter|no source segment|adapts no source scene|No page of|Zero standing",
     "nothing of the source in the episode"),
    ("100% / entirely / wholly / whole / end to end / throughout / pure filler", r"100%|entirely|wholly|\bwhole\b|end to end|throughout|pure filler",
     "all of the episode, or all of its plot"),
    ("primarily original / ほぼ全編 / everything else / remainder", r"primarily original|ほぼ全編|Everything else|remainder",
     "the original share as the bulk, or as what is left once the source tie is set aside"),
    ("substantial share / the canon share", r"substantial|canon share", "a share large enough to count"),
    ("plot (own plot, the episode's plot, anime-original plots, subplot, B-plot)", r"plot",
     "the part that carries the episode's story"),
    ("story-carrying / arc-launching / connective / bridge / breather", r"story-carrying|arc-launching|connective|bridges?\b|breather",
     "the role an original part plays in the longer story"),
    ("first-time / sole adaptation / no other episode / animated on no other row", r"first-time|FIRST-TIME|sole adaptation|sole-adaptation|no other episode|no other row",
     "whether this is the only place the material is animated"),
    ("duplicate / already animated / adapts ... in full / at ep N", r"duplicate|already animated|in full|delivered at ep|own version is at ep",
     "the material is animated elsewhere"),
    ("weight (weight significant, carries no weight, no weight-bearing tie)", r"weight", "whether the source piece counts toward the type"),
    ("title beat and reveal / a death, a reveal or an arc close / major plot point", r"reveal|arc close|major plot point",
     "how much the adapted piece matters to the source's own story"),
    ("recap / rehash / re-shown", r"recap|rehash|re-shown", "material an earlier episode already animated"),
    ("parallel / echoes / slot / concept", r"parallel|echo|SLOT|CONCEPT", "a correspondence with the source with no scene adapted"),
    ("segment", r"segment", "a titled or counted section of the episode"),
    ("original ending / finale / padded", r"original ending|finale|padded|studio ending", "the studio's own ending"),
    ("retconned / contradicts / overwrites", r"RETCON|contradicts|overwrites", "the episode's events are undone or opposed by the source or a sequel"),
]

with open(os.path.join(PAD, "labels.jsonl"), "w", encoding="utf-8") as f:
    for words, rx, measures in LABELS:
        hits = [g for g in groups if re.search(rx, reason_words(g), re.I if rx.islower() else 0)]
        ex = [{"case": g["case"], "episode": g["episodes"][0]} for g in hits[:3]]
        f.write(json.dumps({"words": words, "measures": measures, "count": len(hits), "examples": ex},
                           ensure_ascii=False) + "\n")
        print(f"{len(hits):3d}  {words[:70]}")

# shapes
def ex(case, ep): return {"case": case, "episode": ep}
shapes = []
for g in groups:
    if g["fits"] is False:
        shapes.append({"pattern": "fits false: " + g["unseen"], "needs": "a relation to the surrounding canon: between which chapters it sits, and whether it changes any state the source relies on",
                       "examples": [ex(g["case"], n) for n in g["episodes"][:3]]})
shapes += [
    {"pattern": "'first-time' here, silent on whether any later episode animates it",
     "needs": "a first_time value 'first_here' (not before), apart from 'only_here' (nowhere else)",
     "examples": [ex("e139", 1), ex("e29", 91), ex("e19", 139)]},
    {"pattern": "the reason sizes the original part by its share of the PLOT and the source part by PAGES or a scene, so one episode carries two different measures",
     "needs": "two amounts per part: share of runtime and share of the story",
     "examples": [ex("e91", 37), ex("e92", 8), ex("e134", 32)]},
    {"pattern": "a standing act the reason names and REFUSES (a script credit, a blanket supervision, a commission) sits beside acts it accepts",
     "needs": "each standing entry marked accepted or refused, with the test it passed or failed",
     "examples": [ex("e91", 37), ex("e57", 34), ex("e20", 120), ex("e59", 42)]},
    {"pattern": "a loose parallel, echo or 'slot' of the source with no scene adapted: neither 'source' nor 'nothing' in adapts",
     "needs": "an adapts value 'parallels' (follows a source arc's shape or slot, no scene), with the chapters it parallels",
     "examples": [ex("e93", 14), ex("e95", 1), ex("e102", 19)]},
    {"pattern": "one sentence rules several episodes and gives each its own piece (a ch-38 sliver, the ch-40 opening scene, the ch-44/45 deal)",
     "needs": "parts that name the episode they belong to, inside one group",
     "examples": [ex("e62", 37), ex("e59", 24), ex("e142", 93)]},
    {"pattern": "a mixed episode where the reason names only the source part and never says what the rest is",
     "needs": "nothing new in the fields; the reason itself leaves the non-source share unsaid (a not_said, not a shape gap)",
     "examples": [ex("e59", 8), ex("e48", 7), ex("e19", 122)]},
]
with open(os.path.join(PAD, "shapes.jsonl"), "w", encoding="utf-8") as f:
    for s in shapes: f.write(json.dumps(s, ensure_ascii=False) + "\n")
print("shapes", len(shapes))

# episodes pinned in more than one case, and whether the pins agree
pins = defaultdict(list)
for g in groups:
    for n in g["episodes"]:
        pins[(g["series"], n)].append((g["case"], g["ruled"]))
multi = {k: v for k, v in pins.items() if len(v) > 1}
dis = {k: v for k, v in multi.items() if len({r for _, r in v}) > 1}
print("episodes pinned in more than one case:", len(multi), "; with different types:", len(dis))
for k, v in sorted(dis.items()): print("  ", k, v)
decs = defaultdict(int)
for g in groups: decs[g["decider"]] += 1
print("deciders:", dict(decs))
print("fits false:", sum(1 for g in groups if g["fits"] is False), "of", len(groups))
