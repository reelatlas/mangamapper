# RM58 worker G: writes rows.jsonl (hand rows + the generated count rows), checklist.jsonl, five.jsonl.
# Run: python3 -I write_rows.py <folder>   (after conditions.py and stats.py)
import json, sys, os
G = sys.argv[1]; D = os.path.join(G, 'data'); DAY = '2026-12-12'
R = '/Users/sean/Projects/mangamapper/'
RULES = R + 'docs/rules.md'; AUD = R + 'scripts/ingest/audit-ui-truth.ts'; CK = R + 'scripts/ingest/lib/census-kinds.ts'
RB = R + 'docs/runbook.md'; ST = R + 'docs/STATE.md'; SK = R + 'scripts/ingest/lib/rulings/source-kinds.ts'
COND = os.path.join(G, 'scripts', 'conditions.py'); STATS = os.path.join(G, 'scripts', 'stats.py')
Q = R + 'docs/restructure/2026-12-12-rm58/tools/q.mjs'
rows = []
def row(i, claim, kind, source, line, quote, level, check, saved=None):
    rows.append({'id': f'g-{i}', 'q': 5, 'claim': claim, 'kind': kind, 'source': source, 'line': line, 'quote': quote,
                 'saved': saved, 'date': DAY, 'level': level, 'check': check})
def line_of(path, needle):
    for l in open(path):
        if needle in l: return l.rstrip('\n')
    raise SystemExit(f'not found: {needle} in {path}')

row(1, 'P25 locks a series that is finished, fully published, and whose mapping is researched, cross-verified and signed by me; the last three are not stored columns.', 'doc', RULES, 4168,
    'A series that is FINISHED and FULLY PUBLISHED, with its mapping researched, cross-verified and Sean-signed, is LOCKED', 'asserted', 'read docs/rules.md at ### P25')
row(2, "P25's mechanical half, the signing queue permanence_candidate, is five tests: anime finished, source finished where an instrument exists, mapping full, a research/manual-tier anchor, no open census item.", 'doc', RULES, 4170,
    'permanence_candidate (the mechanical half: anime finished, source finished where an instrument exists, mapping full, a research/manual-tier anchor, no open census item) is the signing queue', 'asserted', 'read docs/rules.md at ### P25 *Why*')
row(3, 'P22: a rule-change deep pass revisits even a locked series, so being locked does not close a series against a future rule change.', 'doc', RULES, 4129,
    'a routine deep skips locked series, a rule-change deep never does.', 'asserted', 'read docs/rules.md at ### P22')
row(4, 'P21 has no audit class: whether a rule change since a series was last read invalidates it is not a stored or computed value.', 'doc', RULES, 4123,
    '**audit: none — automation backlog**', 'asserted', 'read docs/rules.md at ### P21')
row(5, 'The lock test refuses any series whose anime status is not finished.', 'code', AUD, 1218,
    "if (row.status !== 'finished') return `anime ${row.status}`;", 'measured', 'read audit-ui-truth.ts verdict()')
row(6, 'The lock test refuses a series with no source kind or the kind other (a T25 ruling pending).', 'code', AUD, 1219,
    "if (!row.source_type || row.source_type === 'other') return `source kind ${row.source_type} (a ruling is pending, T25)`;", 'measured', 'read audit-ui-truth.ts verdict()')
row(7, "Where an instrument exists the lock test reads the source's end from series.manga_status, for every source kind, novels included.", 'code', AUD, 1221,
    "if (instrument && row.manga_status !== 'finished') return `source ${row.manga_status}`;", 'measured', 'read audit-ui-truth.ts verdict()')
row(8, 'Where an instrument exists the lock test needs the series in the ok_full class.', 'code', AUD, 1222,
    "if (instrument && !full.has(row.id)) return 'mapping not full';", 'measured', 'read audit-ui-truth.ts verdict()')
row(9, 'Where an instrument exists the lock test needs one anchor whose source is not afg, mu or afg-continua.', 'code', AUD, 1223,
    "if (instrument && !researched.has(row.id)) return 'no research/manual-tier anchor';", 'measured', 'read audit-ui-truth.ts verdict()')
row(10, 'A loose-mode series with an instrument is set aside before ok_full is assigned, so it can never pass "mapping full" and never becomes a lock candidate (reasoned from lines 979 and 994).', 'code', AUD, 979,
    "if (row.mapping_mode === 'loose') { classes.ok_loose.push(row.id); continue; }", 'reasoned', 'read audit-ui-truth.ts 979-994 and 1222')
row(11, 'A parallel series (A46) is likewise set aside before ok_full, so under the lock test it can never be "full" (reasoned from lines 981 and 1222).', 'code', AUD, 981,
    'if (isParallelSeries(row.id)) { classes.ok_parallel.push(row.id); continue; }', 'reasoned', 'read audit-ui-truth.ts 981 and 1222')
row(12, '"No open census item" means no line in any of 50 named classes (OPEN_CLASSES); the count of 50 is from my stats script.', 'code', AUD, 1205,
    "const OPEN_CLASSES = ['integrity_eps_beyond_total'...'identity_registry_gap', 'adoption_held'];", 'measured', 'count the names on audit-ui-truth.ts:1205')
row(13, 'A census line is tied to a series by its first word; a line that starts with another word is dropped, so the three boundaries_* classes (lines start "manga <id>") and integrity_double_claimed ("anilist <id>") never hold a lock candidate back, though they are in OPEN_CLASSES (reasoned from 1209-1210, 1079, 1083, 1098, 332).', 'code', AUD, 1209,
    'const sid = String(line).split(/[:\\s]/)[0];...if (!ids.has(sid)) continue;', 'reasoned', 'read audit-ui-truth.ts 1209-1210 against the push lines 332, 1079, 1083, 1098')
row(14, 'boundaries_beyond_total lines begin with the word manga, not a series id.', 'code', AUD, 1083,
    'classes.boundaries_beyond_total.push(`manga ${mid}', 'measured', 'read audit-ui-truth.ts:1083')
row(15, 'The audit that computes the census writes to the database (it sets asterisk_review to pending), so the brief keeps it unrun and the 50-class test cannot be reproduced here whole.', 'code', AUD, 635,
    "await db.from('series').update({ asterisk_review: 'pending' }).eq('id', sid);", 'measured', 'read audit-ui-truth.ts:632-639')
row(16, 'A series with any episode annotation is open (asterisk_unreviewed) until its asterisk_review is approved.', 'code', AUD, 638,
    "if (row?.asterisk_review !== 'approved') {", 'measured', 'read audit-ui-truth.ts:638-639')
sp = [l.rstrip('\n') for l in open(os.path.join(D, 'spreads.jsonl'))]
SPF = os.path.join(D, 'spreads.jsonl')
row(17, 'In the live data no series has approved asterisk_review: 181 are pending and 194 null.', 'data', STATS, None, sp[1], 'measured', 'requery series?select=asterisk_review', SPF)
row(18, 'runbook §6: an open ingest_flags row is the human loop, mine to confirm or dismiss.', 'doc', RB, 129,
    "`ingest_flags` where `status = 'open'` is the human loop: Sean confirms or", 'asserted', 'read docs/runbook.md §6')
row(19, 'The lock test reads no open ingest_flags row: OPEN_CLASSES names census classes only (adoption_held is the one that reads flags, for HELD adoptions), so a series with an open count_mismatch flag can still be a candidate (reasoned from 1205 and the verdict 1218-1225).', 'code', AUD, 1224,
    'const open = openBy.get(row.id);', 'reasoned', 'read audit-ui-truth.ts 1205-1225; confirm no flag class is in OPEN_CLASSES')
row(20, 'In the live data series.permanence is null on all 375 series: nothing is locked, though P25 names 15 witnesses.', 'data', STATS, None, sp[0], 'measured', 'requery series?select=permanence&permanence=not.is.null', SPF)
row(21, "STATE's standing queues for me include per-series sign-offs the data does not mark: two sliver sign-offs, five fractionals, Berserk's count_mismatch flag, soul-eater-not's N22 anchor, and permanence_candidate 53.", 'doc', ST, 12,
    "Standing queues unchanged: the Tennis annotation sign-off (asterisk_unreviewed 181), the two sliver sign-offs (tokyo-mew-mew 38 / one-piece 195), the five fractionals, the Berserk count_mismatch flag, soul-eater-not's N22 anchor, permanence_candidate 53 (the lock pass), the open-flag backlog (359).", 'asserted', 'read docs/STATE.md row awaiting Sean')
row(22, 'Open ingest_flags today: 399 rows on 358 keys, 159 of the keys not a series id (afg: prefixes, source slugs); STATE says 359.', 'data', STATS, None, sp[4], 'measured', 'requery ingest_flags?status=eq.open', SPF)
row(23, 'On the 254 series finished both sides, 148 open flags stand, 113 of them count_mismatch.', 'data', STATS, None, sp[5], 'measured', 'requery ingest_flags?status=eq.open and join to series ids', SPF)
row(24, 'Light novels: 42 of 44 are finished anime with manga_status none, so under line 1221 no light novel passes "source finished"; the stored data has no field for a novel having ended (reasoned with g-7).', 'data', STATS, None, sp[2], 'reasoned', 'requery series?source_type=eq.light_novel&select=status,manga_status', SPF)
row(25, 'The finished-both-sides set is 254: 201 manga, 2 manhwa, and 51 with no instrument (38 original, 9 visual novel, 4 video game), which pass the source test with no source end stored.', 'data', STATS, None, sp[3], 'measured', 'rerun stats.py', SPF)
row(26, 'My reading of the countable conditions, flags and the lock left out, gives 52 series, against the 53 candidates STATE names; my approximations (no ANCHOR_SUPPRESSED, offSource, parallel or volumeFor maps) explain a difference of this size, not proven.', 'data', STATS, None, sp[7], 'reasoned', 'run the audit on a copy and diff its permanence_candidate list against data/per_series.jsonl', SPF)
row(27, 'P25 names rurouni-kenshin among its witnesses.', 'doc', RULES, 4176,
    '- witnesses: sket-dance, bobobo-bo-bo-bobo, rurouni-kenshin', 'asserted', 'read docs/rules.md ### P25 witnesses')
row(28, 'A source kind with unit none (visual_novel, video_game, original, other) has no instrument, so the lock test asks nothing of its source, its mapping or its anchors.', 'code', SK, 82,
    "return !!k && k.value !== 'original' && k.unit !== 'none';", 'measured', 'read source-kinds.ts:82-85 and 58-61')
row(29, 'census-kinds.ts sorts classes into violation, queue and listing; permanence_candidate and most OPEN_CLASSES are not in its map (it prints them unkinded).', 'code', CK, 38,
    "'   [unkinded — add it to lib/census-kinds.ts]'", 'measured', 'read lib/census-kinds.ts whole (39 lines)')
# the five, one data row each from per_series.jsonl
PS = os.path.join(D, 'per_series.jsonl'); FLF = os.path.join(D, 'flags_open.jsonl')
FIVE = [('dragon-ball-z', 'more than 200 episodes (291), one component'), ('07-ghost', 'a single season (25 episodes, one component, no filler)'),
        ('rurouni-kenshin', 'filler episodes (44 of 100), and a P25 witness'), ('dr-stone', 'several components (8)'),
        ('solo-leveling', 'a source that is not a manga (manhwa); no light novel is finished on both sides, g-24')]
ev = {}
for n, (sid, why) in enumerate(FIVE):
    l = line_of(PS, f'"series_id": "{sid}"')
    row(30 + n, f'{sid}, chosen for {why}: my conditions read from the live rows, as in its per_series line.', 'data', COND, None, l, 'measured', f'rerun conditions.py; requery the six tables for {sid}', PS)
    ev[sid] = f'g-{30 + n}'
fl = {}
for n, sid in enumerate(['dragon-ball-z', 'rurouni-kenshin', 'solo-leveling']):
    l = line_of(FLF, f'"series_key":"{sid}"')
    row(35 + n, f'{sid} has an open ingest_flags row.', 'data', Q, None, l, 'measured', f'requery ingest_flags?series_key=eq.{sid}&status=eq.open', FLF)
    fl[sid] = f'g-{35 + n}'
for r in [json.loads(l) for l in open(os.path.join(D, 'count_rows.jsonl'))]: rows.append(r)
with open(os.path.join(G, 'rows.jsonl'), 'w') as o:
    for r in rows: o.write(json.dumps(r) + '\n')

CL = [
 ('anime finished', 'P25 (verdict, audit-ui-truth.ts:1218)', "series?select=id,status: status = finished", 'yes', ['g-2', 'g-5'], 'anime_finished'),
 ('source kind ruled (not null, not other)', 'P25, T25 (verdict 1219)', 'series.source_type not null and not other', 'yes', ['g-6'], 'source_kind_ruled'),
 ('source finished where an instrument exists', 'P25 (verdict 1221)', 'series.manga_status = finished when source_type has a unit', 'yes', ['g-7', 'g-24', 'g-28'], 'source_finished_where_instrument'),
 ('mapping mode not loose where an instrument exists', 'P25 via ok_full (audit 979)', 'series.mapping_mode != loose', 'yes', ['g-10'], 'mapping_mode_not_loose_where_instrument'),
 ('not a parallel series where an instrument exists', 'P25 via ok_full, A46 (audit 981)', 'by the RULED_ARCS / parallel map, not a stored column', 'no', ['g-11'], None),
 ('mapping full (ok_full)', 'P25 (verdict 1222)', 'approx: latest anchor carries a volume, or a volume_boundaries row holds its chapter', 'yes', ['g-8'], 'mapping_full_approx'),
 ('a research/manual-tier anchor where an instrument exists', 'P25 (verdict 1223)', 'chapter_anchors.source not in (afg, mu, afg-continua)', 'yes', ['g-9'], 'research_tier_anchor_where_instrument'),
 ('no open census item in the 50 OPEN_CLASSES, whole', 'P25 (verdict 1224-1225)', 'by the audit run only (it writes to series)', 'no', ['g-12', 'g-15'], None),
 ('no anchor on a filler or other non-canon row', 'A1, A44; class anchor_on_noncanon_row', 'chapter_anchors joined to episodes.type', 'yes', ['g-12'], 'no_anchor_on_noncanon_row'),
 ('no derived fractional-chapter anchor', 'class anchor_fractional_chapter', 'chapter_anchors.chapter not whole and source not manual/wiki', 'yes', ['g-12'], 'no_derived_fractional_anchor'),
 ('asterisk annotations signed (approved) or none', 'class asterisk_unreviewed; STATE queue', 'episode_annotations by series; series.asterisk_review = approved', 'yes', ['g-16', 'g-17', 'g-21'], 'asterisk_signed_or_none'),
 ('no unruled fractional', 'class fractional_unmodeled; STATE queue', 'ingest_fractionals with null disposition (approx: order-only components not subtracted)', 'yes', ['g-12', 'g-21'], 'no_unruled_fractional'),
 ('every episode row has title, air_date, format, minted_by', 'classes title_incomplete, airdate_incomplete, format_missing, row_minted_by_missing', 'episodes columns not null (approx: format_missing subtracts component cover)', 'yes', ['g-12'], 'episode_rows_complete'),
 ('episode rows equal aired episodes', 'classes integrity_total_beyond_eps, title_incomplete', 'count(episodes) = series.aired_episodes', 'yes', ['g-12'], 'rows_equal_aired'),
 ('no canon episode past the last anchor', 'class frontier_tail_null', 'approx: episodes canon/mixed beyond max anchor episode, ANCHOR_SUPPRESSED not read', 'yes', ['g-12'], 'no_frontier_tail_approx'),
 ('no gap of more than 12 canon episodes between anchors', 'class anchor_gap_research; A39', 'approx: non-filler rows between anchor episodes, offSource not read', 'yes', ['g-12'], 'no_anchor_gap_over_12_approx'),
 ('every episode row inside a component span', 'class episode_without_component', 'series_components episode_start..episode_end covers each row', 'yes', ['g-12'], 'every_row_in_a_component_approx'),
 ('volume boundaries within the chapter total', 'class boundaries_beyond_total; V4 (not tied to a series by the lock test)', 'volume_boundaries.chapter_end <= series.total_chapters', 'yes', ['g-13', 'g-14'], 'boundaries_within_total'),
 ('volume boundary starts rise', 'V1; class boundaries_degenerate (not tied to a series by the lock test)', 'volume_boundaries.chapter_start strictly rising by volume', 'yes', ['g-13'], 'boundaries_monotonic'),
 ('no open ingest_flags row', 'G1, runbook §6 (not read by the lock test)', "ingest_flags status = open and series_key = series.id", 'yes', ['g-18', 'g-19', 'g-22'], 'no_open_flag'),
 ('signed into the lock (series.permanence set)', 'P25, LOCKED map', 'series.permanence not null', 'yes', ['g-1', 'g-20'], 'locked'),
 ('mapping researched and cross-verified', 'P25, R1, R3, R24', 'by a person', 'no', ['g-1'], None),
 ('not touched by a rule change since its last deep read', 'P21, P22', 'by a person (P21 has no audit class)', 'no', ['g-3', 'g-4'], None),
 ('on no standing per-series queue in STATE (sliver sign-off, N22 anchor)', 'STATE awaiting Sean', 'by a person', 'no', ['g-21'], None),
]
with open(os.path.join(G, 'checklist.jsonl'), 'w') as o:
    for c, src, how, cnt, rs, _ in CL: o.write(json.dumps({'condition': c, 'comes_from': src, 'how_read': how, 'countable': cnt, 'rows': rs}) + '\n')
P = {json.loads(l)['series_id']: json.loads(l) for l in open(PS)}
with open(os.path.join(G, 'five.jsonl'), 'w') as o:
    for sid, _ in FIVE:
        for c, src, how, cnt, rs, key in CL:
            if key:
                met = 'yes' if P[sid][key] else 'no'
                e = fl[sid] if key == 'no_open_flag' and sid in fl else ev[sid]
            else:
                met, e = 'unknown', ev[sid]
            o.write(json.dumps({'series_id': sid, 'condition': c, 'met': met, 'evidence': e, 'rows': [e] + rs}) + '\n')
print(len(rows), 'rows;', len(CL), 'conditions')
