import json, sys
P = sys.argv[1]
R = "/Users/sean/Projects/mangamapper/"
I = R + "scripts/ingest/lib/ledger/i.ts"
D = "2026-12-12"
rows = []
def add(claim, kind, source, line, quote, level, check, saved=None):
    rows.append({"id": f"fI-{len(rows)+1}", "q": 12, "claim": claim, "kind": kind, "source": source, "line": line,
                 "quote": quote, "saved": saved, "date": D, "level": level, "check": check})
def data(claim, script, out, quote, check):
    add(claim, "data", f"{P}/scripts/{script}", None, quote, "measured", check, saved=f"{P}/data/{out}")
# 1-3 I17 direction
add("I17 says every series_relations row points newer/derived to base, and that a ruled pair replaces the pair's auto rows.", "code", I, 355, "series_relations links canonical series newer/derived → base. ... a RULED pair replaces the auto rows for that pair.", "asserted", "Read i.ts line 355.")
add("relations.ts writes an auto row in the direction of each staged AniList edge (from the entry whose edge it is), and a ruled pair deletes only the auto rows keyed from→to, not the reverse ones.", "code", R+"scripts/ingest/relations.ts", 44, "const kind = e.relationType.toLowerCase();...rows.set(`${from}→${to}→${kind}`...if (key.startsWith(`${from}→${to}→`)) rows.delete(key);", "measured", "Read relations.ts lines 38-60.")
data("86 series pairs are stored in both directions (every one of the 28 prequel rows mirrors a sequel row), and the clannad pair carries both alternative and sequel, so neither half of I17's direction sentence holds for auto rows.", "checks2.py", "checks2.txt", "I17 pairs stored in both directions: 86", "Rerun checks2.py over relations.jsonl.")
data("The clannad / after-story pair carries two kinds each way (alternative with sequel, alternative with prequel).", "checks2.py", "checks2.txt", "I17 pairs carrying more than one kind: 2 [(('clannad', 'clannad-after-story'), ['alternative', 'sequel'])", "Rerun checks2.py.")
# 5-8 I19 vs N4 / I27
add("I19, amended 2026-09-05, says only extras that count keep a component and every other related work lives in the related-works ledger, never as structure.", "code", I, 394, "Since 2026-09-05 only extras that COUNT keep a component (N4): every other related work", "asserted", "Read i.ts line 394.")
add("N4 says un-numbered in-flow content holds a season_order position with a NULL episode range, that is, a component.", "code", R+"scripts/ingest/lib/ledger/n.ts", 89, "Un-numbered in-flow content holds a season_order position with a NULL episode range", "asserted", "Read n.ts line 89.")
add("I27 says order-only extras on a ruled chain hold null spans, which again keeps an uncounted extra as a component.", "code", I, 559, "order-only extras hold null spans", "asserted", "Read i.ts line 559.")
data("34 movie, OVA and special components with a null span (uncounted, kept as structure) stand in 20 series, among them the three Kizumonogatari films in monogatari-series: I19's amended text and N4 / I27 cannot both hold for them.", "nullspan.py", "nullspan.txt", "I19/N4 null-span non-season components: 34 in 20 series", "Rerun nullspan.py over components.jsonl; read monogatari-series' components.")
# 9-11 I46 registry key
add("I46 says a related work's external ids map into the identity (series_id, anilist_id).", "code", I, 1019, "maps INTO our identity — (series_id, anilist_id) — once, in related_work_external_ids", "asserted", "Read i.ts line 1019.")
add("The registry's identity type is the AniList id alone; related_work_external_ids has no series_id column.", "code", R+"scripts/ingest/lib/related-work-ids.ts", 12, "export type RelatedWorkIdentity = { anilist_id: number };", "measured", "Read related-work-ids.ts line 12 and the schema of related_work_external_ids.")
data("32 AniList ids sit in more than one series' ledger (Dragon Ball films under dragon-ball-super, dragon-ball-z and dragon-ball-z-kai), each registered once by AniList id, so the stored identity is the work, not the (series, work) pair.", "checks2.py", "checks2.txt", "I46 anilist ids in more than one series' ledger: 32", "Rerun checks2.py; compare with checks3.txt's registry counts.")
# 12-15 I45 / N31 surfacing
add("I45's third layer says the series page shows only labeled rows.", "code", I, 969, "(3) the SERIES PAGE shows only labeled rows (N31, display_label; the app reads nothing else)", "asserted", "Read i.ts line 969.")
add("N31 says surfacing is parked: every ledger entry stays with display_label null.", "code", R+"scripts/ingest/lib/ledger/n.ts", 620, "Surfacing is PARKED — every entry stays data-ready with display_label null.", "asserted", "Read n.ts line 620.")
add("The app reads only ledger rows whose display_label is set.", "code", R+"src/data/catalog/supabaseSource.ts", 98, ".not('display_label', 'is', null)", "measured", "Read supabaseSource.ts line 98.")
data("None of the 854 ledger rows carries a display_label, so no related work reaches a series page; made-in-abyss's canon film Dawn of the Deep Soul sits at 13.52 with display_label None.", "checks2.py", "checks2.txt", "I45 labeled rows (display_label set): 0", "Rerun checks2.py; read checks5.txt's made-in-abyss line.")
data("made-in-abyss's ledger: two recaps (filler), Dawn of the Deep Soul (movie, canon) and Mezameru Shinpi (movie, standing None), none labeled.", "checks5.py", "checks5.txt", "(13.52, 'Made in Abyss: Dawn of the Deep Soul', 'movie', 'canon', 'halo', None)", "Rerun checks5.py.")
# 17-19 I13(d) film mints
add("I13 (d) says a series mint such as GitS 1995 or JJK 0 keeps the parent's ledger row.", "code", I, 246, "(d) a SERIES mint (a (d) pick, GitS 1995, JJK 0) KEEPS the parent's ledger row", "asserted", "Read i.ts line 246.")
data("jujutsu-kaisen-0 keeps its row on jujutsu-kaisen (24.5), but ghost-in-the-shell-1995 (AniList 43) and sword-art-online-progressive (124140) are named by no ledger row of any series.", "checks3.py", "checks4.txt", "ghost-in-the-shell-1995 43 ghost-in-the-shell ledger rows naming it: []", "Search woe.jsonl for anilist_id 43 and 124140.")
data("Every one of the 23 ledger rows naming a work another series owns names a one-row, extras-shaped owner, so the skip-split (I13, I42 (i)) holds in the data.", "checks3.py", "checks3.txt", "I13 skip-split: of those, owner multi-component or not extras-shaped: 0", "Rerun checks3.py.")
# 20 I13 stale why
add("I13's why still says the 2026-08-22 exclusion stands, which its own statement says the films ruling superseded.", "code", I, 247, "the exclusion itself stands.", "asserted", "Read i.ts lines 246-247.")
# 21-23 I12 history
add("I12 is enforced only by two scripts under scripts/ingest/history/.", "code", I, 231, "{ path: 'scripts/ingest/history/cleanup.ts', symbol: 'main' },", "measured", "Read i.ts lines 230-233.")
add("The history folder is a cited record whose scripts are never run.", "doc", R+"scripts/ingest/history/README.md", 1, "# scripts/ingest/history — the cited record, never run", "asserted", "Read the README's first lines.")
add("I44 sends a second AFL page for a registered series to a ruling as I12's duplicate question, so no live code applies I12's 'more classified episodes wins'.", "code", I, 944, "A second AFL page for a series another page already registered is I12's duplicate question (match_ambiguous), never a second series.", "reasoned", "Read i.ts line 944 beside line 225.")
# 24 I14 retired path
add("I14's enforcement still names a retired history file.", "code", I, 280, "{ path: 'scripts/ingest/history/audit-titles-RETIRED-2026-09-05.ts' },", "measured", "Read i.ts line 280.")
# 25-29 I25 inline
add("I25's own why says four call sites carry its predicate by hand and names it for a lib predicate.", "code", I, 520, "Four call sites carry this predicate by hand today (stitch, afg-extend, afg-expansion, reconcile-structure)", "asserted", "Read i.ts line 520.")
add("stitch.ts carries the ±2 finalize predicate inline.", "code", R+"scripts/ingest/stitch.ts", 140, "const gateFails = ruled ? chainAired < aflMax - 2 : Math.abs(chainAired - aflMax) > 2 && !lagOk;", "measured", "Read stitch.ts line 140.")
add("afg-extend.ts carries the same predicate inline.", "code", R+"scripts/ingest/afg-extend.ts", 117, "(Math.abs(chainAired - afgMax) > 2 && !lagOk)", "measured", "Read afg-extend.ts line 117.")
add("afg-expansion.ts carries the same predicate inline.", "code", R+"scripts/ingest/afg-expansion.ts", 143, "if (Math.abs(chainAired - afgMax) > 2 && !lagOk) {", "measured", "Read afg-expansion.ts line 143.")
add("P2 says every rule is implemented once in scripts/ingest/lib/; the I25 gate is not.", "code", R+"scripts/ingest/lib/ledger/p.ts", 46, "Every rule is implemented once in scripts/ingest/lib/ and consumed identically by scripts and edge functions.", "asserted", "Read p.ts line 46.")
# 30-32 I33
add("I33 says a series whose chain cannot confirm flags as accepted-extras.", "code", I, 683, "if not, the series flags as accepted-extras", "asserted", "Read i.ts line 683.")
add("reconcile-structure.ts: when the chain shows no progress, an overshoot of 2 or less floors totals and dismisses every open count_mismatch flag of the series, and a larger one reaches 'continue' with no flag and no rebuild.", "code", R+"scripts/ingest/reconcile-structure.ts", 63, "if (!ambiguity && chain.length && chainAired <= covered) {...if (eps - covered <= 2) {...eq('kind', 'count_mismatch')...continue;", "measured", "Read reconcile-structure.ts lines 60-78.")
data("The I36 scope-curation flags on the-prince-of-tennis pair are filed with kind count_mismatch, the kind reconcile-structure dismisses wholesale; the I38 data-hole flags are the same kind (dragon-ball-gt 970 dismissed, 1015 open).", "checks.py", "flags_pot.jsonl", "shares a manga with a sequel-linked series but has no series_scopes row — needs scope curation", "Read flags_pot.jsonl and flags_i38.jsonl; what dismissed 970 is not settled.")
# 33 I38 flags
data("I38 holds: both manga-sourced series with no manga link carry an open data-hole flag.", "checks5.py", "flags_i38.jsonl", "has a manga source_type but no manga link — pickManga found no ADAPTATION edge", "Read flags_i38.jsonl (ids 1015, 1028 open).")
# 34-35 I2/I5
add("registerIds updates in place when a series' id for a source changes, which is I2's clause.", "code", R+"scripts/ingest/lib/resolve.ts", 302, "if (!existing) {...// (series_id, source) unique hit: this series' id for the source changed", "measured", "Read resolve.ts lines 297-309.")
add("I5's 'never overwritten' for afg is held at the one caller that could overwrite, audit-afg-structure's --register, not in registerIds.", "code", R+"scripts/ingest/audit-afg-structure.ts", 195, "already registered to afg:${existing}, not overwriting with ${best.page.slug}", "measured", "Read audit-afg-structure.ts lines 190-200; afg-expansion.ts:196 registers afg only for a new series.")
data("The registry holds no id for two series and no (series, source) pair twice; every head AniList id and AFL slug is registered.", "checks.py", "checks.txt", "I2 (source, external_id) held by more than one series: 0", "Rerun checks.py.")
# 37 I21
data("No AniList id is claimed by two series (heads and components), so I21 / I16 hold in the data.", "checks.py", "checks.txt", "I21 anilist ids claimed by more than one series: 0", "Rerun checks.py.")
# 38 I35
data("No component span runs backward; 45 components hold a null start.", "checks.py", "checks.txt", "I35 components with episode_start > episode_end: 0", "Rerun checks.py.")
# 39 I43
data("Every series in a relation has a franchise, and no relation crosses two franchises.", "checks.py", "checks.txt", "I43 series in a relation with null franchise_id: 0", "Rerun checks.py.")
# 40-41 I7
data("374 of 375 stored titles equal AniList's English or romaji title for the head; monogatari-series is 'Monogatari Series' where AniList's head is 'Bakemonogatari'.", "titles.py", "titles.txt", "I7 neither: ('monogatari-series', 'Monogatari Series', 'Bakemonogatari', 'Bakemonogatari')", "Rerun titles.py over al_titles.jsonl.")
add("I7's audit class is the AFG report's naming section, which compares AFG's title to our names, not our title to AniList's.", "code", R+"scripts/ingest/audit-afg-structure.ts", 295, "section('NAMING DIFFERS — AFG title not among our names', namingDiffers);", "measured", "Read audit-afg-structure.ts line 295.")
# 42-43 I44 vs I3
add("I44 calls its two-signal gate I3's rule.", "code", I, 944, "THE GATE needs TWO signals (I3's rule for AFG registration)", "asserted", "Read i.ts line 944.")
add("I3 asks for span agreement only at its last tier, the subtitle-stripped prefix; its earlier tiers register on one signal.", "code", I, 57, "which registers ONLY when the episode span independently agrees", "reasoned", "Read i.ts line 57.")
# 44 adoption gate
add("adoptionVerdict holds I44's span gate: no rows adopts, ±2 of our max or of a component end adopts, else held.", "code", R+"scripts/ingest/lib/adoption.ts", 28, "if (ourMax === 0) return { ok: true", "measured", "Read adoption.ts lines 27-33.")
# 45-46 overlaps
add("I15 and I42 both carry the OPEN_ENDED declaration clause.", "code", I, 298, "An I15 ruling may be DECLARED OPEN-ENDED", "reasoned", "Read i.ts line 298 beside line 883.")
add("I1 and I30 both state the id clash fallback (-year, then -anilistId).", "code", I, 623, "Id clashes fall back to id-year, then id-anilistId.", "reasoned", "Read i.ts line 623 beside line 16.")
# 47 I11
add("backfill skips every non-active disposition, and refresh-afl reads only active slugs.", "code", R+"scripts/ingest/backfill.ts", 30, "const dispositions = await selectAll<{ afl_slug: string; disposition: string }>('source_map', 'afl_slug, disposition');", "measured", "Read backfill.ts lines 30-32 and supabase/functions/_src/refresh-afl.ts line 30.")
# 48 I41 alias
add("I41's alias list holds its own id, 'I41'.", "code", I, 852, "'the reading chain map', 'I41', 'the label gate'", "measured", "Read i.ts line 852.")
# 49 I13 vs I42 skip split
add("I42 (i) restates I13's skip-split.", "code", I, 883, "(i) an entry owned by ANOTHER series is a candidate here only as an EXTRA and only when that series is one-row", "reasoned", "Read i.ts line 883 beside line 246.")
# 50 I32/I34
add("I34 restates I32's range for a plain resolve.", "code", I, 701, "A plain resolve refreshes only AFL...episode rows (within I32", "reasoned", "Read i.ts line 701 beside line 662.")
# 51 I45/I47
add("I45 carries I47's owner-instrument edge clause.", "code", I, 969, "an ADAPTATION edge to one of those ids counts whatever the `source` tag says (I47, 2026-09-05)", "reasoned", "Read i.ts line 969 beside line 1051.")
# 52 I36 held
add("I36's auto-flag is filed by the resolver for sequel-linked series sharing a manga with no scope row; its census class is in audit-manga-coverage.ts, not audit-ui-truth.ts.", "code", I, 742, "Sequel-linked series sharing one manga_anilist_id without scope rows are auto-flagged.", "asserted", "Read i.ts line 742; flags 1095 / 1096 in flags_pot.jsonl.")
# 53 I22
add("MAX_CHAIN is 15, as I22 says.", "code", R+"scripts/ingest/lib/chain.ts", 32, "export const MAX_CHAIN = 15;", "measured", "Read chain.ts line 32.")
# 54 I48
add("The short-form bound is five minutes, as I48 says.", "code", R+"scripts/ingest/lib/discovery.ts", 168, "export const SHORT_FORM_MAX_MINUTES = 5;", "measured", "Read discovery.ts line 168.")
# 55 I12 statement
add("I12 states an automatic choice between duplicate AFL pages.", "code", I, 225, "the page with more classified episodes wins and the loser takes disposition \"duplicate\"", "asserted", "Read i.ts line 225.")
# 56 I45 GitS attributed once
add("I45 says an alternative adaptation is attributed once to the franchise base, which with I13 (d) means ghost-in-the-shell-1995 should be a ledger row of the GitS base.", "code", I, 969, "attributed ONCE to the franchise base (I43)", "reasoned", "Read i.ts line 969; woe.jsonl has no row with anilist_id 43.")
with open(f"{P}/rows.jsonl", "w") as f:
    for r in rows: f.write(json.dumps(r, ensure_ascii=False) + "\n")
print(len(rows))
