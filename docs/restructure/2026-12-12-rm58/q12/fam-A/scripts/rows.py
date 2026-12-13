"""fam-A rows: writes PAD/rows.jsonl from the table below. Run: python3 -I rows.py <PAD>."""
import json, sys

P = sys.argv[1]
R = '/Users/sean/Projects/mangamapper'
LA = f'{R}/scripts/ingest/lib/ledger/a.ts'
AU = f'{R}/scripts/ingest/audit-ui-truth.ts'
AS = f'{R}/src/data/catalog/assemble.ts'
MP = f'{R}/src/lib/mapping.ts'
AN = f'{R}/scripts/ingest/lib/anchors.ts'
SL = f'{R}/scripts/ingest/lib/sliver.ts'
SB = f'{R}/src/data/catalog/supabaseSource.ts'
ANS = f'{R}/docs/restructure/2026-12-12-rm58/ANSWERS.md'
AZ = f'{P}/scripts/analyze.py'; AZO = f'{P}/data/analyze.out'
DT = f'{P}/scripts/detail.py'; DTO = f'{P}/data/detail.out'
RC = f'{P}/scripts/records.py'; RCO = f'{P}/data/records.out'
D = '2026-12-12'

rows = [
 # A8 / A47 / A4: what END is
 ('code', LA, 175, "Its END (chapter_anchors.chapter) is the last mainline chapter the episode adapts in RUNNING ORDER — the last chapter it adapts as its main content, not the numerically largest chapter it touches",
  'A8 defines an episode END as the last mainline chapter in running order, explicitly not the numerically largest chapter touched.', 'measured', 'Read a.ts line 175.'),
 ('code', LA, 969, "END (chapter_anchors.chapter) is the furthest mainline chapter the episode adapts (A4)",
  'A47 defines END as the furthest mainline chapter the episode adapts and cites A4, the opposite of A8; A4 is the SERIES coverage rule, not an episode END.', 'measured', 'Read a.ts line 969 beside line 175 and A4 title line 153.'),
 ('code', LA, 153, "title: 'Series coverage = furthest chapter adapted in the run'",
  "A4 is titled as series coverage, so A47's citation of A4 for an episode END names the wrong rule.", 'measured', 'Read a.ts line 153.'),
 ('code', SL, 66, "END is the furthest MAINLINE chapter the episode",
  "lib/sliver.ts repeats A47's 'furthest' definition in its comment, while sliverEnd itself reads the TRAILING segment in running order (A8's shape).", 'measured', 'Read sliver.ts lines 66 and 102-110.'),
 ('code', SL, 124, "scraps ? { end: end - 1, tail, tailChapter: tailNum, pages, reason: 'owned-tail' }",
  'sliverEnd moves an owned-tail END to end - 1 whatever the record holds before the tail; on a non-contiguous record (e.g. "63-64, 67 (p.1-3)") end - 1 is a chapter the episode never adapted, which A47 guards only for the sole-segment case.', 'reasoned', 'Read sliver.ts lines 101-125; feed a non-contiguous record by hand.'),
 ('data', AZ, None, "A8 anchors with a chapters_adapted record: 9004; END below the record max: 262",
  '262 of 9,004 anchors with a record store an END below the highest chapter their own record lists, all manual: the stored data follows A8 (running order / main content), not A47 "furthest".', 'measured', 'Rerun analyze.py over fresh pulls.'),
 ('data', AZ, None, "  END<max inuyasha 170 END 411 max 512 '409, 411, 380, 512, 505-506, 383-385, 410'",
  'inuyasha ep 170 stores END 411 for a record whose last segment is 410 and whose highest chapter is 512: neither running-order last (A8) nor furthest (A47) — a third reading, "main content".', 'measured', 'Read chapter_anchors inuyasha ep 170.'),
 # A9 x A2 / A8: mashle 24
 ('code', LA, 196, "the apply layer lifts END to the highest integer chapter in the adapted list so the anchor still works as a position instrument",
  'A9 lifts an END below its START to the highest integer in the adapted list, with no exception for a graft or cameo chapter listed there.', 'measured', 'Read a.ts line 196.'),
 ('code', LA, 202, "{ path: 'scripts/ingest/history/apply-research-batch-14.ts', symbol: 'main' },",
  "A9's only enforcement is two history apply scripts; lib/sliver.ts (the shared normalizer, P2) has no A9 derivation and no census class re-runs it.", 'measured', 'Read a.ts lines 201-204; grep lib/sliver.ts for A9.'),
 ('data', AZ, None, "  END<START mashle-magic-and-muscles 24 73 72 manual",
  'One stored anchor breaks A9 today: mashle ep 24 START 73, END 72.', 'measured', 'Read chapter_anchors mashle-magic-and-muscles ep 24.'),
 ('data', DT, None, "  mashle-magic-and-muscles ep 24 [canon] src manual START 73 END 72 cont 74 rec '73-74 + graft: 81 (mob-reveal epilogue pulled forward from the Tri-Mag'",
  "mashle ep 24's record lists a graft (81): A9 would lift END to 81, which A2/A12 forbid as position; A8 gives 74; the stored 72 is neither, and series coverage (max END, A4) reads 72 so continue reads 73 while the row's own continue is 74.", 'measured', 'Read the row; compute buildMapping continueFrom = coverage + 1.'),
 ('code', LA, 89, "a scene-level graft of a few pages — never becomes an anchor, a start_chapter, or a chapter number in position data",
  'A2 forbids a graft chapter from becoming position data.', 'measured', 'Read a.ts line 89.'),
 # A1 x A40 loose
 ('code', LA, 800, "it is excluded from every anchor-integrity check — non-monotonic, start-offtrend, chapter-space, A1 outcome",
  "A40 exempts loose series from the A1 outcome check, while A1 says filler rows never carry an anchor from ANY source.", 'measured', 'Read a.ts lines 19 and 800.'),
 ('code', AU, 837, "if (looseAll.has(sid)) continue;",
  'The census skips loose series before the anchor_on_noncanon_row test (line 892 sits inside the same loop), so an A1 break on a loose series is never counted.', 'measured', 'Read audit-ui-truth.ts lines 834-894.'),
 ('data', AZ, None, "  A1-loose blood-blockade-battlefront 12 14 manual filler",
  'A stored A1 break the census cannot see: blood-blockade-battlefront ep 12 is typed filler and carries a manual anchor (END 14).', 'measured', 'Read chapter_anchors and episodes for blood-blockade-battlefront ep 12.'),
 ('data', AZ, None, "  A1-nonloose my-dress-up-darling 13 47 afg filler",
  'A second standing A1 break, on a non-loose series: my-dress-up-darling ep 13 typed filler holds an afg anchor 44-47; the writer gate drops such rows, so the row was retyped after the last sync or the sync has not rerun.', 'measured', 'Read the row; run the census and look for it under anchor_on_noncanon_row.'),
 # A1 adopted / side_source
 ('code', LA, 19, "rows canon by ruling with no source position are annotated adopted / side_source and stay anchorless by A44",
  'A1 says adopted / side_source rows stay anchorless "by A44".', 'measured', 'Read a.ts line 19.'),
 ('code', AN, 372, "return t === undefined || t === 'canon' || t === 'mixed';",
  'syncAnchors filters by type and by ANCHOR_SUPPRESSED (line 378) only; no writer reads the adopted / side_source annotation, so A1\'s "stay anchorless by A44" has no gate for those rows.', 'measured', 'Read anchors.ts lines 369-389.'),
 ('data', DT, None, "T26-anchor rurouni-kenshin-2023 34 adopted afg 81 canon",
  'rurouni-kenshin-2023 ep 34 is annotated adopted and holds an afg anchor (ch 81).', 'measured', 'Read chapter_anchors and episode_annotations for rurouni-kenshin-2023 ep 34.'),
 ('code', AS, 305, "const coverageAnchor = anchors.reduce<AnchorRow | null>((m, a) => (m === null || a.chapter > m.chapter ? a : m), null);",
  "buildMapping takes coverage (A4) and the frontier episode over every stored anchor, unfiltered by row type or annotation, while toEpisodes (line 106) nulls the same anchors on the rows: a junk anchor on a filler or adopted row can still set coverage and continue.", 'measured', 'Read assemble.ts lines 297-324 and supabaseSource.ts lines 36-49.'),
 ('code', SB, 41, ".select('episode, volume, chapter, start_chapter')",
  "The client's anchor read selects every anchor of a series with no type or annotation filter.", 'measured', 'Read supabaseSource.ts lines 36-49.'),
 # A44 display
 ('code', LA, 887, "a row whose only source material is a weightless sliver has no position of its own — no anchor, the display carries the previous position forward",
  'A44 says a position-less row shows the previous position carried forward.', 'measured', 'Read a.ts line 887.'),
 ('code', MP, 227, "const ch = Math.round(prev.ch + frac * (p.ch - prev.ch));",
  'canonEpToCh interpolates every canon/mixed index between two anchors; nothing under src/ reads ANCHOR_SUPPRESSED (a grep for "suppress" in src/ finds only a scroll comment), so a suppressed row inside the frontier shows an interpolated estimate, not the carried-forward position.', 'measured', 'Read mapping.ts lines 213-236; grep src/ for suppress.'),
 ('data', AZ, None, "A44 suppressed canon/mixed rows inside their frontier: 24",
  '24 of the 42 suppressed rows sit between two anchors of their series, where the display interpolates.', 'measured', 'Rerun analyze.py.'),
 ('data', AZ, None, "  supp-inside x ep 16 | prev ep 15 END 41 | next ep 19 END 53 START 51",
  'x eps 16-18 are suppressed and sit between ep 15 (END 41) and ep 19 (END 53): the curve paints roughly 44, 47 and 50 on rows ruled to have no position.', 'reasoned', 'Render x eps 16-18 and read the shown chapter.'),
 ('data', AZ, None, "A44 anchors on suppressed rows: 0",
  'No stored anchor stands on any of the 42 suppressed rows: the writer side of A44 holds.', 'measured', 'Rerun analyze.py.'),
 # A47 sole segment x A44
 ('code', LA, 969, "such a row is a judgment call (A44 position-less, or the value stands), listed, never derived",
  'A47 leaves a sole-sliver row as a judgment (position-less or the value stands), while A44 rules that a weightless-sliver-only row has no position.', 'measured', 'Read a.ts lines 887 and 969.'),
 ('data', RC, None, "A47 sole-segment witness d-gray-man ep 66: no anchor stored",
  "A47's witness d-gray-man ep 66 has no anchor and is not in ANCHOR_SUPPRESSED, so it sits in neither state A47 names: it renders an interpolated estimate.", 'measured', 'Read chapter_anchors d-gray-man ep 66; grep anchor-suppressed.ts for d-gray-man.'),
 # A39 / A7 stale words
 ('code', LA, 780, "Filler and anime-only-canon episodes do not count toward the gap",
  'A39 still names the anime-only-canon type, which A1 (line 19) says T4.3 retired; the census counts rows not typed filler and not adopted / side_source (audit line 1019).', 'measured', 'Read a.ts lines 19 and 780; audit-ui-truth.ts line 1011.'),
 ('code', AU, 1019, "e.type !== 'filler' && !offSource.has(`${row.id}#${e.number}`)",
  'anchor_gap_research excludes filler and adopted / side_source rows; suppressed (A44) rows still count toward the gap.', 'measured', 'Read audit-ui-truth.ts lines 1011-1027.'),
 ('code', LA, 131, "filler/anime-only rows are never counted in either class",
  'A7 also still names "anime-only" rows; its class code skips filler, adopted / side_source and suppressed rows (audit lines 692-693).', 'measured', 'Read a.ts line 131 and audit-ui-truth.ts lines 686-694.'),
 # A30 canonical record
 ('data', RC, None, "A30 records by source: {'afg': 4519, 'manual': 4572}; outside the canonical grammar: {'manual': 298}",
  "298 of 4,572 manual chapters_adapted records hold prose outside A30's canonical serialization (e.g. '3, 4 (most) + minor ch-5 pulls'); no writer gate serializes manual records.", 'measured', 'Rerun records.py; read the 298.'),
 # A6 x A44
 ('code', LA, 72, "{ path: 'scripts/ingest/history/apply-research-batch-17.ts', symbol: 'DELETIONS_APPROVED' },",
  "A6's enforcement still names a one-shot history script, which A44's own why calls the gap it closed; A44 says its map IS the A6 triage.", 'measured', 'Read a.ts lines 72 and 887-889.'),
 # overlaps
 ('code', LA, 491, "any non-mu anchor already at the MU pin episode IS the frontier and the MU pin is skipped",
  'A24 carries the MU-pin redundancy clause that A26 states as its whole rule.', 'measured', 'Read a.ts lines 491 and 531.'),
 ('code', LA, 762, "Synthesis requires real totals and never overrides a stale anchor.",
  'A38 restates A27\'s "synthesis from totals never overrides a stale anchor".', 'measured', 'Read a.ts lines 549 and 762.'),
 ('code', MP, 151, "((a.onTrend && b.onTrend) || (!a.onTrend && !b.onTrend && b.ch >= a.ch)) && !(b.start != null && b.start < a.ch);",
  "bridgeable holds A18's regime test and its START clause in one predicate; A17's predecessor floor (canonEpStartCh line 271) restates the same back-reach test locally.", 'measured', 'Read mapping.ts lines 150-151 and 264-271.'),
 ('code', MP, 243, "clamp IS the majority rule",
  "The superseded majority rule (A11) survives as live wording in canonEpStartCh's comment and in A15's why; A11 carries no retiredPhrases, so ledger-check cannot flag it.", 'measured', 'Read mapping.ts line 243 and a.ts lines 244 and 332.'),
 # held checks
 ('code', AU, 852, "if (st != null && st < list[i - 1].chapter - 1) {",
  "anchor_start_offtrend fires on a start more than one below the previous END, as A21 says, and skips pairs with a rearranged/graft annotation (A41).", 'measured', 'Read audit-ui-truth.ts lines 851-857.'),
 ('code', AS, 367, "latestAnchor !== null && lastCanonEpisode > 0 && latestAnchor.episode >= lastCanonEpisode - 12;",
  "anchorsReachEnd is A37's window as written.", 'measured', 'Read assemble.ts lines 366-367.'),
 ('code', AN, 285, "if (isParallelSeries(seriesId)) return { anchors: 0, withheld: false };",
  'syncAnchors refuses a parallel series (A46); applyContinua does too (line 73).', 'measured', 'Read anchors.ts lines 73 and 285.'),
 ('data', AZ, None, "A46 anchors on parallel series: 0 (parallel series 1)",
  'No anchor stands on the one parallel series.', 'measured', 'Rerun analyze.py.'),
 ('code', AN, 387, "a.episode < c.episode ? a.chapter <= c.chapter : a.episode > c.episode ? a.chapter >= c.chapter : true,",
  "A25's curated-consistency filter does not exempt a curated anchor annotated as a rearrangement; ANSWERS.md already traces RM68 to it (cited, not repeated).", 'measured', 'Read anchors.ts lines 385-389 and ANSWERS.md lines 63-66.'),
 ('doc', ANS, 64, "the curated-consistency filter kept 29 of them out, because the manual anchors on",
  "This pass's answers already record A25 dropping 29 derived rows behind a flashback (RM68).", 'asserted', 'Read ANSWERS.md lines 63-66.'),
 ('data', AZ, None, "A1 anchors on noncanon rows: 2; on loose series: 1; on non-loose: 1",
  'Across 9,415 anchors, two stand on non-canon rows.', 'measured', 'Rerun analyze.py.'),
 ('code', AN, 173, "if (isAnchorSuppressed(s.id, ep)) return 'refused_episode_type';",
  'applyContinua refuses suppressed rows (A44) and, on lines 174-187, noncanon rows with a flag (A5).', 'measured', 'Read anchors.ts lines 173-187.'),
]

with open(f'{P}/rows.jsonl', 'w') as f:
    for i, (kind, src, line, quote, claim, level, check) in enumerate(rows, 1):
        saved = None
        if kind == 'data':
            saved = {AZ: AZO, DT: DTO, RC: RCO}[src]
        f.write(json.dumps({'id': f'fA-{i}', 'q': 12, 'claim': claim, 'kind': kind, 'source': src, 'line': line,
                            'quote': quote, 'saved': saved, 'date': D, 'level': level, 'check': check}, ensure_ascii=False) + '\n')
print(len(rows), 'rows')
