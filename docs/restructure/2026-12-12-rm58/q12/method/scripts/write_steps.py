# Writes steps.jsonl: one line a step the protocol asks, from the rows of rows.jsonl.
import json, sys
pad = sys.argv[1]
AG = ".claude/agents/research-agent.md"; RT = "scripts/ingest/lib/ledger/r.ts"; VF = ".claude/agents/verdict-verifier.md"
SK = ".claude/skills/research-batch/SKILL.md"; AP = ".claude/skills/apply-batch/SKILL.md"
S = [
 ("Every anchor cites two or more sources.", f"{AG}:22; {RT}:75 (R3)", "validator", "479 of 479", True, ["m-1","m-11","m-27"]),
 ("The two sources are independent lineages, counted by editorship, not by host or language; 442 of 479 sampled anchors at least sit on two hosts.", f"{RT}:75 (R3); {AG}:138", "verifier", "null: no field records lineage; by host, a proxy, 442 of 479", "null: the host spread can be code (m-49); editorship cannot", ["m-49","m-54","m-11"]),
 ("Instant answers, AI summaries and content farms are cross-checks only, never a citation.", f"{AG}:24; {RT}:97 (R4)", "verifier", "null: a source's kind is not a field", "null: a list of known farm domains could be refused by code; an AI summary leaves no URL", ["m-19"]),
 ("Wiki pages are fetched through the MediaWiki API, never scraped.", f"{AG}:22; {RT}:133 (R6)", "nothing", "null: the fetch is not recorded; 643 of 1,569 cited wiki URLs are api.php URLs", "null: only if the agent's fetches were logged", ["m-51","m-48"]),
 ("Before a per-episode source is joined, check it counts recaps and specials as our rows do and is complete.", f"{AG}:193; {RT}:349 (R19)", "reader", "null: no field records the check", True, ["m-52"]),
 ("A chart is joined on title or air date, never by position.", f"{AG}:184; {RT}:367 (R20)", "reader", "null: no field records the join key", "null: only with the source rows kept beside the verdict", ["m-53"]),
 ("Each anchor carries END, START, chapters_adapted and the END's volume.", f"{RT}:169 (R8)", "validator", "478 of 479 (START); 479 of 479 (volume)", True, ["m-33","m-75","m-46"]),
 ("Each row's chapters_adapted agrees with its end_chapter.", f"{RT}:457 (R25)", "verifier", "478 of 478 (END is in the list); 423 of 478 (END is its highest number)", True, ["m-10","m-33","m-47"]),
 ("Every anchor's confidence is high or medium, never low.", f"{RT}:295 (R16)", "validator", "479 of 479", True, ["m-28","m-45"]),
 ("Annotation kinds come from the closed vocabulary; adopted carries a basis.", f"{RT}:187 (R10)", "validator", "null: the kinds list (lib/annotations.ts) was not read, so not counted", True, ["m-69"]),
 ("Every source segment's note says weight: significant or weight: sliver with a reason (rows with small source content).", f"{AG}:312 (T28)", "reader", "62 of 85 (annotations, batches 21-24)", True, ["m-15","m-29","m-67"]),
 ("A type correction rests on two or more sources and positive per-episode evidence.", f"{RT}:205 (R11)", "validator", "53 of 53 (two sources; the evidence is not counted)", "null: the count is code; positive evidence is judgment", ["m-31","m-7"]),
 ("A confirmed type is delivered as the stored type with a why opening CONFIRMED AS STORED.", f"{AG}:311", "reader", "null: due only where research confirms; 25 of 53 corrections are such confirmations", True, ["m-50","m-68"]),
 ("A wrong stored value is a repair with episode, field, old, new, why and sources.", f"{AG}:30; {RT}:223 (R12)", "validator", "47 of 47", True, ["m-32"]),
 ("A repair's old value is the context's stored value, never a source's label.", f"{AG}:286", "verifier", "null: the context files are regenerated per session and not kept", True, ["m-56","m-71"]),
 ("A continue is delivered only for page-level facts, with a kind from hole, open, walk, post_series.", f"{AG}:122, 311 (C2, C6)", "validator", "2 of 42 (batches 19-24; the other 40 are parity, which the validator demands)", True, ["m-2","m-3","m-4","m-24","m-25","m-26","m-41"]),
 ("Every verdict lists rules_applied[].", f"{RT}:550 (R30)", "nothing", "0 of 44", True, ["m-5","m-22"]),
 ("Every verdict names the protocol pin it was made under.", f"{RT}:568 (R31)", "nothing", "0 of 44", True, ["m-6","m-23","m-13","m-14"]),
 ("Where evidence does not support an anchor, zone_level_only with what was tried.", f"{RT}:241 (R13)", "reader", "null: due only where evidence fails; 1 of 44 carries an entry", False, ["m-58","m-73"]),
 ("An unresolved disagreement goes to flags_for_sean, a list, with links.", f"{RT}:313 (R17)", "validator", "44 of 44 (a list)", "null: the list shape is code; whether a disagreement was left unflagged is not", ["m-61","m-74"]),
 ("Episode and chapter numbers are in our space, every conversion stated.", f"{RT}:331 (R18); {AG}:317", "validator", "null: no field records a conversion", True, ["m-55","m-46"]),
 ("Anchor density: first and last of every arc exact, and every 3 to 5 episodes.", f"{RT}:259, 277 (R14, R15)", "validator", "null: needs the arc table, not read", True, ["m-59","m-60","m-46"]),
 ("The final message carries the recap baseline, stored type first.", f"{AG}:327; {SK}:79", "reader", "null: it is in chat, not the file", True, ["m-16","m-63"]),
 ("A weight-bearing verdict goes to a verifier on a different model.", f"{SK}:101; {RT}:421 (R23, R24)", "reader", "6 of 6 (verify notes read)", "null: the model is checkable; which verdict carries weight is judgment", ["m-18","m-37","m-65","m-20","m-21"]),
 ("Every quote is grepped against its cited URL in the fetched bytes.", f"{VF}:40; {AG}:133", "verifier", "4 of 6 (verify notes that say so)", True, ["m-19","m-38"]),
 ("The summary agrees with its rows.", f"{RT}:457 (R25)", "validator", "null: prose; the validator tests one phrase", False, ["m-44","m-64"]),
 ("One JSON at the given path, parsing, with series_id.", f"{RT}:385, 403 (R21, R22)", "validator", "44 of 44", True, ["m-62","m-34","m-35"]),
 ("Materiality and the sole-adaptation test: what is this episode's job.", f"{AG}:52, 56 (T28)", "verifier", "null: judgment", False, ["m-57"]),
]
with open(pad + "/steps.jsonl", "w") as f:
    for st, ab, cb, dl, cc, rows in S:
        f.write(json.dumps({"step": st, "asked_by": ab, "checked_by": cb, "delivered": dl, "could_be_code": cc, "rows": rows}, ensure_ascii=False) + "\n")
print(len(S), "steps")
