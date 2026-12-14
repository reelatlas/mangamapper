import json, sys, os
R = '/Users/sean/Projects/mangamapper/'
W = 'docs/restructure/2026-12-12-rm58/wave4b.md'
P5 = 'docs/restructure/2026-12-12-rm58/page5/words.py'
CP = 'scripts/ingest/lib/labels/chapter-position.ts'
AV = 'scripts/ingest/lib/labels/any-value.ts'
OU = 'scripts/ingest/lib/labels/outside.ts'
SE = 'scripts/ingest/lib/labels/series.ts'
COV = 'scripts/ingest/lib/coverage.ts'
CON = 'scripts/ingest/lib/continues.ts'
HEAL = 'scripts/ingest/heal-coverage-continues.ts'
RET = 'scripts/ingest/heal-retired-continue-kinds.ts'
LC = 'scripts/ingest/lib/ledger/c.ts'
cache = {}
def line_of(f, q, near):
    if f not in cache: cache[f] = open(R + f, encoding='utf-8').read().split('\n')
    hits = [i + 1 for i, l in enumerate(cache[f]) if q in l]
    if not hits: sys.exit(f'NOT FOUND in {f}: {q!r}')
    return min(hits, key=lambda h: abs(h - near))
def ref(f, near, q): return {'file': f, 'line': line_of(f, q, near), 'quote': q}
rows = []
def row(id, f, near, stored, code, ruling, rows_today, verdict, edit, why):
    r = {'id': id, 'file': f, 'line': line_of(f, stored, near) if f else None, 'stored_words': stored,
         'code_says': code, 'ruling': ruling, 'rows_today': rows_today, 'verdict': verdict, 'edit': edit, 'why': why}
    rows.append(r)

row('continue_point (the question)', CP, 14, "asks: 'Where does the reader pick up the source?'",
    ref(COV, 4, 'The continue is where a reader who stops watching after this episode opens the book, and it flows FORWARD'),
    ref(W, 865, '**The point flows forward on every row.**'),
    {'points_stored': 3886, 'anchors': 9415}, 'holds', '',
    "The question's words match the walk and my forward ruling. Its 'said' line ('Renamed; no screen reads them yet') holds: under src/ only src/integrations/supabase/types.ts names continue_kind or continue_chapter.")

row('continue_point.mid_chapter (stored open)', CP, 19, "{ key: 'mid_chapter', label: 'Mid-chapter', means: 'The episode stopped partway through: start that chapter again'",
    ref(COV, 411, "let kind: ContinueKind = facts.partial != null ? 'open'"),
    ref(W, 544, 'one word, "Partially adapted", for the label, the case and the note'),
    {'open': 2719, 'healer': 2157, 'manual': 562, 'point_on_END': 2719}, 'differs',
    "label: 'Partially adapted'",
    "Differs on the ruling side (the label). The code and the meaning agree: 'open' is the END chapter still open, the point held on it (coverage.ts:5; my ruling at wave4b.md:868), and all 2,719 live rows point at their END. My fifth note (wave4b.md:585, '5 \"yes agree\" (\"Partially adapted\" as the one word)') gives the case the same word as the label and the note. The W1 card's 'Mid-chapter' (page5/words.py:228) came earlier and is overtaken. No ruling rewords the 'means' line, so it is not in the edit.")

row('continue_point.next_chapter (stored walk)', CP, 24, "{ key: 'next_chapter', label: 'Next chapter', means: 'The episode ended on a chapter\\'s last page'",
    ref(COV, 411, "facts.value > Math.floor(end) + 1 ? 'walk' : 'default'"),
    ref(P5, 228, 'The label is worked out from the two numbers, not read off the stored word.'),
    {'walk': 946, 'point_END_plus_1': 728, 'point_further_on': 215, 'point_on_END': 3}, 'differs',
    '',
    "Differs on the code side and the ruling side. The registry maps every stored 'walk' to Next chapter (who: rule). The code stores 'walk' both for a point past chapters earlier episodes finished (coverage.ts:411) and for END + 1 with a note (kindFor, coverage.ts:445). Live: 215 of the 946 sit further on than END + 1, and 3 hand-set rows sit on END. W1 is closed by my rulings (wave4b.md:1372) and says the label is worked out from the numbers (wave4b.md:1128). The 'means' line ('a chapter's last page') is narrower than the code's finishing test, 'FINISHED = substantively adapted (T28)' (coverage.ts:14), and my ruling at wave4b.md:1291 ('the first that adapts it whole or in substance'). No ruling gives a new line, so the edit is empty.")

row('continue_point.skipped_chapter (stored hole)', CP, 29, "{ key: 'skipped_chapter', label: 'Skipped chapter', means: 'The anime jumped over a chapter: read it first', status: 'in_use'",
    ref(CON, 37, "'hole' retired 2026-12-13, read on a stored row, never written"),
    ref(W, 879, '| `C6`, the stored kinds | `hole`, `open`, `walk`, `post_series` | `open`, `walk`, `post_series`;'),
    {'hole': 0}, 'no_rows', "status: 'retired'",
    "No live row holds 'hole' (0 of 9,415). The record still says status 'in_use'. My rule change (C6 after: open, walk, post_series) retires it, and the ledger's C6 says the same (ledger/c.ts:139, 'RETIRED 2026-12-13'). Its meaning, 'read it first', is what my forward ruling undid (wave4b.md:865). The status is the ruled edit. No ruling gives a meaning line for a retired word (parity's is empty).")

row('continue_point.after_the_finale (stored post_series)', CP, 34, "{ key: 'after_the_finale', label: 'After the finale', means: 'The anime is over, and the source goes on from here'",
    ref(COV, 412, "if (opts.finale) kind = 'post_series';"),
    ref(W, 500, 'ends here or not": the flag reads "Last episode"; "Manga fully adapted" is a case of its own'),
    {'post_series': 206, 'healer': 138, 'manual': 68, 'point_END_plus_1': 170, 'point_on_END': 27, 'point_further_on': 9}, 'differs',
    "label: 'Last episode'",
    "Differs on the ruling side. My third note gives the flag the words 'Last episode', 'as we dont know if anime ends here or not' (wave4b.md:499), which contradicts 'The anime is over'. 'the source goes on from here' is false on the 'Manga fully adapted' case. W16 is closed by my rulings (wave4b.md:1372). Its card has the finale as a yes or no beside the case, the case worked out (page5/words.py:168). The registry instead holds the finale as a fifth case, and 206 live rows hide their case: 170 END + 1, 27 on END, 9 further on. The code writes post_series on the last anchored row of a finished series (heal-coverage-continues.ts:48), which my C6 'after' column keeps as a stored kind. So the stored word holds and the label's shape differs. No ruling gives a 'means' line.")

row('continue_point.parity (retired)', CP, 39, "{ key: 'parity', label: 'parity', means: '', status: 'retired'",
    ref(CON, 43, "export const RETIRED_CONTINUE_KINDS: ReadonlySet<string> = new Set(['parity', 'unseen']);"),
    ref(W, 879, '| `C6`, the stored kinds | `hole`, `open`, `walk`, `post_series` | `open`, `walk`, `post_series`;'),
    {'parity': 11, 'all_on': 'rosario-vampire (manual; a loosely mapped series)'}, 'holds', '',
    "Retired in the code and in my C6 list. Its 'how', 'Its healer is written; the dry run comes to me first', matches heal-retired-continue-kinds.ts (written, with --dry-run). The 11 rows are still there, so it has not run. All 11 sit on Rosario + Vampire, a loosely mapped series the coverage healer skips (heal-coverage-continues.ts:13).")

row('outside: continue_kind null', OU, 9, "{ table: 'chapter_anchors', column: 'continue_kind', key: null, kind: 'left_empty', who: 'rule', how: 'No continue point on that position' }",
    ref(LC, 139, 'elsewhere the display derives it'),
    ref(W, 865, '**The point flows forward on every row.**'),
    {'null_kind': 5533, 'no_point_no_source': 5529, 'point_with_source_no_kind': 4}, 'differs', '',
    "Differs on the code side and the ruling side. Under C6 a null kind on an anchored row means the point is the plain END + 1 with nothing to note: the healer clears such a row to null (heal-coverage-continues.ts, the 'CLEARED' branch) and the display works the point out. It does not mean there is no continue point. The W1 card says the same: 'The plain next-chapter case, 5,792 points, stores no word at all' (page5/words.py:226). Live: 5,529 rows with no point and no source. Also 4 rows hold a point and a source with no kind (to-love-ru 32, we-never-learn-bokuben 26, blood-blockade-battlefront 12, ouran-high-school-host-club 26, all on loosely mapped series; census class continue_source_without_kind). No ruling gives the words, so the edit is empty.")

row('outside: continue_source null', OU, 21, "{ table: 'chapter_anchors', column: 'continue_source', key: null, kind: 'left_empty', who: 'rule' }",
    ref(CON, 34, 'export const continueUnprovenanced = (r: ContinueRow): boolean => r.continue_chapter != null && !r.continue_source;'),
    ref(W, 865, '**The point flows forward on every row.**'),
    {'null_source': 5529, 'of_them_with_a_point': 0}, 'holds', '',
    "Every null source sits on a row with no stored point. A point with no source is a census violation (continue_provenance_missing).")

row('certainty.worked_out <- continue_source healer', AV, 73, "{ table: 'chapter_anchors', column: 'continue_source', key: 'healer', who: 'rule' }",
    ref(CON, 11, "healer — heal-coverage-continues' own C2 walk (re-derived freely)"),
    ref(W, 1448, '| W5 | Certainty gains "Worked out": "Computed by a script from our own stored values" |'),
    {'healer': 2987}, 'holds', '',
    'W5 as I ruled it (wave4b.md:1387). The card counted 2,693, and the 2,987 rows live today are the healer\'s run of 2026-12-14 on top of that.')

for near, val in ((80, 'researched'), (88, 'ruled')):
    row(f'certainty.{val} <- continue_source manual', AV, near, "{ table: 'chapter_anchors', column: 'continue_source', key: 'manual', who: 'rule', how: 'Hand-set and frozen: no healer may overwrite it. Not counted yet' }",
        ref(CON, 9, 'manual — an apply / ruling (never overwritten; the healer may stamp a'),
        ref(P5, 151, 'What the word says is "frozen", a right. It stays as "Written by"; the split is not in anything stored'),
        {'manual': 899, 'open': 562, 'walk': 256, 'post_series': 68, 'parity': 11, 'null_kind': 2}, 'differs',
        'Written by: hand, frozen',
        f"Differs on the ruling side. W6 (ruled as recommended, wave4b.md:1387) says manual on a continue point is not a Certainty. It stays as machinery, \"Written by\", with the words 'Written by: hand, frozen' (page5/words.py:214), and nothing stored splits it into Researched and Ruled. The registry lands it on both Researched (any-value.ts:80) and Ruled (any-value.ts:88), and labels.test.ts:149 holds it there. 'Hand-set and frozen: no healer may overwrite it' holds with the code (heal-coverage-continues.ts:49) and with my later answer, 'Nothing changes until then' (wave4b.md:1428). 'Not counted yet' is stale: 899 today, and the W6 card counted 899. The registry has no 'Written by' question yet; per the W6 card it comes in stage 3. So the edit is the ruled words, and its home is still to be built.")

row('series.loosely_mapped (names a continue point)', SE, 113, "means: 'Episodes are tied to chapters, out of the source\\'s order: no series-wide position or continue point'",
    ref(HEAL, 13, 'loose series (borrow-maps) and series without an instrument are skipped (A40 / T25).'),
    ref(P5, 83, "Loosely mapped: \"Episodes are tied to chapters, out of the source\\'s order: no series-wide position or continue point\""),
    {'loose_series': 10, 'anchors_on_them': 47, 'with_a_stored_point': 16}, 'holds', '',
    "W2 as I ruled it. The healer works out no point on a loose series. 16 stored points remain on them, all left from before: 11 parity (Rosario + Vampire), 4 with no kind, 1 post_series manual.")

row('missing: the case past adapted chapters', None, 0, '',
    ref(COV, 411, "facts.value > Math.floor(end) + 1 ? 'walk' : 'default'"),
    ref(P5, 228, 'Further on: Past adapted chapters.'),
    {'walk_further_on': 215, 'post_series_further_on': 9}, 'missing', '',
    "The code has the case: a point that steps over chapters earlier episodes finished (steppedOver, coverage.ts:273). The registry's continue_point record lacks it. The W1 card's pick names it 'Past adapted chapters'. My tenth note makes 'Previously adapted' the word for chapters an earlier episode adapted (wave4b.md:933), but in the note. Which of the two names the case is not ruled, so the edit is empty.")

row('missing: Manga fully adapted', None, 0, '',
    ref(W, 1129, '**Not built:** the last episode\'s line'),
    ref(W, 1057, '**"Manga fully adapted" only where no chapter was left out**'),
    None, 'missing', 'Manga fully adapted',
    "Ruled as a case of its own (wave4b.md:500) and only where no chapter was left out. No label record holds it, and the code does not build it (the last episode's line is the screen's, not built). rows_today is null: no stored value marks it.")

row('missing: Out of order (a tag on the series)', None, 0, '',
    ref(W, 1129, '**Not built:** the last episode\'s line'),
    ref(W, 869, '**"Out of order" is a tag on the series**, never a note on a row'),
    None, 'missing', 'Out of order',
    "Ruled by my eighth and ninth notes (wave4b.md:795, 'no point on its rows'). It is worked out from the rows each time. The registry has 'Out of order' only as an episode part (episode-parts.ts:92), not as a series tag that withholds the point. A search of scripts/ingest/lib and src/lib for out_of_order or outOfOrder found no code. The code_says quote is the build record's 'Not built' line, the nearest written statement, and it names the last episode's line, not this tag: the tag is simply absent from the code.")

row('missing: continue_source source', None, 0, '',
    ref(CON, 12, "source — afg-continua's parsed continue-from (re-derived by the source)"),
    {'file': None, 'line': None, 'quote': ''},
    {'source': 0}, 'missing', '',
    "The code types it (continues.ts:17) and reads it as curated (heal-coverage-continues.ts:49, restampedKind). No label record or outside record names it. No live row holds it today. No ruling covers it, so the edit is empty. A row written with it would fail label_outside_list.")

out = '/private/tmp/claude-501/s/500411379476/scratchpad/s2b/A/rows.jsonl'
with open(out, 'w') as fh:
    for r in rows: fh.write(json.dumps(r, ensure_ascii=False) + '\n')
print(len(rows), 'rows written')
