# RM58: one classification structure, designed before it is built

Written 2026-12-12 on sean-m1 by the session (Fable 5.2). My words on question 12's call 1: "I think that's a
good shape, and if you can think of any others that we want to include ... so we give us the most flexibility
in terms of how we classify episodes and sources and rules ... let's make it like, you know, kind of foolproof
if we can, and ... if we also identify ways to improve it in the future, we want to make sure we can incorporate
that in an automated way." And on how: "talk with your agent team to figure things out".

Nothing is built here. The outcome is a page for my eye: the structure on real episodes and works, beside what
is stored today, with calls 3, 4, 5, 7 and 12 of `ANSWERS12.md` shown on their own stored examples.

## The sketch being tested (from the T family's worker, `q12/fam-T/crossing.jsonl`)

Six facts an episode, each with a short closed list of words; canon, mixed and filler worked out from them:

1. what it adapts: the series' source, a work on its reading chain, another work, nothing
2. how much of the episode that is: whole, substantial, a sliver, none; and how much is recap
3. how faithfully: faithful, altered, departs
4. whose standing: the author made or adopted it, the studio, the community, none
5. dropped from canon later: yes or no
6. format: tv, ova, special, movie, recap

## How "foolproof" is meant here

- **Proven against every stored row, by script.** Every combination of words stored on an episode today maps
  to exactly one set of facts, or it is listed: fits two (the facts are not independent yet), fits none (a
  word is missing), or is a stored fault the structure exposes.
- **Read against the field.** What the catalogs others lean on carry that the sketch lacks.
- **Able to grow without a hand edit.** A fact and its words are one typed record, as a ledger rule is; the
  database's checks, the docs and the census class for "a value outside its list" are generated from it; a new
  word enters by a ruling of mine on a listed proposal.

## Lineup

Three read-only workers at once on Opus 5.5, high; the session writes the structure from what they bring, and
the page. The shared blocks are `q12.md` ▸ "The shared blocks" as written (with `briefs.md`'s), `q: 12`, and one
change: `REPO` is a frozen copy for reading code, `/private/tmp/claude-501/s/012847902297/scratchpad/model/frozen`;
`TOOLS` stays the live path.

| worker | question | live data | web | calls |
|---|---|---|---|---|
| fit | does the sketch carry every episode as stored | yes | | 60 |
| works | what a film, an OVA, a special or a recap needs as facts, and the series-level words | yes | | 60 |
| field | what other catalogs carry for an episode and a related work, and how a list of words is let grow | | yes | 55 |

Estimate: 15 minutes; 0.5 million agent tokens; the session's window from 60% to about 64%.

## fit

1. **Goal.** Find every distinct combination of classifying words stored on an episode today, count it, and
   say what set of the six facts it maps to; list every combination that maps to two sets, to none, or that
   the structure shows to be a stored fault.
2. **Ruled out.** No redesign: where the sketch fails, say how, with the combination; do not propose the fix
   beyond naming the missing word or the two facts that are tangled. No script of the repo's run.
3. **Read.** `REPO/docs/restructure/2026-12-12-rm58/q12/words/findings.md`, `sets.jsonl` and `crossings.jsonl`
   (the sets of words and where they meet: begin from it); `q12/fam-T/crossing.jsonl` (the sketch, its last
   line); the T family's records `T26` to `T31` in `REPO/scripts/ingest/lib/ledger/t.ts`; the annotation kinds
   in `REPO/scripts/ingest/lib/annotations.ts`. Live data, each pulled whole with `--all`: `episodes`
   (`series_id, number, type, format, minted_by`), `episode_annotations` (`series_id, episode, kind, basis,
   origin, chapters`), `chapter_anchors` (`series_id, episode, source, chapter, start_chapter,
   chapters_adapted, continue_kind`), `episode_correspondence`, and `series` (`id, source_type,
   source_relation, mapping_mode, manga_status, visibility`).
4. **Output**, in `PAD`: `rows.jsonl`; `combos.jsonl`, one line a distinct combination: `type`, `kinds` (the
   sorted annotation kinds on the episode, with `basis` where a kind carries one), `anchor` (none, or its
   stored source), `format`, `series_source_type`, `series_mapping_mode`, `count`, `examples` (two: a series
   and an episode), `facts` (the six values, each a word of the sketch, or null where the stored words do not
   say), `fit` (one of `one`: exactly one set; `two`: the words fit two sets, `why` names the tangled facts;
   `none`: a stored word has no value in the sketch, `why` names it; `fault`: the combination breaks a rule of
   ours, `why` names the rule), `why`, `rows`. A combination is counted by your script; `facts` is filled by a
   mapping table in your script (stored word to fact value), printed whole as `mapping.jsonl`, so the mapping
   is one place I can read and change. Then `left_out.jsonl`: every stored thing about an episode that none of
   the six facts has a place for (a weight on an annotation, a basis, an arc, a correspondence, the prose in
   `chapters_adapted`, a page range, an unverified share), one line each with its count and an example. Before
   you reply, your script proves that the counts of `combos.jsonl` add up to the count of `episodes`.
5. **Budget.** 60 tool calls.

## works

1. **Goal.** Set down, for every film, OVA, special and recap we store in any form, the facts it carries
   today and the ones it would need for three questions to be answered from the data alone: where it stands
   in the order of the series, what its standing in canon is, and whether it is shown in the episode list, beside
   it as a related work, or not at all. Then the same reading of the words that sort a whole series.
2. **Ruled out.** No proposal of where a work should live (a component or the ledger): that is my ruling. No
   script of the repo's run.
3. **Read.** `REPO/docs/restructure/2026-12-12-rm58/q12/fam-I/findings.md` and `q12/fam-N/crossing.jsonl`
   first (what is already found: 34 components with no episode span in 20 series; 854 ledger rows, none
   labeled; three sets share the words ova, special, movie, recap). The records `I19`, `I27`, `I40` to `I47`
   in `REPO/scripts/ingest/lib/ledger/i.ts` and `N4`, `N8`, `N31`, `N32` in `n.ts`, `T29` in `t.ts`. How the app
   draws a related work and a series' kind: `REPO/src/data/catalog/supabaseSource.ts`, `assemble.ts`, and the
   components that read them (search `REPO/src/` for `watchOrder` and `display_label`). Live data, each whole:
   `series_components`, `watch_order_entries`, `episodes` where `format` is not `tv` or is null,
   `series_relations`, `franchises`, `related_work_external_ids` (count only), and `series` (`id, source_type,
   source_relation, mapping_mode, manga_status, visibility, permanence, total_episodes`).
4. **Output**, in `PAD`: `rows.jsonl`; `works.jsonl`, one line a distinct shape a work is stored in: `stored_as`
   (a component with a span, a component with none, a ledger row, an episode row by its format), `kind`,
   `standing` (as stored, or null), `has_position` (does it hold a place in the order: true, false, and what
   column says so), `counted` (does it count toward the series' episodes), `shown` (what the app draws for it
   today: in the list, beside it, nothing; with the file), `count`, `examples` (two), `rows`; `questions.jsonl`
   as in `q12.md` (a question for me, a stored example, the ways), only where the three questions above cannot
   be answered from what is stored; and `series_words.jsonl`, one line a combination of the series-level words
   (`source_type`, `source_relation`, `mapping_mode`, `manga_status`, `visibility`), with its count, two
   examples, and `says_twice` (which two words state one fact, or null).
5. **Budget.** 60 tool calls.

## field

1. **Goal.** Read how the catalogs others lean on sort an episode and a related work into kinds, and how a
   closed list of words is let grow there without breaking who reads it; set each beside the sketch above:
   what they carry that it lacks, and what it carries that none of them does.
2. **Ruled out.** No recommendation of a structure: the session writes it. No judgment of whose data is
   right. `wiki.anidb.net` refused a script on 2026-12-12 and is not requested.
3. **Read**, by the `research-practice` method (a claim is a row with its exact words and its page; a layer
   says what kind of evidence it is: the maker's own documentation, the maker's own data as served, a third
   party's account): the makers' own pages on episode types, special and recap handling and relation types
   for AniList (its API reference: `MediaFormat`, `MediaRelation`, `MediaSource`), MyAnimeList (its API
   reference and its relation words), TheTVDB (episode and season types, its guidelines), TMDB (episode types
   and episode groups), Anime News Network's encyclopedia if a page says how it sorts episodes, Kitsu's API
   reference; and for how a vocabulary grows: Wikidata (how a property or an allowed value is proposed,
   constrained and deprecated), schema.org (how an enumeration is extended and a term retired), MusicBrainz
   (how a relationship type or an attribute is added). At most 12 pages a host, through `TOOLS/fetch.mjs` only.
4. **Output**, in `PAD`: `rows.jsonl`; `kinds.jsonl`, one line a catalog and a thing sorted (an episode, a
   related work, a relation, a source): `catalog`, `sorts`, `words` (its list, each with the maker's own
   meaning where the page gives one), `rows`; `gaps.jsonl`, one line a fact some catalog carries that the
   sketch has no place for, or the reverse: `fact`, `who_has_it`, `in_sketch` (true, false), `rows`; and
   `growth.jsonl`, one line a mechanism: `catalog`, `how_a_word_is_added`, `how_one_is_retired`,
   `what_readers_are_promised` (a version, a deprecation period, nothing), `rows`.
5. **Budget.** 55 tool calls.

## As it ran

Written by the session when the three have reported.
