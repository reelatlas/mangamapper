"""fam-A rows 46+: appended after rows.py. Run: python3 -I rows.py <PAD> && python3 -I rows_extra.py <PAD>."""
import json, sys

P = sys.argv[1]
R = '/Users/sean/Projects/mangamapper'
AU = f'{R}/scripts/ingest/audit-ui-truth.ts'
AS = f'{R}/src/data/catalog/assemble.ts'
MP = f'{R}/src/lib/mapping.ts'
D = '2026-12-12'
rows = [
 ('code', AS, 124, "start: anchor.start_chapter,",
  "toEpisodes carries the record's own start and builds the chapters string as start-end, so every display site that reads the span's first number reads the stored start (A14).", 'measured', 'Read assemble.ts lines 116-126.'),
 ('code', MP, 291, "if (!Number.isNaN(s) && /[-,]/.test(e.mangaMapping.chapters) && s < start && s >= floor && nextRegime === myRegime) start = s;",
  "The successor cap applies only to a stated span, within one regime, above the predecessor's floor, nearest row only (A16, A17).", 'measured', 'Read mapping.ts lines 286-293.'),
 ('code', AS, 145, "type: 'canon',",
  'An anchor at or below aired_episodes with no episode row gets a synthesized canon row (A42).', 'measured', 'Read assemble.ts lines 138-153.'),
 ('code', AU, 887, "if (!Number.isInteger(a.chapter) && a.source !== 'manual' && a.source !== 'wiki') {",
  'anchor_fractional_chapter counts only derived fractional anchors; research-tier ones are legal (A29).', 'measured', 'Read audit-ui-truth.ts lines 882-889.'),
 ('code', AU, 797, "if (v.start !== a.start_chapter) classes.start_sliver_mismatch.push(",
  'start_sliver_mismatch re-runs sliverStart over every manual anchor with a record (A10).', 'measured', 'Read audit-ui-truth.ts lines 790-798.'),
 ('code', AU, 687, "if (a.kind !== 'rearranged' && a.kind !== 'graft') continue;",
  'The rearranged-zone classes read rearranged/graft annotations with chapter data on unanchored rows, skipping loose, filler, adopted / side_source and suppressed rows, and split them on the zone-acknowledged marker (A3, A7).', 'measured', 'Read audit-ui-truth.ts lines 674-712.'),
 ('code', MP, 171, "same idx keeps the max. DECREASING chapters at later episodes are KEPT",
  'anchorPoints keeps decreasing points as stored (A19) and same-index duplicates keep the max (A33).', 'measured', 'Read mapping.ts lines 170-181.'),
 ('code', AS, 330, "if (!latestKnown && hasInstrument && !loose && row.total_chapters && row.status === 'finished' && lastCanonEpisode > 0) {",
  'Synthesis from totals runs only when no anchor exists, on a finished, non-loose series with real totals (A38, A27).', 'measured', 'Read assemble.ts lines 325-336.'),
 ('code', AU, 1039, "(e.type === 'canon' || e.type === 'mixed') && !ANCHOR_SUPPRESSED[row.id]?.includes(e.number),",
  'frontier_tail_null counts canon/mixed rows past the last anchor and leaves out suppressed rows (A35, A44).', 'measured', 'Read audit-ui-truth.ts lines 1035-1043.'),
]
with open(f'{P}/rows.jsonl', 'a') as f:
    for i, (kind, src, line, quote, claim, level, check) in enumerate(rows, 46):
        f.write(json.dumps({'id': f'fA-{i}', 'q': 12, 'claim': claim, 'kind': kind, 'source': src, 'line': line,
                            'quote': quote, 'saved': None, 'date': D, 'level': level, 'check': check}, ensure_ascii=False) + '\n')
print(len(rows), 'rows appended')
