"""RM58, the classification pass: the decision table, proven two ways.

Usage: python3 -I table.py <classify folder in the repo> [--list <outcome>]

1. TOTAL AND EXCLUSIVE. Every combination of the three summary facts is run through decide(); each must land
   on exactly one outcome, and the count by outcome is printed.
2. AGAINST MY RULINGS. cases.jsonl (the three workers' groups, read blind to this table) is reduced to the same
   three facts by reduce(), the type is worked out, and it is set beside the type I pinned, for the pins in force.
   Writes <folder>/proof.jsonl, one line a group, and prints the counts.
What it does not prove: that reduce() reads a worker's line rightly (it maps the workers' provisional words and
the reasons' own words to the proposed facts by the rules written below; a checker reads the differences), or
that a reason left unsaid what it left unsaid.

THE PROPOSED FACTS, a part:
  from    source | chain | other_work | author_unpublished | outline | anime | earlier | unknown
  here    is this episode where that material is adapted: here | elsewhere | unknown
  role    in this episode: carries (it carries the episode's story, alone or with another part) | scene (a whole
          scene that does not carry it) | moment (less than a scene: a few panels, a cameo, a line) | unknown
  story   weight in the story it belongs to: turning (the story turns on it) | part | beside | unknown
  how     as_written | changed | outcome_changed | loose | reshown | retold | unknown
THE EPISODE: adopted  none | accepted | refused | unknown   (a ruling of mine on who stands behind it)
             own_source  the series has no source but itself (a studio original)
THE THREE SUMMARY FACTS the table reads:
  S  the strongest source part adapted here:   carries | scene | key_moment | glimpse | none | unknown
     (key_moment: a moment that is the only adaptation of a turning point; glimpse: a moment, or any part whose
      material is adapted elsewhere, loosely followed, re-shown or retold)
  O  the strongest part made for the anime:    carries | scene | moment | none | unknown
  R  is there re-used material (a recap):      yes | no
"""
import itertools, json, re, sys, collections

S_WORDS = ["carries", "scene", "key_moment", "glimpse", "none", "unknown"]
O_WORDS = ["carries", "scene", "moment", "none", "unknown"]
R_WORDS = ["yes", "no"]

def decide(S, O, R):
    """One outcome for every combination: (type or None, lane or None, row id, the reason said to a reader)."""
    s_counts = S in ("carries", "scene", "key_moment")
    if S == "unknown":
        return (None, "fact_missing", "X1", "whether the source material here counts is not recorded")
    if s_counts and O == "unknown":
        return (None, "fact_missing", "X2", "whether the material made for the anime carries the episode is not recorded")
    if s_counts and O == "carries":
        why = {"carries": "source material and an original plot each carry the episode",
               "scene": "an original plot, with a whole scene of the source adapted here",
               "key_moment": "an original plot, with the only adaptation of a turning point of the source"}[S]
        return ("mixed", None, "M1", why)
    if s_counts:
        why = "source material carries the episode" if S == "carries" else "all that is new here is source material"
        if O in ("scene", "moment"): why += "; an original " + O + " is noted"
        if R == "yes": why += "; a recap segment is noted"
        return ("canon", None, "C1", why)
    # the source does not count: S is glimpse or none
    if O in ("carries", "scene", "moment", "unknown"):
        why = "made for the anime"
        if S == "glimpse": why += "; a glimpse of source material is noted, with where it is adapted"
        return ("filler", None, "F1", why)
    if R == "yes":
        return ("filler", None, "F2", "a recap of earlier episodes and nothing new" + ("; a glimpse of source material is noted" if S == "glimpse" else ""))
    if S == "glimpse":
        return (None, "no_rule", "X3", "only a glimpse of source material, nothing made for the anime and no recap: no row covers it")
    return (None, "no_parts", "X4", "nothing is recorded about what the episode is made of")

MOMENT = re.compile(r"sliver|fragment|cameo|graft|tease|\btag\b|coda|punchline|page-level|panel|weightless|counts for nothing|recall|\bgag\b|\bline\b|page tie|two pages|one page|background|restag|a single beat|single beat|transplanted", re.I)
SCENE = re.compile(r"scene|\bact\b|segment", re.I)
ELSEWHERE = re.compile(r"duplicat|already animated|adapted properly later|re-?staged in|carried by ep|ep \d+ carries", re.I)
ACCEPT = re.compile(r"adopted\{|\+ adopted|canon \+ adopted|incorporat|declared canon|upgraded|made canon", re.I)
REFUSE = re.compile(r"declin|reject|refus|not adoption|never author-declared|licen[cs]e is not|blanket credit|stays filler|still filler|→ filler|-> filler", re.I)

COUNTS = re.compile(r"significant|substantial|a real share|story-carrying|spine|\\bcore\\b|A-story|in full|whole chapter", re.I)

def role_of(p):
    text = " ".join(str(p.get(k) or "") for k in ("measure_words", "quote", "what"))
    own = str(p.get("measure_words") or "")
    # the reason's own word for whether the part counts comes first: it is a ruling, where a size is evidence
    if MOMENT.search(own) and not COUNTS.search(own): return "moment"
    if p["carries_plot"] == "yes" or COUNTS.search(own): return "carries"
    if p["amount"] == "moment" or p["carries_plot"] == "no":
        return "moment" if (MOMENT.search(text) or not SCENE.search(text)) else "scene"
    if p["amount"] in ("all", "most", "part"): return "carries"
    if MOMENT.search(text): return "moment"
    return "unknown"

def reduce(g, own_source=False):
    """A worker's group line -> the proposed facts of each part, then (S, O, R, notes)."""
    notes = []; s_levels = []; o_levels = []; R = "no"
    blob = " ".join(str(g.get(k) or "") for k in ("decided_by",)) + " " + " ".join(str(p.get("quote") or "") for p in g["parts"])
    # adoption is a stored record of its own (T26): an `adopted` annotation on the episode, with its basis
    kinds = g.get("stored_kinds") or {}
    has = [any(k.startswith("adopted") for k in kinds.get(str(n), [])) for n in g["live"]]
    named = bool(g["standing"]) or g["decider"] == "standing"
    adopted = "accepted" if has and all(has) else "unknown" if any(has) else "refused" if named else "none"
    parts = []
    for p in g["parts"]:
        a = p["adapts"]; text = " ".join(str(p.get(k) or "") for k in ("measure_words", "quote", "what"))
        frm = {"source": "source", "chain": "chain", "other_work": "other_work", "nothing": "anime", "earlier_episode": "earlier", "not_said": "unknown"}.get(a)
        if a == "other":
            frm = "outline" if re.search(r"outline|timeline|parallel telling", text, re.I) else "author_unpublished" if re.search(r"author|原作者|wrote|own planned", text, re.I) else "anime" if re.search(r"own source|studio original|is the source", text, re.I) else "unknown"
        role = role_of(p)
        how = {"as_written": "as_written", "changed": "changed", "contradicts": "outcome_changed", "echoes": "loose", "reshown": "reshown", "retold": "retold"}.get(p["treatment"], "unknown")
        here = {"only_here": "here", "also_elsewhere": "elsewhere"}.get(p["first_time"], "unknown")
        if here == "unknown" and ELSEWHERE.search(text): here = "elsewhere"
        if here == "unknown" and role == "carries": here = "here"   # a part that carries an episode is that material's adaptation unless the reason says otherwise
        story = "turning" if (g["source_weight"] == "yes" and frm in ("source", "chain")) else "beside" if g["source_weight"] == "no" else "unknown"
        parts.append({"what": p["what"], "from": frm, "here": here, "role": role, "story": story, "how": how})
    if len(parts) == 1 and parts[0]["role"] == "unknown":
        parts[0]["role"] = "carries"   # an episode's only part carries it
        if parts[0]["here"] == "unknown": parts[0]["here"] = "here"
    S, O, R, notes2 = summarize(parts, adopted, own_source)
    return S, O, R, parts, adopted, notes + notes2

def summarize(parts, adopted="none", own_source=False, rule="scene"):
    """Parts in the proposed words -> the three summary facts the table reads, with what to note.
    rule says when a source scene counts: "scene", whenever it is adapted here; "story", only when the story moves in it
    (its weight is `turning` or `part`), which is T28's own sentence: size is not the test."""
    notes = []; s_levels = []; o_levels = []; R = "no"
    for q in parts:
        frm = q["from"]
        sourcelike = frm in ("source", "chain", "outline") or (frm == "anime" and own_source) or (frm in ("anime", "other_work", "author_unpublished") and adopted == "accepted")
        if frm == "earlier":
            if q["how"] == "retold" and q["role"] == "carries": o_levels.append("carries")   # a newly animated retelling that carries the episode is the studio's own material (T28, the recap boundary)
            else: R = "yes"
            continue
        if frm == "unknown" and adopted == "accepted": frm = "anime"; sourcelike = True   # an adopted episode whose reason names no source: made for the anime, and taken in
        if frm == "unknown":
            s_levels.append("unknown")
            if q["role"] in ("carries", "unknown"): o_levels.append("unknown")
            continue
        if frm in ("anime", "other_work", "author_unpublished") and not sourcelike:
            if adopted == "unknown": s_levels.append("unknown"); notes.append("some of these episodes carry an adoption and some do not")
            o_levels.append(q["role"] if q["role"] != "unknown" else "unknown"); continue
        # source-like
        if q["how"] in ("loose", "reshown", "retold") or q["here"] == "elsewhere":
            s_levels.append("glimpse"); continue
        if q["how"] == "outcome_changed" and q["role"] == "carries" and frm == "source":
            s_levels.append("carries"); o_levels.append("carries"); notes.append("the source's events are kept and their outcomes changed"); continue
        if q["role"] == "carries": s_levels.append("carries")
        elif q["role"] == "scene" and rule == "story":
            s_levels.append("unknown" if q["here"] != "here" or q["story"] == "unknown" else "scene" if q["story"] in ("turning", "part") else "glimpse")
        elif q["role"] == "scene": s_levels.append("scene" if q["here"] == "here" else "unknown")
        elif q["role"] == "moment" and rule == "story":
            s_levels.append("key_moment" if (q["here"] == "here" and q["story"] in ("turning", "part")) else "unknown" if (q["here"] == "here" and q["story"] == "unknown") else "glimpse")
        elif q["role"] == "moment": s_levels.append("key_moment" if (q["here"] == "here" and q["story"] == "turning") else "glimpse")
        else: s_levels.append("unknown")
    def top(levels, order):
        for w in order:
            if w in levels: return w
        return "none"
    # a known part that counts outranks an unknown one; an unknown outranks parts that do not count
    S = top(s_levels, ["carries", "scene", "key_moment", "unknown", "glimpse"])
    O = top(o_levels, ["carries", "unknown", "scene", "moment"])
    return S, O, R, notes

WORDS = {
 "from": [["source", "The source", "the series' own source work"], ["chain", "The same story's other work", "another named work of one continuous story"], ["other_work", "Another work", "a novel, a game, a film"],
          ["author_unpublished", "The author, unpublished", "made by the source's author, in no published work"], ["outline", "The author's outline", "a story the anime and the manga each tell from one outline"],
          ["anime", "Made for the anime", "the studio's own material"], ["earlier", "Earlier episodes", "shown again or retold"], ["unknown", "Not known yet", "nobody has recorded it"]],
 "here": [["here", "Adapted here", "this episode is where that material is adapted"], ["elsewhere", "Adapted elsewhere", "another episode is its adaptation; this one repeats, teases or glimpses it"], ["unknown", "Not known yet", ""]],
 "role": [["carries", "Carries the episode", "the episode's story runs on it, alone or beside another part"], ["scene", "A whole scene", "complete, and the episode does not run on it"], ["moment", "A moment", "less than a scene: a few panels, a cameo, a line"], ["unknown", "Not known yet", ""]],
 "story": [["turning", "The story turns on it", "a death, a reveal, an arc's close"], ["part", "Part of the story", "ordinary story"], ["beside", "Beside the story", "a gag, an omake, a side story, flavor"], ["unknown", "Not known yet", ""]],
 "how": [["as_written", "As written", ""], ["changed", "Rearranged or restaged", "the events kept; their order, staging or framing changed"], ["outcome_changed", "Outcome changed", "the source's events given another outcome"],
         ["loose", "Loosely followed", "a thread of the source followed without adapting its scenes"], ["reshown", "Old footage", ""], ["retold", "Retold, newly animated", ""], ["unknown", "Not known yet", ""]],
 "adopted": [["none", "Nobody's hand named", ""], ["accepted", "Taken in", "its author, its studio or the community stands behind it, by my ruling"], ["refused", "Named and refused", "a hand is named, and by my ruling it does not count"], ["unknown", "Not known yet", ""]],
}

def main():
    folder = sys.argv[1]
    if "--json" in sys.argv:
        rows = [{"S": S, "O": O, "R": R, **dict(zip(("type", "lane", "row", "why"), decide(S, O, R)))} for S, O, R in itertools.product(S_WORDS, O_WORDS, R_WORDS)]
        json.dump({"words": WORDS, "S": S_WORDS, "O": O_WORDS, "R": R_WORDS, "rows": rows}, open(f"{folder}/table.json", "w"), indent=1, ensure_ascii=False)
        print("table.json:", len(rows), "rows"); return
    # 1. total and exclusive
    out = collections.Counter(); rows = collections.Counter()
    for S, O, R in itertools.product(S_WORDS, O_WORDS, R_WORDS):
        res = decide(S, O, R)
        assert res is not None and len(res) == 4, (S, O, R)
        out[res[0] or "cannot say: " + res[1]] += 1; rows[res[2]] += 1
    n = len(S_WORDS) * len(O_WORDS) * len(R_WORDS)
    print(f"1. {n} combinations, each on exactly one row: {dict(out)} | by row {dict(rows)}")
    # 2. against my rulings
    G = [json.loads(l) for l in open(f"{folder}/cases.jsonl")]
    own = {"outlaw-star"}   # read from the reasons: 'With the anime as its own source every story episode is canon'
    tally = collections.Counter(); eps = collections.Counter(); lines = []
    for g in G:
        if not g["live"]: continue
        S, O, R, parts, adopted, notes = reduce(g, own_source=g["series"] in own)
        typ, lane, row, why = decide(S, O, R)
        if g["decider"] == "confirmed_default" and typ is None: verdict = "confirmation only"
        elif typ is None: verdict = "cannot say: " + lane
        elif typ == g["ruled"]: verdict = "agrees"
        else: verdict = f"differs: table {typ}, ruled {g['ruled']}"
        if verdict.startswith("differs") and g["ruled"] == "mixed" and len(g["parts"]) == 1: verdict = "the reason names one part of a mixed episode"
        tally[verdict] += 1; eps[verdict] += len(g["live"])
        lines.append({"g": g["g"], "case": g["case"], "series": g["series"], "episodes": g["live"], "ruled": g["ruled"], "ruled_on": g.get("ruled_on"), "S": S, "O": O, "R": R, "adopted": adopted,
                      "table": typ, "lane": lane, "row": row, "why": why, "verdict": verdict, "decider": g["decider"], "fits": g["fits"], "parts": parts, "notes": notes})
    with open(f"{folder}/proof.jsonl", "w") as f:
        for l in lines: f.write(json.dumps(l, ensure_ascii=False) + "\n")
    total = sum(eps.values())
    print(f"2. {len(lines)} groups, {total} episodes with a pin in force:")
    for k, v in sorted(eps.items(), key=lambda x: -x[1]): print(f"   {v:4d} episodes  {tally[k]:3d} groups  {k}")
    if "--list" in sys.argv:
        want = sys.argv[sys.argv.index("--list") + 1]
        for l in lines:
            if l["verdict"].startswith(want): print(l["g"], l["series"], l["episodes"][:4], "| S", l["S"], "O", l["O"], "R", l["R"], "adopted", l["adopted"], "|", l["decider"], "|", [(p["from"], p["role"], p["here"], p["how"]) for p in l["parts"]])
if __name__ == "__main__":
    main()
