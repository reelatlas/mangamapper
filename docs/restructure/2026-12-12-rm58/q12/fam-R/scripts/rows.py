# Writes rows.jsonl for fam-R. Usage: python3 -I rows.py <pad>
import sys, json, os
pad = sys.argv[1]
R = '/Users/sean/Projects/mangamapper/'
RT = R + 'scripts/ingest/lib/ledger/r.ts'
AG = R + '.claude/agents/research-agent.md'
VF = R + '.claude/agents/verdict-verifier.md'
VA = R + 'scripts/ingest/research/batch21/validate.ts'
P17 = R + 'scripts/ingest/research/batch17/PROTOCOL.md'
P24 = R + 'scripts/ingest/research/batch24/PROTOCOL.md'
SK = R + '.claude/skills/research-batch/SKILL.md'
VS = pad + '/scripts/verdicts.py'; PB = pad + '/scripts/perbatch.py'; KS = pad + '/scripts/keys.py'
D = '2026-12-12'
rows = []
def code(claim, src, line, quote, level, check, kind='code'):
    rows.append(dict(claim=claim, kind=kind, source=src, line=line, quote=quote, saved=None, read_by=None, date=D, level=level, check=check))
def data(claim, script, saved, quote, level, check):
    rows.append(dict(claim=claim, kind='data', source=script, line=None, quote=quote, saved=saved, read_by=None, date=D, level=level, check=check))
code("R8 cites a rule R9 for chapters_adapted; no ledger file holds an R9 (a grep of scripts/ingest/lib/ledger/*.ts for R9 finds only this line).", RT, 169, "chapters_adapted (R9)", 'measured', "grep -n 'R9' scripts/ingest/lib/ledger/*.ts")
code("A30 already requires every research anchor to carry START, END, continue, chapters_adapted and volume, which is R8's full-record shape; A30 carries the alias 'chapters_adapted' that R8's dangling R9 points at.", R+'scripts/ingest/lib/ledger/a.ts', 594, "every research anchor carries all four plus volume", 'reasoned', "read a.ts A30 beside r.ts R8")
code("validate.ts refuses an anchor with fewer than two sources: it counts entries in sources, not their independence and not whether each is a URL.", VA, 58, "has ${a.sources?.length ?? 0} sources (R3 needs 2)", 'measured', "read validate.ts line 58")
data("All 314 stored-verdict anchors with fewer than two sources are in batch 17; batches 20 to 24, the ones with a validate.ts, have none.", PB, 'data/perbatch.txt', "batch batch17 anchors=2100 aoc=7 end_ne_last_listed=44 lt2=314", 'measured', "rerun perbatch.py over scripts/ingest/research/batch*/out/*.json")
code("The verifier, named as R3's enforcement, hunts citation quality only as content farms or AI summaries used as primary; it is not told to count sources or test their independence.", VF, 36, "**Citation quality** — content farms or AI summaries used as primary.", 'reasoned', "read verdict-verifier.md lines 16-36")
code("The research agent's definition extends R3: lineages are counted by editorship, so translated wikis are one source; R3's record does not carry this.", AG, 138, "counts lineages by EDITORSHIP, never by language", 'measured', "read research-agent.md line 138 and r.ts R3")
code("R11 still lists anime-only-canon as a type a correction may carry.", RT, 205, "A type correction (canon | mixed | filler | anime-only-canon)", 'measured', "read r.ts line 205")
code("T27 says anime-only-canon is not a stored value.", R+'scripts/ingest/lib/ledger/t.ts', 604, "'anime-only-canon' is not a stored value (episodes_type_check)", 'measured', "read t.ts T27")
code("validate.ts refuses a verdict that mentions anime-only-canon, and allows only canon, mixed, filler in type_corrections.", VA, 83, "mentions the retired type 'anime-only-canon'", 'measured', "read validate.ts lines 16, 47, 83")
data("Eleven type corrections in stored verdicts carry anime-only-canon (batches 14, 15, 17).", VS, 'data/verdicts.txt', "type_correction_type anime-only-canon 11", 'measured', "rerun verdicts.py")
code("R11's enforcement path PROTOCOL is batch 17's, which allows anime-only-canon as a type.", P17, 94, "Types allowed in type_corrections: canon | mixed | filler | anime-only-canon.", 'measured', "read batch17/PROTOCOL.md line 94 and r.ts line 18")
code("Every R rule that names PROTOCOL as enforcement points at batch 17's protocol file.", RT, 18, "const PROTOCOL = 'scripts/ingest/research/batch17/PROTOCOL.md';", 'measured', "read r.ts line 18")
code("R10's statement lists ten annotation kinds as the closed vocabulary.", RT, 187, "adopted (basis author | studio | community, required) | retconned | side_source (the work named)", 'measured', "read r.ts line 187")
code("ANNOTATION_KINDS holds three kinds R10 does not list: recap and unverified (T28) and chain_source (T26 / I41).", R+'scripts/ingest/lib/annotations.ts', 30, "'recap', // T28 (2026-09-04)", 'measured', "read annotations.ts lines 19-33")
data("Stored verdicts carry 15 recap annotations, a kind R10's list does not name.", VS, 'data/verdicts.txt', "annotation_kind recap 15", 'measured', "rerun verdicts.py")
data("Stored verdicts carry 7 chain_source annotations, a kind R10's list does not name.", VS, 'data/verdicts.txt', "annotation_kind chain_source 7", 'measured', "rerun verdicts.py")
code("validate.ts refuses a repair without field, new, why or a source, but does not check old, though its message names old.", VA, 77, "if (!r.field || r.new === undefined || !r.why || !(r.sources?.length >= 1))", 'measured', "read validate.ts line 77")
data("Stored verdicts hold 374 repairs; the script's repairs_no_old counter prints no line, so every repair carries old.", VS, 'data/verdicts.txt', "count repairs 374", 'measured', "rerun verdicts.py; it prints a counter only when nonzero")
code("validate.ts holds the honest-gap deliverable as anchor_hostile, which needs a why and a source.", VA, 67, "needs why + a source", 'measured', "read validate.ts line 67")
code("R13 names zone_level_only as the honest-gap deliverable.", RT, 241, "`zone_level_only` — the best zone-level bound", 'measured', "read r.ts line 241")
data("zone_level_only appears only in batch 15 (49 files) and batch 16 (10 files); batches 19 to 24 deliver anchor_hostile instead.", VS, 'data/verdicts.txt', "batch batch16 files=10 flags_for_sean=10 zone_level_only=10", 'measured', "rerun verdicts.py, read its batch lines")
code("validate.ts refuses any confidence other than high or medium.", VA, 64, "if (!['high', 'medium'].includes(a.confidence))", 'measured', "read validate.ts line 64")
data("Of 4,087 stored-verdict anchors, 2,665 are high and 1,422 medium; no other value is stored.", VS, 'data/verdicts.txt', "confidence medium 1422", 'measured', "rerun verdicts.py")
code("Batch 24's protocol says it is pinned per wave, citing R31, while R31 is still marked planned.", P24, 1, "pinned per wave, R31", 'measured', "read batch24/PROTOCOL.md line 1 and r.ts line 577")
code("R31 asks for a pin by hash at dispatch, named in every verdict.", RT, 568, "pinned by hash at dispatch", 'measured', "read r.ts line 568")
code("The research-batch skill pins the protocol for the batch's lifetime, not per wave.", SK, 74, "Pin the PROTOCOL for the batch's lifetime (`R31`)", 'measured', "read SKILL.md line 74")
data("No stored verdict carries a key containing pin or protocol, so none names the pin R31 asks for.", KS, 'data/keys.txt', "any key containing 'pin' or 'protocol' 0 of 361", 'measured', "rerun keys.py")
data("No stored verdict carries rules_applied (R30).", KS, 'data/keys.txt', "key rules_applied 0 of 361", 'measured', "rerun keys.py")
code("R30's enforcement names the research agent's definition, which never mentions rules_applied (grep of research-agent.md finds none).", RT, 555, "{ path: 'docs/restructure/restructure-plan.md', symbol: 'T3.2' }, { path: AGENT }", 'measured', "grep -n rules_applied .claude/agents/research-agent.md")
code("validate.ts's own header lists its checks; none compares chapters_adapted with end_chapter or tests END order across rows, two of the checks R25 names.", VA, 4, "cites ≥2 sources per anchor (R3), keeps END ≥", 'reasoned', "read validate.ts lines 1-90 for a chapters_adapted or monotonicity test")
code("R25 says the scan checks that each row's chapters_adapted agrees with its end_chapter.", RT, 457, "chapters_adapted agrees with its end_chapter", 'measured', "read r.ts line 457")
code("The verifier is told to scan every verdict mechanically for the chapters_adapted against end_chapter class, a model doing what R25 gives a script.", VF, 22, "Scan every verdict mechanically for that class.", 'measured', "read verdict-verifier.md lines 18-22")
data("278 of 4,087 stored-verdict anchors have an END that is not the last chapter listed in chapters_adapted.", PB, 'data/perbatch.txt', "total anchors=4087 aoc=11 end_ne_last_listed=278 lt2=314", 'measured', "rerun perbatch.py")
code("A47 in the agent's definition makes a trailing scrap stay in chapters_adapted while END stays one lower, so END and the list may differ by rule; R25's agrees has no stated test.", AG, 111, "END stays X-1, the tail stays in `chapters_adapted`", 'reasoned', "read research-agent.md lines 109-113 beside r.ts line 457")
code("docs/data-pipeline.md, named as enforcement by R2 and R5, is a redirect stub since 2026-08-26.", R+'docs/data-pipeline.md', 1, "# The data pipeline — SPLIT on 2026-08-26 (restructure phase T1.1)", 'measured', "read docs/data-pipeline.md lines 1-10")
code("R2's other enforcement, the research-batch skill, has no word on precedence (grep -i precedence finds none).", RT, 62, "enforcement: [{ path: 'docs/data-pipeline.md' }, { path: SKILL }],", 'measured', "grep -n -i precedence .claude/skills/research-batch/SKILL.md")
code("R2 says a tie between writers escalates to research, which R1's research-first already says of every source disagreement.", RT, 57, "A tie or oddity between writers escalates to research", 'reasoned', "read r.ts R1 line 35 beside R2 line 57")
code("Batch 17's protocol lists fan threads as sources but does not say they are never the sole basis of an anchor; that clause of R5 is held only by R3's two-source count.", P17, 66, "\"where to continue the manga after episode N\" articles/threads (reddit", 'reasoned', "read batch17/PROTOCOL.md lines 65-67")
code("The research agent's bar holds R4: instant answers, AI summaries and content farms are cross-check only.", AG, 24, "Instant-answer boxes, AI summaries and content farms are", 'measured', "read research-agent.md lines 22-26")
code("This pass already found that Fandom's terms forbid automated access without written permission (call 13), the access R6 prescribes.", R+'docs/restructure/2026-12-12-rm58/ANSWERS.md', 51, "their terms forbid automated access without written permission (call 13)", 'asserted', "read ANSWERS.md lines 50-51", kind='doc')
code("anchor_gap_research fires only when more than 12 canon or mixed rows sit between two anchors, looser than R14's every 3 to 5 episodes (or about 10 on 100-plus series).", R+'scripts/ingest/audit-ui-truth.ts', 1019, "if (worst > 12) classes.anchor_gap_research.push(", 'measured', "read audit-ui-truth.ts lines 1005-1019")
code("Batch 17's protocol carries R14's density rule; batch 24's protocol and the agent's definition carry no density or lattice wording (grep).", P17, 12, "- **Density rule**: every canon/mixed episode when sources state it cheaply", 'measured', "grep -n -i 'density\\|lattice' batch24/PROTOCOL.md research-agent.md")
code("A41 also says a documented out-of-order series derives its rearranged annotations per episode from its anchors, which is R29's second clause.", R+'scripts/ingest/lib/ledger/a.ts', 824, "A documented out-of-order series derives its per-episode rearranged annotations", 'reasoned', "read a.ts A41 beside r.ts R29")
code("R29's gate is the REORDER_REGIMES map of a history script.", RT, 535, "{ path: 'scripts/ingest/history/apply-research-batch-17.ts', symbol: 'REORDER_REGIMES' },", 'measured', "read r.ts line 535")
code("The applied-rulings file says the batch-17 apply script is a cited record that is not modified, so REORDER_REGIMES is batch 17's map, not one later batches pass through.", R+'scripts/ingest/lib/rulings/applied/batch-17.ts', 4, "runnable record and is NOT modified", 'measured', "read rulings/applied/batch-17.ts lines 1-8")
code("Batch 24's protocol cites R24 for the cross-model verifier, which is R23's subject.", P24, 99, "on a DIFFERENT model than the author (R24)", 'measured', "read batch24/PROTOCOL.md line 99 and r.ts R23")
code("The skill's list of weight-bearing verdicts names a chapter-space claim where R23 names a re-anchor proposal.", SK, 102, "a repair contradicting stored data, a chapter-space claim", 'measured', "read SKILL.md lines 99-103 beside r.ts line 421")
code("CLAUDE.md says the session's own review of agent output already satisfies the cross-model property, with verdict-verifier on top.", R+'CLAUDE.md', 113, "already satisfies the cross-model", 'measured', "read CLAUDE.md model paragraph beside r.ts R23", kind='doc')
code("R28's small-sample rule is written only in batch 17's recovery record; the research-batch skill named as its enforcement has no small-sample wording (grep -i 'sample').", R+'scripts/ingest/research/batch17/CHUNK1-RECOVERY.md', 51, "EARLY D4 SIGNAL (small sample, but one-directional)", 'measured', "grep -n -i sample .claude/skills/research-batch/SKILL.md")
code("The research-batch skill speaks of dead agents only as a recovery from disk; it carries no extra look for an orphaned verdict (R26).", SK, 109, "recovery is FROM DISK", 'measured', "grep -n -i 'orphan' SKILL.md; read line 109")
code("R21 lists the verdict's fields; anchor_hostile, which validate.ts reads, is not among them.", RT, 385, "series_id, summary, anchors[], continue_points[], annotations[], type_corrections[], repairs[], structure, flags_for_sean[]", 'measured', "read r.ts line 385 beside validate.ts line 66")
data("structure, one of R21's fields, is in 299 of 361 stored verdicts.", KS, 'data/keys.txt', "key structure 299 of 361", 'measured', "rerun keys.py")
data("anchor_hostile, not in R21's list, is in 186 of 361 stored verdicts.", KS, 'data/keys.txt', "key anchor_hostile 186 of 361", 'measured', "rerun keys.py")
code("The agent's definition holds R22's scope: one target, one verdict, no database, no commit.", AG, 8, "You research ONE target and produce ONE cited verdict file.", 'measured', "read research-agent.md lines 8-10")
code("The verifier's definition carries R24's damage order.", VF, 16, "## What to hunt, in order of damage", 'measured', "read verdict-verifier.md lines 16-36")
data("Of 4,087 stored-verdict anchors, 31 carry no volume, a field R8 requires.", VS, 'data/verdicts.txt', "count anchors_no_volume 31", 'measured', "rerun verdicts.py")
code("The agent's definition holds R19's row-count identity check.", AG, 193, "**Row-count identity FIRST**", 'measured', "read research-agent.md lines 193-196")
code("The agent's definition holds R20's never-index-join rule.", AG, 184, "**Never index-join any per-episode chart.**", 'measured', "read research-agent.md lines 184-188")
code("The agent's definition holds R7's second-wiki habit.", AG, 218, "**Look for a second wiki.**", 'measured', "read research-agent.md lines 218-223")
code("validate.ts refuses an END beyond the series' chapter space plus five, a partial gate on R18's chapter space.", VA, 61, "beyond the chapter space (${space}) — wrong space?", 'measured', "read validate.ts line 61")
code("validate.ts checks flags_for_sean only for being a list; R17's medium-plus-flag on an unresolved disagreement is not checked.", VA, 84, "flags_for_sean is not a list (shape)", 'measured', "read validate.ts line 84")
code("R15 asks for exact anchors on the first and last episode of every season or arc; its audit classes are about the tail and the frontier.", RT, 277, "The first and last episode of every season/arc get exact anchors", 'reasoned', "read r.ts lines 277 and 284; open the two classes in audit-ui-truth.ts and audit-manga-coverage.ts")
code("R20's own why says the writer side (syncAnchors) still index-joins, so the rule binds research only.", RT, 368, "`syncAnchors` is still an index join behind a ±12 alignment gate", 'measured', "read r.ts line 368")
code("R16 rules out a low confidence.", RT, 295, "There is no `low`.", 'measured', "read r.ts line 295")
code("R1 forbids raw numbers reaching me.", RT, 35, "Flags and source disagreements are never presented to Sean as raw numbers.", 'measured', "read r.ts line 35")
code("R27 makes an anchor_on_noncanon_row hit its own per-episode work-list with two citations.", RT, 493, "is researched as a per-episode triage question", 'measured', "read r.ts line 493")
code("The agent's bar holds R6: wikis through the MediaWiki API, never HTML scraping.", AG, 23, "never HTML scraping", 'measured', "read research-agent.md lines 22-23")
with open(os.path.join(pad, 'rows.jsonl'), 'w') as o:
    for i, r in enumerate(rows, 1):
        o.write(json.dumps(dict(id=f"fr-{i}", q=12, **r), ensure_ascii=False) + "\n")
print(len(rows))
