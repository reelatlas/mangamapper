"""RM58 q12 `edges`: write rows.jsonl. Code and doc lines are found by searching the file for the quote's start (never typed by hand).
Run: python3 -I rows.py"""
import json, re

BASE = '/private/tmp/claude-501/s/222588466362/scratchpad/classify'
PAD, REPO, IN = BASE + '/edges', BASE + '/frozen', BASE + '/input'
RM = REPO + '/docs/restructure/2026-12-12-rm58'
S = PAD + '/scripts'
OUT = PAD + '/edges_out.txt'; REP = PAD + '/replay_out.txt'
rows = []


def line_of(path, quote):
    first = quote.split('...')[0].strip()[:50]
    for i, l in enumerate(open(path, encoding='utf-8').read().split('\n'), 1):
        if first in l: return i
    raise SystemExit(f'not found in {path}: {first!r}')


def code(claim, path, quote, kind='code', level='measured', check=None):
    rows.append(dict(claim=claim, kind=kind, source=path, line=line_of(path, quote), quote=quote, saved=None, level=level,
                     check=check or f'open {path} at the line'))


def data(claim, saved, quote, script, level='measured', check=None):
    txt = open(saved, encoding='utf-8').read()
    for p in quote.split('...'):
        assert p.strip() in txt, (saved, p[:60])
    rows.append(dict(claim=claim, kind='data', source=script, line=None, quote=quote, saved=saved, level=level,
                     check=check or f'rerun python3 -I {script} and read {saved}'))


def first_line(saved, start):
    for l in open(saved, encoding='utf-8'):
        if l.startswith(start): return l.rstrip('\n')
    raise SystemExit(start)


C = IN + '/census.txt'
# e-1 .. e-12: the sources of the edges (ROWMAP in edges.py)
data('Recomputed, type_default_unclassified holds 1,845 episodes on 84 series; the census prints 60 of the 84 series, and the 60 it prints match series by series.', OUT,
     'type_default_unclassified: 1845 episodes on 84 series recomputed; census lists 60 series, 1402 episodes; series that differ: 24', S + '/edges.py')
data('afl_anime_canon_unruled recomputed gives the census rows exactly: assassination-classroom 0, bleach-thousand-year-blood-war 45, 47, 49, my-dress-up-darling 13, 24.', OUT,
     'afl_anime_canon_unruled: recomputed {"assassination-classroom": [0], "bleach-thousand-year-blood-war": [45, 47, 49], "my-dress-up-darling": [13, 24]}', S + '/edges.py')
code('The census lists two STRONG source disagreements, both on my-dress-up-darling (13, 24).', C, 'my-dress-up-darling: 2 STRONG — 13: afl filler / afg canon (ch 44,45,46…), 24: afl filler / afg canon (ch 82,83,84…)', kind='doc')
data('The weak disagreements recomputed (AFL mixed against AFG canon with chapters, unpinned, AFL-minted) are 192 episodes on 28 series, equal series by series to the census line.', OUT,
     'weak against the census line: census 192 episodes on 28 series; series that differ (strong series aside): 0 {}', S + '/edges.py')
code('The census lists eight mixed rows held up only by fragments, with the T28 sole-adaptation test still to apply.', C, 'naruto: 6 mixed row(s) with only fragment ties and no anchor — 55 [partial], 99 [partial], 54 [partial], 38 [partial], 52 [partial], 53 [partial]', kind='doc')
code('The census lists four rows whose cited share is unverified.', C, 'unverified_share: 4   [queue]', kind='doc')
data('Eighteen stored episodes have a null format, the rows format_missing names.', OUT, 'format_missing: 18 rows with a null format', S + '/edges.py')
code('fam-T asks whether a recap plus new canon is canon (T28) or mixed (T8), on fist-of-the-north-star 130 and detective-conan 128/1000/1001.', RM + '/q12/fam-T/questions.jsonl',
     '"rule": "T8", "question": "A recap segment plus new canon: canon with a divergence note (T28, stored) or mixed (T8)?"', kind='doc')
code('fam-T found T7 against T28 on claymore 26, stored filler with a graft.', RM + '/q12/fam-T/findings.md', 'claymore 26 is stored filler with a graft: a real manga scene, typed filler', kind='doc')
code('fam-T asks whether neon-genesis-evangelion 25-26 should carry the T13 annotation.', RM + '/q12/fam-T/questions.jsonl', '"rule": "T13", "question": "Should neon-genesis-evangelion 25-26 carry an annotation', kind='doc')
data("Rebuilt with fit.py's key on today's tables, every episode falls in a combination of combos.jsonl, and the not-one episodes are the same 282 / 317 / 5.", OUT,
     'combinations: episodes whose key is in combos.jsonl and not `one`: {"two": 282, "none": 317, "fault": 5} (combos.jsonl says two 282, none 317, fault 5); episodes whose key is not in combos.jsonl: 0 {}', S + '/edges.py')
data('Replaying the typing chain (pin, AFL with anime-canon by source kind, side_source standing, AFG, canon default) gives the stored type on all but 31 rows, and on every row in the AFL lane.', REP,
     'replay: afl lane, stored type equal: 16243 ... replay: 31 rows where the stored type is not what the chain gives, on 6 series', S + '/replay.py',
     check='rerun replay.py; three of the 31 (shugo-chara 82, 84, 85) sit in its resort span, which the replay cannot translate and edges.py leaves out')
# e-13 .. e-20: results and the rules they rest on
data('The no-twice check passes: every episode in edges.jsonl appears once.', OUT, 'check: 2442 episode entries in edges.jsonl, 2442 distinct, 0 twice -> ok: no episode twice', S + '/edges.py')
data('By kind, the edges are mostly defaults: 1,904 default_only episodes on 93 series.', OUT, 'kind default_only: 1904 episodes on 93 series', S + '/edges.py')
data('The AFG lane of the replay differs on 23 rows, all AFG filler against a stored canon default.', REP, 'replay differs: lane afg | afl None | afg filler | stored canon | replay filler: 23', S + '/replay.py')
data('Five rows are stored mixed with no list, no pin and no classifier behind them (shounan-junai-gumi 1-5).', REP, 'replay differs: lane default | afl None | afg None | stored mixed | replay canon: 5', S + '/replay.py')
code('T4 sets the order: a ruling, then AFL wherever it classifies, then AFG only where AFL has no page or lacks the number.', REPO + '/scripts/ingest/lib/ledger/t.ts',
     "An episode's type comes from, in precedence: a research-ruled EPISODE_TYPE_OVERRIDES entry; else AFL's classification wherever an AFL page classifies that episode; else AFG's row-class taxonomy")
code('T29 keeps format out of typing.', REPO + '/scripts/ingest/lib/ledger/t.ts', 'stored now, surfaced at the UI pass, and NEVER inferred into a type (T23)')
code('The writer maps AFL anime-canon by the series source kind before the pins.', REPO + '/scripts/ingest/lib/resolve.ts', "const standing = aflAnimeCanonStanding(opts?.sourceType);")
code('Among annotations, only side_source, adopted and the weight-bearing kinds change a written type.', REPO + '/scripts/ingest/lib/side-source.ts',
     "export const sideSourceStandingProblem = (type: string | null | undefined, t: RowTies): string | null => { ... if (!kinds.has('side_source')) return null; ... if (kinds.has('adopted')) return null;")
# e-21 .. e-28: the signal tables (signals.jsonl rows)
for name in ["Anime Filler List's label", "Anime Filler Guide's label", 'the two lists together', "the episode's format", 'each annotation kind', 'a word in the title', "the series' source type and relation", 'minted_by (who made the row)']:
    l = first_line(OUT, f'signal {name} vs stored_type: ')
    data(f'The table of {name} against the stored type, counted over the 20,365 stored episodes.', OUT, l[:160], S + '/edges.py')
# e-29 .. : the rules behind the kinds
code('T28 sets the sole-adaptation exception that the eight fragment-only mixed rows wait on.', REPO + '/scripts/ingest/lib/ledger/t.ts', 'THE SOLE-ADAPTATION EXCEPTION (Sean 2026-08-28, wave 6): a fragment flips an otherwise-filler episode to MIXED when BOTH hold')
code('T31 lets a no-instrument row take canon by the default, so a default canon is not a classification.', REPO + '/scripts/ingest/lib/ledger/t.ts', "its rows type as the story's own (canon by a classifier or the default; filler only where a classifier says so)")
code('T6 holds a retype to the overrides map, so a stored type no list and no pin gives breaks it.', REPO + '/scripts/ingest/lib/ledger/t.ts', 'A research-ruled per-episode type correction lives ONLY in EPISODE_TYPE_OVERRIDES', level='reasoned',
     check='read shounan-junai-gumi 1-5 in INPUT/episodes.jsonl and INPUT/entries.jsonl: stored mixed, minted manual, no entry')
code('The census lists only one filler row with an anchor; the combos and my count find a second, blood-blockade-battlefront 12 (manual tier).', C, 'anchor_on_noncanon_row: 1   [violation — must be 0]', kind='doc', level='reasoned',
     check='read edges_out.txt, the line "filler rows with an anchor", against census.txt:87-88')
data('My count of filler rows that carry an anchor finds two.', OUT, "filler rows with an anchor: [\"blood-blockade-battlefront 12 ['manual']\", \"my-dress-up-darling 13 ['afg']\"]", S + '/edges.py')
data('102 of the edge episodes are rows a ruling of mine pins; none of them is default_only.', OUT, 'edges on episodes a ruling pins: 102', S + '/edges.py')
data('The AFL join is sound: titles agree after folding on 16,887 of 16,903 joined rows.', OUT, 'titles equal after folding on 16887 of 16903', S + '/edges.py')

with open(PAD + '/rows.jsonl', 'w', encoding='utf-8') as f:
    for i, r in enumerate(rows, 1):
        r = dict(id=f'e-{i}', q=12, **r, date='2026-12-13')
        f.write(json.dumps(r, ensure_ascii=False) + '\n')
print(len(rows), 'rows')
