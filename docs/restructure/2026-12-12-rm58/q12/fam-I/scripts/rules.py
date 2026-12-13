import json, sys
P = sys.argv[1]
def r(n): return f"fI-{n}"
X = []
def add(id, says, held_by, checked, verdict, with_, why, reader, rows):
    X.append({"id": id, "says": says, "held_by": held_by, "held_by_checked": checked, "verdict": verdict, "with": with_,
              "why": why, "reaches_reader": reader, "rows": [r(n) for n in rows]})
add("I1", "series.id is our stable slug; afl_slug is provenance only.", "gate", None, "overlaps", ["I30"], "Its collision fallback (-year, then -anilistId) is restated in I30; the identity clause itself is held (117 of 291 AFL-paged series carry an id that differs from the slug).", "Series URLs stay the same when a source renames a page.", [46])
add("Every external id maps into series.id through series_external_ids; a clash is refused.", None, None, None, None, None, None, None, None) if False else None
add("I2", "Every external id maps into series.id, inline, collisions refused, a changed id updated in place.", "both", True, "sound", [], "registerIds refuses a cross-series clash and updates a changed id in place; the live registry has 0 clashes and 0 gaps.", None, [34, 36])
add("I3", "An AFG page registers by tier, strongest first, the prefix tier only with span agreement.", "both", None, "sound", [], "One thing, held by resolveTier and the afg classes; I44 cites it loosely (fI-42, fI-43).", None, [43])
add("I4", "A key two series claim auto-matches only when the span singles one out; otherwise it is ruled.", "gate", True, "overlaps", ["I3"], "audit-afg-structure pushes ambiguous slug and title tiers to NEEDS RULING; I3's 'anything else is reported for ruling' already covers it.", None, [])
add("I5", "A series holds one afg id, never overwritten by a later match.", "both", True, "sound", [], "Held at the --register caller (line 195), not in registerIds, which would update an afg id in place under I2; afg-expansion registers afg only for a new series.", None, [34, 35])
add("I6", "A MangaUpdates id enters only through the MangaDex bridge.", "gate", None, "sound", [], "One thing; not opened (mangaupdates.ts holds a contact address).", "No MU chapter figure shows for a manga without a verified bridge.", [])
add("I7", "Series titles are AniList's titles verbatim.", "gate", False, "sound", [], "Its audit class compares AFG's title to our names, not ours to AniList's; the data holds it for 374 of 375, the exception being monogatari-series (question).", "The title a reader sees is AniList's.", [40, 41])
add("I8", "An AFL slug resolves to an AniList id in a fixed confidence ladder, else a flag.", "gate", None, "sound", [], "One thing; match.ts not opened (it holds a contact address).", None, [])
add("I9", "No two AFL slugs map to one AniList id.", "gate", None, "overlaps", ["I12", "I44"], "The second-page case is also I12's duplicate rule and I44's last clause.", None, [23])
add("I10", "The AniFiller seed is used only for its id pairs.", "gate", None, "sound", [], "One thing, a licensing rule.", None, [])
add("I11", "A source_map disposition is a durable ruling that every sweep respects.", "gate", True, "sound", [], "backfill and refresh-afl read active slugs only; 44 excluded, 16 duplicate, 1 merged stored.", None, [47])
add("I12", "Of two AFL pages for one series, the one with more classified episodes wins.", "nothing", False, "unheld", ["I44", "I9"], "Its only enforcement is two history scripts that are never run, and I44 sends a second page to a ruling instead; nothing checks that a duplicate disposition fell on the smaller page.", None, [21, 22, 23, 55])
add("I13", "A related work enters as a ledger row, a one-row film series, or not at all, by the films ruling.", "gate", None, "overlaps", ["I42", "I45", "I19"], "Its skip-split is restated in I42 (i) and its ledger mechanics in I45; its why still says the old exclusion stands; clause (d) is broken for ghost-in-the-shell-1995 and sword-art-online-progressive, which no ledger row names.", None, [17, 18, 19, 20, 49, 56])
add("I14", "A page whose served title disagrees with its slug's index title is refused, never repaired, and no series is purged.", "gate", None, "sound", [], "Held by stageAfl; its enforcement list still names a retired history file.", None, [24])
add("I15", "One continuous story is one series built from components; an owner may be declared open-ended.", "gate", None, "overlaps", ["I42"], "The OPEN_ENDED clause is stated in both I15 and I42.", "A reader sees one series for a story AniList splits by season.", [45])
add("I16", "Narrative shifts, remakes and spin-offs are separate series linked by relations.", "both", None, "overlaps", ["I21", "I20"], "The 'ruled split stays split' half is I21's guard and I20's last sentence.", "Naruto and Shippuden are two series pages.", [37])
add("I17", "series_relations kinds and their direction, newer to base; a ruled pair replaces the auto rows.", "gate", False, "unclear", ["I43"], "Read one way every row points newer to base; read the other, only ruled rows do: auto rows follow each AniList edge, so 86 pairs are stored both ways and a ruled pair clears only one direction (clannad carries alternative and sequel); I43 derives continuities from these rows.", None, [1, 2, 3, 4])
add("I18", "AFL page boundaries are a hypothesis each multi-page franchise is evaluated against.", "prose", None, "judgment", [], "Applied by a franchise evaluation and Sean, held by a doc.", None, [])
add("I19", "Only counted in-flow extras keep a component; the rest live in the related-works ledger.", "both", False, "contradicts", ["N4", "I27"], "34 uncounted movie, OVA and special components with a null span stand in 20 series (the Kizumonogatari films in monogatari-series), which N4 and I27 allow and I19's amended text forbids.", None, [5, 6, 7, 8])
add("I20", "AFG's structuring is evidence, never mirrored.", "gate", None, "overlaps", ["I16", "I21"], "Its 'a ruled split stays split' is I16 and I21.", None, [])
add("I21", "A chain walk never enters an entry another series claims.", "both", True, "sound", [], "0 AniList ids claimed by two series; the class integrity_double_claimed exists.", None, [37])
add("I22", "The forward walk stops once the target is covered, refuses two candidate edges, and has at most 15 hops.", "gate", True, "sound", [], "MAX_CHAIN is 15.", None, [53])
add("I23", "A prequel walk landing more than 2 off retries forward-only.", "gate", None, "sound", [], "One thing.", None, [])
add("I24", "AFL classifying more than 2 over the matched entry makes a stitch candidate.", "gate", None, "sound", [], "One thing.", None, [])
add("I25", "A chain finalizes only within ±2 of AFL (or under the lag rule); a ruled chain needs coverage.", "gate", False, "sound", [], "Held, but by four inline copies (stitch, afg-extend, afg-expansion, reconcile-structure), against P2's one-implementation rule, which its own why admits.", None, [25, 26, 27, 28, 29])
add("I26", "Excess that fits inside the newest component is AFL lag.", "gate", True, "sound", [], "lagOk is computed the same way at each gate site.", None, [31])
add("I27", "An override chain may be ruled to run past its AFL page, re-asserted each run.", "gate", None, "overlaps", ["I25", "I32", "I19"], "It restates I25's coverage-only gate and I32's range, and its null-span extras are the case I19 forbids.", None, [7])
add("I28", "An extension or reconciliation keeps id, title and afl_slug.", "gate", None, "sound", [], "One thing.", None, [])
add("I29", "AFG extension fills only missing episode numbers after the chain confirms.", "gate", None, "sound", [], "One thing.", None, [])
add("I30", "An AFG-only show becomes a series only on exact title equality.", "gate", None, "overlaps", ["I1"], "Its id fallback repeats I1.", None, [46])
add("I31", "Expansion walks the sequel chain before the alignment gate.", "gate", None, "sound", [], "One thing.", None, [])
add("I32", "A refresh deletes and rewrites only within AFL's translated range.", "gate", None, "overlaps", ["I34"], "I34 restates the range for a plain resolve.", None, [50])
add("I33", "Episodes outrunning the structure by any amount trigger a chain walk, a rebuild or an accepted-extras flag.", "both", False, "sound", [], "When the chain shows no progress, an overshoot over 2 reaches 'continue' with no flag (only the census's eps-beyond-total class sees it), and one of 2 or less dismisses every open count_mismatch flag of the series, the kind I36 and I38 file their flags under.", None, [30, 31, 32])
add("I34", "A stitched series' structure is never rewritten by a refresh.", "gate", None, "overlaps", ["I32"], "Its episode-row clause is I32's.", None, [50])
add("I35", "A component with nothing aired holds a null span, never start after end.", "both", True, "sound", [], "0 backward spans; the class exists.", None, [38])
add("I36", "An entry shows only its scoped range of the manga; unscoped sequel pairs on one manga are flagged.", "both", True, "sound", [], "The auto-flag stands open on the one such pair (the-prince-of-tennis, 1095 / 1096); its census class lives in audit-manga-coverage.ts.", "Naruto shows chapters 1 to 244, not the franchise.", [52, 32])
add("I37", "An adjoining same-manga sibling's scope makes the residue flow, and the tail is suppressed.", "gate", None, "sound", [], "One display rule.", "Naruto shows no 'manga ahead' tail; Shippuden continues it.", [])
add("I38", "A series' manga is the ADAPTATION edge to a MANGA node; none is a flagged hole.", "both", True, "sound", [], "Both manga-sourced series without a link (dragon-ball-gt, the-beginning-after-the-end) carry an open flag.", None, [33])
add("I39", "Numbered extras and span overrides are ruled structure laid out by one planner.", "both", None, "sound", [], "One thing, with an outcome class.", None, [])
add("I40", "source_relation is adaptation, parallel or null, derived from a ruling map.", "both", None, "sound", [], "Stored: one parallel (dragon-ball-super), null on exactly the 39 originals.", None, [])
add("I41", "A franchise's reading chain is a ruled sequence of manga works, with a label write gate.", "both", None, "sound", [], "One thing; its alias list holds its own id.", None, [48])
add("I42", "Unowned story relations of owned entries are listed candidates whose proposals never write.", "both", None, "overlaps", ["I13", "I15"], "Its clause (i) restates I13's skip-split and clause (2) I15's open-ended declaration.", None, [45, 49])
add("I43", "A franchise is a ruled umbrella over series, never a merge.", "both", True, "sound", [], "54 franchises, 142 members, every related series a member, no relation across two franchises.", "Nothing yet: the app reads franchise_id, the grouping UI is later.", [39])
add("I44", "An AFL page for a held series attaches by identity behind a span gate, else is held.", "both", True, "sound", [], "adoptionVerdict holds both signals; its cite of I3 as the same two-signal rule is loose, since I3 asks for the span only at its prefix tier.", None, [42, 43, 44])
add("I45", "Every related work is a ledger row with kind, standing and position, in three layers.", "both", None, "overlaps", ["N31", "I13", "I47"], "Its page layer is N31's, which parks surfacing (0 of 854 rows labeled), and its edge clause is I47's.", "No related work shows on any series page today.", [12, 13, 14, 15, 16, 51])
add("I46", "One ledger row per work per series, and a registry that maps external ids into its identity.", "both", False, "unclear", [], "Read as written, the identity is (series_id, anilist_id); the code and the table key it by AniList id alone, and 32 AniList ids sit in two or more series' ledgers under one registry row each.", None, [9, 10, 11])
add("I47", "A relation type or source tag routes a candidate and never asserts a fact.", "gate", None, "overlaps", ["I45"], "Its consequence (1) is written into I45 as well.", None, [51])
add("I48", "A five-minute-or-less TV_SHORT or ONA reached by a non-sequel relation is a related work, never a series.", "both", True, "sound", [], "The bound is 5 minutes; the outcome class exists in audit-discovery.", None, [54])
X = [x for x in X if x]
with open(f"{P}/rules.jsonl", "w") as f:
    for x in X: f.write(json.dumps(x, ensure_ascii=False) + "\n")
Q = [
 {"rule": "I45", "question": "Does a canon film the sources place between seasons stay off the series page while N31 parks surfacing, or is it the first labeled row?",
  "example": "made-in-abyss 13.52, 'Made in Abyss: Dawn of the Deep Soul', movie, standing canon, display_label null", "ways": ["stays parked for every series", "label canon films now", "label every standing-ruled extra"], "rows": ["fI-15", "fI-16", "fI-13"]},
 {"rule": "I19", "question": "Do uncounted in-flow films and OVAs stay as null-span components, as N4 and I27 say, or move to the related-works ledger, as I19 says?",
  "example": "monogatari-series component 9260, 'Kizumonogatari I: Tekketsu-hen', kind movie, episode_start null", "ways": ["keep them as components and amend I19", "move them to the ledger and amend N4 / I27", "keep only those a ruling names"], "rows": ["fI-5", "fI-6", "fI-8"]},
 {"rule": "I7", "question": "May a stitched series carry a title of ours rather than its head entry's AniList title?",
  "example": "monogatari-series, title 'Monogatari Series', AniList head 'Bakemonogatari'", "ways": ["yes, an I15 aggregate names itself (I7 amended)", "no, use the head's AniList title", "use a franchise or AniList umbrella title where AniList has one"], "rows": ["fI-40"]},
]
with open(f"{P}/questions.jsonl", "w") as f:
    for q in Q: f.write(json.dumps(q, ensure_ascii=False) + "\n")
print(len(X), len(Q))
