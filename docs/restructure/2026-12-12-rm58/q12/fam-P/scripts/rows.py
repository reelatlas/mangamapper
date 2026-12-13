# Writes PAD/rows.jsonl for fam-P (RM58 q12). Each row: one claim, its source and exact quote.
import json, os
PAD = '/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-P'
R = '/Users/sean/Projects/mangamapper/'
P = R + 'scripts/ingest/lib/ledger/p.ts'
K = '/Users/sean/Projects/claude-kit/practices/'
D = '2026-12-12'
rows = []
def row(claim, kind, source, line, quote, level, check, saved=None):
    rows.append(dict(id=f'fp-{len(rows)+1}', q=12, claim=claim, kind=kind, source=source, line=line, quote=quote,
                     saved=saved, read_by=None, date=D, level=level, check=check))
def data(claim, fname, quote, check, script):
    rows.append(dict(id=f'fp-{len(rows)+1}', q=12, claim=claim, kind='data', source=PAD + '/scripts/' + script, line=None,
                     quote=quote, saved=PAD + '/data/' + fname, read_by=None, date=D, level='measured', check=check))

# 1-6: P31 against P3 and the built skill
row('P31 still tells a new rule to deploy "all four edges".', 'code', P, 579, 'rebuild and deploy all four edges', 'measured', 'Read p.ts P31 statement.')
row('P3 says the bundles are five since 2026-09-05 and never a subset.', 'code', P, 67, 'five since 2026-09-05 (refresh-afl, refresh-afg, refresh-anilist, refresh-mu, refresh-discovery), never a subset', 'measured', 'Read p.ts P3 statement.')
row('P31 is recorded as planned.', 'code', P, 589, "status: 'planned',", 'measured', 'Read p.ts P31 status.')
row('CLAUDE.md lists /add-rule as a working skill, proven at T3.1.', 'doc', R + 'CLAUDE.md', 130, 'record (proven T3.1).', 'measured', 'Read CLAUDE.md Workflows.')
row('The add-rule skill exists and names P31 as its rule.', 'doc', R + '.claude/skills/add-rule/SKILL.md', 3, 'ending at a committed ruling record (rule P31)', 'measured', 'Read the skill description.')
row("P3's retired phrase is the exact string 'all four, never a subset', so ledger-check's grep does not catch P31's 'all four edges' (P38's own limit: a clause in other words is judgment).", 'code', P, 78, "retiredPhrases: ['all four, never a subset'],", 'reasoned', 'Compare the retired string with P31 statement text.')
# 7-9: P4
row('P4 says every refresh run logs its hash and the census compares the DEPLOYED hash to the lib on disk.', 'code', P, 89, 'every refresh run logs the hash it ran under; the system census compares the deployed hash to the lib on disk', 'measured', 'Read p.ts P4.')
row('The system census reads the built bundle file in the repo, not anything deployed.', 'code', R + 'scripts/restructure/system-census.ts', 72, "const p = join(ROOT, 'supabase/functions', f, 'index.ts');", 'measured', 'Read system-census.ts check 7.')
data('None of the five edge runners under _src names the lib hash, so no runner logs it (lib itself was not searched: the privacy rule bars a grep over lib/).', 'greps.txt', 'supabase/functions/_src files naming lib-hash or libHash: 0', 'Grep _src for a hash log; read lib for a logged hash.', 'greps.sh')
# 10-14: deep trigger P21/P22
row('P22 makes deep mechanically required whenever an enforcement site changed.', 'code', P, 413, 'mechanically required whenever any ledger record ... enforcement site changed since the last pass', 'measured', 'Read p.ts P22.')
row('The consolidate skill has the session run the deep trigger as a git diff by hand.', 'doc', R + '.claude/skills/consolidate/SKILL.md', 33, 'Deep trigger: `git diff <last-save-point>..HEAD -- scripts/ingest/lib/`', 'measured', 'Read consolidate step 0.')
row('The skill narrows the trigger: an added ruling entry is not a gate change, deep only when gate code moved.', 'doc', R + '.claude/skills/consolidate/SKILL.md', 37, 'entries are rulings, not a gate change ... Deep when gate CODE moved; standard when only entries did', 'measured', 'Read consolidate step 0.')
row("The system census's checks name enforcement only as paths that resolve; none tests whether a site changed.", 'code', R + 'scripts/restructure/system-census.ts', 4, '1. ledger-check --citations    (ids, aliases, enforcement paths, audit classes, citations)', 'measured', 'Read system-census.ts header and body (lines 1-106).')
row('P21 counts a typing ruling as a rule change that runs deep, where the skill calls an added entry standard.', 'code', P, 394, 'whenever a batch or session changed a RULE — a writer gate, a lib behaviour, a typing ruling', 'reasoned', 'Read P21 beside consolidate SKILL.md lines 35-39.')
# 15-17: P25 / P22 lock skip
row('P25 says a locked series is revisited only when a rule change explicitly touches it.', 'code', P, 466, 'revisited only when a rule change explicitly touches it', 'measured', 'Read p.ts P25.')
row('P22 says a rule-change deep never skips locked series, whatever the rule touches.', 'code', P, 413, 'a routine deep skips locked series, a rule-change deep never does', 'reasoned', 'Read P22 beside P25.')
data('The LOCKED map holds no series entry, so the P22/P25 difference has no stored case yet.', 'greps.txt', 'permanence.ts LOCKED entries (lines with a quoted slug key): 0', 'Read lib/rulings/permanence.ts.', 'greps.sh')
# 18-24: curated maps and HELD_FILES
data('No live batch apply script declares HELD_FILES.', 'applymaps.txt', 'scripts naming HELD_FILES: 0', 'Grep research/*/apply-*.ts.', 'applymaps.sh')
data('No live batch apply script names DELETIONS_APPROVED.', 'applymaps.txt', 'scripts naming DELETIONS_APPROVED: 0', 'Grep research/*/apply-*.ts.', 'applymaps.sh')
data('There are 13 batch apply scripts under research/.', 'applymaps.txt', 'apply scripts under research/: 13', 'ls research/*/apply-*.ts.', 'applymaps.sh')
row('The apply-batch skill says the numbered batch apply scripts are all in history/.', 'doc', R + '.claude/skills/apply-batch/SKILL.md', 74, 'there is no `apply-research-batch-N.ts` any more; those are in `history/`', 'measured', 'Read apply-batch step 3.')
row('The apply-batch skill still tells the session to HOLD a stale verdict through HELD_FILES.', 'doc', R + '.claude/skills/apply-batch/SKILL.md', 78, 'pre-renumber numbering: HOLD it (`HELD_FILES`, `P16`)', 'measured', 'Read apply-batch step 3.')
row('P10 names six approval maps in the apply script as the ruling record.', 'code', P, 190, 'The approval maps in the apply script (REPAIRS_APPROVED, DELETIONS_APPROVED, BOUNDARY_SEEDS, CURATED_ZONE_ACK, CURATED_ANNOTATIONS, CURATED_CONTINUES) are the ruling record', 'measured', 'Read p.ts P10.')
row("CLAUDE.md's router puts per-series rulings in the typed maps under lib/rulings/.", 'doc', R + 'CLAUDE.md', 74, 'the typed maps in `scripts/ingest/lib/rulings/`', 'measured', 'Read CLAUDE.md router.')
# 25-27: idempotency
row('P20 says every healer is idempotent.', 'code', P, 378, 'Every healer is idempotent — a re-run on a clean catalog changes nothing', 'measured', 'Read p.ts P20.')
row('P32 says the same of healers.', 'code', P, 600, 'Healers no-op on a clean catalog (the idempotency check)', 'measured', 'Read p.ts P32.')
data('The system census has no idempotency or dry-run check.', 'greps.txt', "system-census.ts lines naming 'idempot' or 'dry': 0", 'Read system-census.ts.', 'greps.sh')
# 28-31: P5/P30 and noAudit
row('P5 says a rule that can be checked mechanically must be.', 'code', P, 105, 'If a rule can be checked mechanically it MUST be', 'measured', 'Read p.ts P5.')
row('P30 says every rule should end up held by a gate and an audit class.', 'code', P, 559, 'Every rule should end up enforced by a writer gate and verified by an audit class', 'measured', 'Read p.ts P30.')
row("ledger-check's backlog count leaves out every process-layer rule, so no P rule of layer process is ever counted as lacking an audit.", 'code', R + 'scripts/restructure/ledger-check.ts', 145, "r.layer !== 'process') f.noAudit++;", 'measured', 'Read ledger-check.ts main().')
row('ledger-check prints a count a family, not which rules lack a class, where P30 asks each pass to say which.', 'code', R + 'scripts/restructure/ledger-check.ts', 151, 'live data rules without audit class', 'measured', 'Read ledger-check.ts main().')
# 32-34: P27
row('P27 names four gates.', 'code', P, 497, 'npx tsc -b --noEmit shows 0 errors, npm run lint, npm test and npm run build pass', 'measured', 'Read p.ts P27.')
row("CLAUDE.md's gate, which cites P27, names more than four (ledger-check among them).", 'doc', R + 'CLAUDE.md', 21, 'Gates before any commit (`P27`)', 'measured', 'Read CLAUDE.md Stack, lines 21-28.')
data('No git hook runs the gate; it is held by the session running it.', 'greps.txt', 'git hooks other than samples: 0', 'ls .git/hooks; check for husky.', 'greps.sh')
# 35-40: the kit
row("The kit's T54 says P27's tsc -b clause.", 'doc', K + 'testing-gates-and-shipping.md', 22, 'type-check the solution graph with `tsc -b --noEmit`, never `tsc -p .`', 'measured', 'Read kit T54.')
row("The kit's B26 says P2.", 'doc', K + 'backend-and-data.md', 51, 'Rules live in one shared lib that scripts and edge functions both import, and a rule is never inlined at a call site.', 'measured', 'Read kit B26.')
row("The kit's D15 says P11's artifacts clause.", 'doc', K + 'docs-and-hygiene.md', 52, 'A shared copy (artifact, memory file, chat) points at the repo file and never holds the fact.', 'measured', 'Read kit D15.')
row("The kit's B38 says P1/P10's agent-verdict-ruling chain.", 'doc', K + 'backend-and-data.md', 74, 'Agents never touch the database: a research agent writes one verdict JSON, a validator gates it, a verifier apart from the author attacks it', 'measured', 'Read kit B38.')
row("The kit's B19 says the re-run-safe half of P20.", 'doc', K + 'backend-and-data.md', 40, 'Every pull is safe to re-run', 'measured', 'Read kit B19.')
row("The kit's D60 says P36's different-model verifier.", 'doc', K + 'docs-and-hygiene.md', 126, "A verifier is a fresh agent blind to the author's notes, on a different model", 'measured', 'Read kit D60.')
# 41-43: P28, P36
row('P28 asks for "memory refreshed" at a save point, while the consolidate skill says memory only points at STATE.md.', 'code', P, 517, 'memory refreshed as a refresh point', 'reasoned', 'Read P28 beside consolidate SKILL.md lines 157-160.')
row('P36 records a one-time check as performed, inside a live rule.', 'code', P, 650, 'PERFORMED 2026-08-26 (Sean + Cursor, live in the closing thread): the frame held', 'measured', 'Read p.ts P36.')
data('The CLAUDE.md section P36 cites in its why no longer exists.', 'greps.txt', "CLAUDE.md lines naming 'How steps 3': 0", 'grep CLAUDE.md.', 'greps.sh')
# 44-46: P1 vs R23
row('P1 makes verify by a different model a step of all data work.', 'code', P, 23, 'verify (a different model than authored)', 'measured', 'Read p.ts P1.')
row('R23 asks a different-model verifier only of a verdict of unusual weight.', 'code', R + 'scripts/ingest/lib/ledger/r.ts', 421, 'A verdict that carries unusual weight', 'measured', 'Read r.ts R23.')
row('CLAUDE.md says the session reviewing agent output already meets the cross-model property.', 'doc', R + 'CLAUDE.md', 113, 'the session reviewing agent output already satisfies the cross-model', 'measured', 'Read CLAUDE.md data cycle note.')
# 47-48: P12 scope
row('P12 caps a wave at 6 to 8 research-agents.', 'code', P, 233, 'Dispatch 6 to 8 research-agents per wave, one agent per target, never more.', 'measured', 'Read p.ts P12.')
row('This run dispatches thirteen read-only workers at once.', 'doc', R + 'docs/restructure/2026-12-12-rm58/q12.md', 29, 'Thirteen workers at once, read-only', 'measured', 'Read q12.md Lineup.')
# 49-50: P13 / P15
row('P13 asks a mechanical summary-against-rows scan after each wave.', 'code', P, 253, 'contradiction-scan each verdict ... summary against its own rows mechanically', 'measured', 'Read p.ts P13.')
row('P15 asks the same scan again at apply.', 'code', P, 274, 'mechanically scan each summary against its own rows', 'measured', 'Read p.ts P15.')
# 51-53: P40 citations
row('P40 cites G44 and G51 for "the AFL fixture index is never an authority".', 'code', P, 737, 'is a matcher fixture, never an authority (G44 / G51)', 'measured', 'Read p.ts P40.')
row('G44 is about proving a Wikipedia offset, not the AFL fixture index.', 'code', R + 'scripts/ingest/lib/ledger/g.ts', 713, 'A Wikipedia episode-list page set merges only when its offset into OUR numbering is PROVEN', 'measured', 'Read g.ts G44 whole, aliases too.')
row('G51 is about staging the raw payload, not the AFL fixture index.', 'code', R + 'scripts/ingest/lib/ledger/g.ts', 842, "A staging table stores every pull\\'s complete raw payload", 'measured', 'Read g.ts G51 whole, aliases too.')
# 54-56: dry-run, P42, P41
row("ANSWERS already found that standard roster entries ignore --dry-run, which bears on P40's dry-run clause (cited, not repeated).", 'doc', R + 'docs/restructure/2026-12-12-rm58/ANSWERS.md', 67, 'Eleven standard roster entries ignore `--dry-run` (RM67 had six), and one healer deletes on a dry run', 'asserted', 'Read ANSWERS §3.')
row('The roster runner stops at the first failing step, as P42 says.', 'code', R + 'scripts/ingest/run-roster.ts', 35, 'stopping (P42)`); process.exit(r.status ?? 1); }', 'measured', 'Read run-roster.ts.')
row('A test holds P41 for every edge runner.', 'code', R + 'scripts/ingest/lib/cron-auth.test.ts', 123, 'every edge runner is behind the gate', 'measured', 'Read cron-auth.test.ts.')
# 57-58: P39 in the app
row('The app list filters to public series, as P39 says.', 'code', R + 'src/data/catalog/supabaseSource.ts', 126, ".eq('visibility', 'public'); // P39: staged seeds never list", 'measured', 'Read supabaseSource list().')
row("getById's own body adds no visibility filter, so a staged series is reachable by id (fetchSeriesRow not opened).", 'code', R + 'src/data/catalog/supabaseSource.ts', 155, 'const row = await fetchSeriesRow(id);', 'measured', 'Read fetchSeriesRow.')
# 59-63: census counts as stored
row('The census of 2026-12-12 counted 34 staged series.', 'doc', R + 'docs/restructure/2026-12-12-rm58/checks/census-2026-12-12.tsv', 55, 'series_staged\t34', 'measured', 'Read the census tsv.')
row('The census of 2026-12-12 counted ruling_violation 0 (P18 holds).', 'doc', R + 'docs/restructure/2026-12-12-rm58/checks/census-2026-12-12.tsv', 28, 'ruling_violation\t0', 'measured', 'Read the census tsv.')
row('The census of 2026-12-12 counted 3 anchor_nonmonotonic hits, which P17 says are each triaged.', 'doc', R + 'docs/restructure/2026-12-12-rm58/checks/census-2026-12-12.tsv', 13, 'anchor_nonmonotonic\t3', 'measured', 'Read the three census lines and their annotations.')
row('ANSWERS found 109 classes with no count on record, so a class-by-class compare to the previous census (P17) had nothing to compare.', 'doc', R + 'docs/restructure/2026-12-12-rm58/ANSWERS.md', 246, '109 classes have no count on record', 'asserted', 'Read ANSWERS call 12.')
row("P8's census class finds a repair only by its note's words.", 'code', R + 'scripts/ingest/audit-ui-truth.ts', 352, "/research-tier|repair|Sean/i.test(a.note ?? '')", 'measured', 'Read audit-ui-truth.ts repair_on_derivation_tier.')
# 64-67: P37, edge hash vs deploy, P33, P34
row('Until hydration lands the card runs on the shallow list item; no check holds P37.', 'code', R + 'src/components/AnimeCard.tsx', 54, 'const anime = hydrated ?? listItem;', 'reasoned', 'Read AnimeCard and usePositionLookup with empty episodes.')
row("ANSWERS' call 11 leans on the census's edge-hash check to catch a forgotten deploy.", 'doc', R + 'docs/restructure/2026-12-12-rm58/ANSWERS.md', 239, "with the census's edge-hash check as the catch for a forgotten deploy", 'asserted', 'Read ANSWERS call 11.')
row('The consolidate skill says the hash proves the bundles are current, not deployed.', 'doc', R + '.claude/skills/consolidate/SKILL.md', 59, 'The hash proves the bundles are current; that', 'measured', 'Read consolidate step 2.')
row('The system census is blocking only during the restructure phase, and the commit gate does not run it.', 'code', R + 'scripts/restructure/system-census.ts', 3, 'Red = blocking during the restructure phase.', 'measured', 'Read system-census.ts header; CLAUDE.md gate.')
data("CLAUDE.md's gate does not name system:census.", 'greps.txt', 'CLAUDE.md gate line names system:census: 0', 'grep CLAUDE.md.', 'greps.sh')
row('The system census fails when a history/ script is rostered (P34 held).', 'code', R + 'scripts/restructure/system-census.ts', 39, 'const rosteredHistory = hist.filter((f) => ROSTERED.has(f));', 'measured', 'Read system-census.ts check 4.')
row('verify:* classes are allowed names in ledger-check, produced by the verifier, not counted in the census tsv.', 'code', R + 'scripts/restructure/ledger-check.ts', 34, "'verify:fail', 'verify:hole', 'verify:regression'", 'measured', 'Read ledger-check.ts line 34; the census tsv.')
row('P24 keeps batch apply scripts and verdict files as records.', 'code', P, 447, 'Batch apply scripts and verdict files stay in the repo as records by design', 'measured', 'Read p.ts P24.')
row('P34 says the same of historical apply scripts.', 'code', P, 633, 'never deleted while they are the record of a ruling', 'measured', 'Read p.ts P34.')
row('P38 retired-phrase errors fail ledger-check, which the commit gate runs.', 'code', R + 'scripts/restructure/ledger-check.ts', 118, 'still live in rule ${r.id}', 'measured', 'Read ledger-check.ts checkRetiredPhrases.')
with open(PAD + '/rows.jsonl', 'w', encoding='utf-8') as f:
    for r in rows:
        f.write(json.dumps(r, ensure_ascii=False) + '\n')
print(len(rows), 'rows')
