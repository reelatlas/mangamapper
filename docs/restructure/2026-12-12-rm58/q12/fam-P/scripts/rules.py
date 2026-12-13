# Writes PAD/rules.jsonl and PAD/questions.jsonl for fam-P (RM58 q12).
import json
PAD = '/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-P'
R = []
def r(id, says, held_by, checked, verdict, with_, why, reader, rows):
    R.append(dict(id=id, says=says, held_by=held_by, held_by_checked=checked, verdict=verdict, **{'with': with_},
                  why=why, reaches_reader=reader, rows=rows))
F = False
r('P1', 'All data work runs the seven cycle steps in order, none skipped.', 'prose', True, 'overlaps', ['R23'],
  'P1 puts a different-model verify on every verdict, R23 only on a verdict of unusual weight, and CLAUDE.md says the session review already meets it; the agent-verdict-ruling chain is also the kit\'s B38.', None, ['fp-44', 'fp-45', 'fp-46', 'fp-38'])
r('P2', 'Every rule is written once in lib and used the same by scripts and edges.', 'audit', True, 'sound', [],
  'Held outcome-side by ruling_violation and, for components, by system-census check 8; the same rule stands in the kit as backend B26 (an overlap with the kit).', None, ['fp-36', 'fp-60'])
r('P3', 'A lib change rebuilds and deploys every edge bundle.', 'audit', F, 'unheld', [],
  'The census catches a missed rebuild (the built file\'s hash) but nothing reads what is deployed, so a missed deploy passes; ANSWERS\' call 11 leans on that check for exactly the missed deploy.', None, ['fp-2', 'fp-8', 'fp-65', 'fp-66'])
r('P4', 'Bundles carry the lib hash, runs log it, the census compares the deployed one.', 'audit', F, 'unheld', [],
  'The census compares the bundle file in the repo, not the deployed one, and none of the five runners logs the hash.', None, ['fp-7', 'fp-8', 'fp-9'])
r('P5', 'A misbehaving writer must show as data, and what code can check, code checks.', 'audit', True, 'overlaps', ['P30', 'P18'],
  'Its "checked mechanically it MUST be" is P30\'s judgment-to-gate-to-audit goal, and its ruling_violation half is P18.', None, ['fp-28', 'fp-29'])
r('P6', 'Incomplete data shows pending, hidden or a dash, never NaN or a guess.', 'audit', None, 'sound', [],
  'Held by the verifier\'s verify:fail, which ledger-check allows as a name but the census tsv does not count; mapping.ts and assemble.ts were not opened.', 'A reader sees pending, a hidden part or an honest dash where data is missing.', ['fp-70'])
r('P8', 'A repair on a derivation-tier row moves the row to manual.', 'audit', True, 'sound', [],
  'repair_on_derivation_tier reads 0, but it finds a repair only by the words in its note, so a repair noted otherwise is not counted; the gate it names is in a history script.', 'A repaired chapter keeps showing after the next re-derive.', ['fp-63'])
r('P9', 'A fix that works for one series only is the wrong fix.', 'prose', True, 'judgment', [],
  'Whether a fix is a one-off is a reader\'s judgment; only the consolidate skill and CLAUDE.md ask it.', None, [])
r('P10', 'Sean rules: a curated map decides, not an agent\'s verdict.', 'prose', F, 'stale', [],
  'The six maps it names are in no live apply script (rulings now live in lib/rulings/ per CLAUDE.md); the principle stands and is also the kit\'s B38.', None, ['fp-19', 'fp-20', 'fp-23', 'fp-24', 'fp-38'])
r('P11', 'Batch state lives in files on disk, never only in a session.', 'prose', True, 'overlaps', ['P13'],
  'Its recovery-record clause is P13\'s step 4; its artifacts clause is the kit\'s D15.', None, ['fp-37'])
r('P12', 'A research wave is 6 to 8 agents at most.', 'prose', True, 'unclear', [],
  'Read one way it caps research-agents of the data cycle only; read the other, its loss-control reason covers any fan-out, and this run sends thirteen at once.', None, ['fp-47', 'fp-48'])
r('P13', 'After each wave: validate, scan, commit, record, report, stop.', 'prose', True, 'overlaps', ['P15', 'P28'],
  'Its mechanical summary-against-rows scan is P15\'s step 1 again, and its report-and-stop is P28\'s save point.', None, ['fp-49', 'fp-50'])
r('P15', 'Apply runs read, curate, dry-run, apply, re-resolve, heal, verify, explain, save.', 'prose', True, 'overlaps', ['P13', 'P17', 'P19', 'P28'],
  'Its steps 1, 7, 8 and 9 are P13, P19, P17 and P28; the code it names is a history script.', None, ['fp-49', 'fp-50'])
r('P16', 'An uncurated or stale verdict file is held by name until ruled.', 'prose', F, 'unheld', [],
  'HELD_FILES exists only in the history script; none of the 13 live batch apply scripts declares it, yet the apply-batch skill still says to use it.', None, ['fp-18', 'fp-20', 'fp-21', 'fp-22'])
r('P17', 'Every census delta is compared with the last census and explained.', 'prose', True, 'unheld', [],
  'A class-by-class diff against a stored census is code work nothing does; 109 classes had no count on record, and 3 anchor_nonmonotonic hits stand.', None, ['fp-61', 'fp-62'])
r('P18', 'ruling_violation must be 0; the writer is fixed, not the data.', 'audit', True, 'overlaps', ['P5', 'P2'],
  'Read 0 on 2026-12-12; its class and its fix-the-writer clause are P5\'s and P2\'s.', None, ['fp-60'])
r('P19', 'After any change the whole series is verified through the app\'s own path.', 'audit', None, 'sound', [],
  'The verifier and its three classes exist; I read only the symbol line, not the function.', 'A series is checked as the app renders it.', ['fp-70'])
r('P20', 'Healers are idempotent and run from one roster.', 'audit', F, 'overlaps', ['P32'],
  'P32 says the idempotency clause again; the census checks the roster but nothing checks idempotency; the re-run-safe half is the kit\'s B19.', None, ['fp-25', 'fp-26', 'fp-27', 'fp-39'])
r('P21', 'Deep runs when a session changed a rule.', 'prose', True, 'overlaps', ['P22'],
  'P22 restates the trigger; P21 counts a typing ruling as a rule change, where the consolidate skill runs standard when only ruling entries were added.', None, ['fp-14', 'fp-12'])
r('P22', 'Deep is required when an enforcement site changed.', 'prose', F, 'unclear', ['P21', 'P25'],
  'It can mean any enforcement-site file changed (an added ruling entry counts) or that gate code moved (the skill\'s reading); and "mechanically" is a git diff by hand, not a census check.', None, ['fp-10', 'fp-11', 'fp-12', 'fp-13', 'fp-16'])
r('P23', 'In a deep rescan notes are re-checked, not obeyed blindly.', 'prose', True, 'judgment', [],
  'Whether a note still holds under current rules is a reader\'s call, and the skill says so.', None, [])
r('P24', 'Remove only with evidence, and list every removal.', 'prose', True, 'overlaps', ['P34'],
  'Its "batch apply scripts stay as records" is P34\'s "never deleted while the record of a ruling".', None, ['fp-71', 'fp-72'])
r('P25', 'A finished, Sean-signed series is locked and leaves routine deep rescans.', 'both', F, 'unclear', ['P22'],
  'Revisited only when a rule change touches it (P25) or on every rule-change deep (P22, the skill); no series is locked, and ANSWERS already found the lock does nothing.', None, ['fp-15', 'fp-16', 'fp-17'])
r('P27', 'Before a save point tsc -b, lint, test and build pass.', 'prose', True, 'stale', [],
  'Its four gates are behind the nine of the CLAUDE.md gate that cites it; no hook runs them; the tsc -b clause is the kit\'s T54.', None, ['fp-32', 'fp-33', 'fp-34', 'fp-35'])
r('P28', 'Each piece ends at a save point and offers the next step.', 'prose', True, 'overlaps', ['P13'],
  'Its report-and-ask is P13\'s step 5; its "memory refreshed" reads against the skill\'s "memory points here" and the kit\'s D15.', None, ['fp-41', 'fp-37'])
r('P29', 'Every learning goes to a named durable home.', 'prose', True, 'overlaps', ['P30', 'P31'],
  'Its RULE route (record, gate, audit) is P30\'s goal and P31\'s sequence.', None, [])
r('P30', 'Every rule should end with a gate and an audit class; the gaps are listed.', 'audit', F, 'overlaps', ['P5'],
  'It restates P5; ledger-check counts the gap per family, not by rule, and leaves out every process-layer rule.', None, ['fp-28', 'fp-29', 'fp-30', 'fp-31'])
r('P31', 'A new rule enters as gate, edges, audit, heal, deltas, record.', 'prose', True, 'stale', ['P3'],
  'Marked planned though the add-rule skill is built and CLAUDE.md calls it proven, and it still says four edges where P3 says five; the retired-phrase grep misses the wording.', None, ['fp-1', 'fp-2', 'fp-3', 'fp-4', 'fp-5', 'fp-6'])
r('P32', 'Every catalog walk is paged, counted and fails when short.', 'audit', True, 'overlaps', ['P20'],
  'Its healer-idempotency sentence is P20; the paging half runs in the system census, which the commit gate does not run.', None, ['fp-26', 'fp-68'])
r('P33', 'The system census checks the reference structure by code.', 'audit', F, 'unclear', [],
  'Blocking "during the restructure phase" can be read as still blocking or as lapsed; the commit gate does not run it; its ids-not-prose clause sits in ledger-check, not opened.', None, ['fp-13', 'fp-67', 'fp-68'])
r('P34', 'Historical apply scripts stay as records and are never rostered.', 'audit', True, 'sound', [],
  'The census fails a rostered history file; P24 says the keep-as-record half too.', None, ['fp-69', 'fp-72'])
r('P36', 'A different model checks the plan\'s frame, not only the data.', 'prose', True, 'stale', [],
  'It records a check as performed on 2026-08-26 and cites a CLAUDE.md section that is gone; the different-model idea is R23 and the kit\'s D60.', None, ['fp-42', 'fp-43', 'fp-40'])
r('P37', 'Episode-level display reads only the hydrated series.', 'nothing', F, 'unheld', [],
  'The card runs on the shallow item until hydration lands, and no test or type keeps episode facts off it.', 'Until a card hydrates it should show identity fields only.', ['fp-64'])
r('P38', 'A retired clause is listed and ledger-check fails while it survives.', 'both', True, 'sound', [],
  'ledger-check is in the commit gate and fails on a survivor; P31\'s "all four edges" shows the limit the rule itself names.', None, ['fp-73', 'fp-33', 'fp-6'])
r('P39', 'Visibility is derived: unclassified series are staged, off the list and search.', 'both', True, 'sound', [],
  'deriveVisibility, the list and search filters, and getById without one match the record.', 'A staged series (34 on 2026-12-12) is absent from the list and search but opens by link.', ['fp-57', 'fp-58', 'fp-59'])
r('P40', 'Only rebuild.ts deletes a series, and every deletion is a tombstone.', 'both', True, 'overlaps', ['I11'],
  'Its exclusion-is-a-disposition clause is I11; it cites G44 and G51 for the fixture-index clause, which neither says; its dry-run clause meets ANSWERS\' finding on --dry-run.', None, ['fp-51', 'fp-52', 'fp-53', 'fp-54'])
r('P41', 'An edge refresh runs only for a caller with the cron secret.', 'gate', True, 'sound', [],
  'One lib function and a test over every runner hold it, and npm test is in the gate.', None, ['fp-56'])
r('P42', 'A roster run stops at the first failing step.', 'gate', True, 'sound', [],
  'The runner exits on the first non-zero step; no test runs it against a failing step, as the record says.', None, ['fp-55'])
with open(PAD + '/rules.jsonl', 'w', encoding='utf-8') as f:
    for x in R:
        f.write(json.dumps(x, ensure_ascii=False) + '\n')
Q = [
  dict(rule='P12', question='Does the 6-to-8 cap cover every agent fan-out, or only research-agents of the data cycle?',
       example='No series: this run, q12.md line 29, dispatches thirteen read-only workers at once.',
       ways=['research-agents only', 'every fan-out', 'every fan-out that writes'], rows=['fp-47', 'fp-48']),
  dict(rule='P22', question='When a sitting only adds ruling entries under lib/rulings/, is deep owed?',
       example='No series read: the consolidate skill, lines 35-39, rules standard for an entry-only sitting; P21 and P22 read deep.',
       ways=['deep (the records as written)', 'standard (the skill)', 'deep only for entries that reverse an earlier ruling'], rows=['fp-10', 'fp-12', 'fp-14']),
  dict(rule='P25', question='Does a rule-change deep rescan a locked series the rule does not touch?',
       example='No series: the LOCKED map is empty, so no stored case yet.',
       ways=['yes, every rule-change deep (P22)', 'only when the rule touches it (P25)'], rows=['fp-15', 'fp-16', 'fp-17']),
]
with open(PAD + '/questions.jsonl', 'w', encoding='utf-8') as f:
    for x in Q:
        f.write(json.dumps(x, ensure_ascii=False) + '\n')
print(len(R), 'rules', len(Q), 'questions')
