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

Three workers at once, 2026-12-13 07:20 to 07:29 UTC, none refused; 0.38 million agent tokens where 0.5 was
set; 23 to 47 calls where 55 to 60 were set. Every rows file passes the row check (285 rows). Their files are
in `model/fit/`, `model/works/` and `model/field/` beside this file. No checker has read them yet: the fit's
counts are a script's and add up to the table; the works' twins rest on a title match; the field's rows are
proven against saved pages.

## What the three found

**fit: the six-fact sketch against every stored episode** (`model/fit/combos.jsonl`, 317 combinations)
- 19,761 of 20,365 episodes map to exactly one set of facts
- 282 fit two sets, 317 meet a word the sketch lacks, 5 are stored faults (the two filler rows with an anchor;
  one-piece 214, 216 and 319)
- What the holes say, in order of weight:
  1. No fact has a word for "not known yet": 258 rows that are canon only by default (the 34 staged series),
     18 with no format, 4 with an unverified share
  2. A mixed episode is two things at once and the sketch gives it one value a fact: `divergence` on 133 mixed
     rows cannot say which part it speaks of; 12 rows adapt two works; 29 rows have a recap share with no words;
     38 filler rows carry a side story of unknown weight
  3. 70 mixed rows sit on series whose source is the anime itself
  4. The parallel series (dragon-ball-super) needs a word for "tells the outline": 15 rows
- Nothing in the six has a place for where the reader is (the anchor, 9,415 rows), the order, or the
  continue point: they are a different kind of fact

**works: every film, OVA, special and recap as stored** (`model/works/works.jsonl`, 1,204 works in 22 shapes)
- Only works numbered into a run (stored as episode rows) answer all three of my questions from data
- 34 components with no episode span have no standing at all; 421 ledger rows have a null standing that means
  four different things, told apart only by a note's first words
- Nothing stored can say "show it beside the list": the one switch (`display_label`, set on none of 854 rows)
  means "inside the list"
- Nine works, perhaps ten, are stored twice in one series (a component and a ledger row)
- Order is watch order everywhere; story order is stored nowhere (Kizumonogatari sits at 89.25 to 89.75)

**field: what other catalogs carry** (`model/field/kinds.jsonl`, `gaps.jsonl`, `growth.jsonl`)
- No catalog read (AniList, MyAnimeList, Kitsu, TMDB, TheTVDB) says what an episode adapts, how much, how
  faithfully, or whose standing it has. That part of the structure would be ours alone
- What they carry that the sketch lacks is place: an absolute number, where a special sits among the numbered
  episodes (TheTVDB's airs-before and airs-after), several orders of one series side by side (TMDB's episode
  groups, TheTVDB's season types), a finale mark, an episode linked to a film
- How a list of words grows without breaking a reader: a retired word is kept with its successor, never
  deleted (schema.org, Wikidata); a new word waits as pending before it is core (schema.org); a value outside
  the list is reported, and the list is served as data so a reader can ask for it (Wikidata, TheTVDB)

## The structure, as the session now proposes it (for my eye on the page; nothing is built)

Four kinds of fact, kept apart, each with its own short lists of words. Every stored value of any of them
carries what call 4 gave it: its source, its standing (derived, researched, ruled, locked), its citations, and
a "look again" mark with a reason where I accepted it for now.

1. **What an episode is made of: its parts.** An episode holds one part or several, and each part says:
   - what it adapts: the series' source, a work on its reading chain, another work (named), the outline of a
     parallel telling, nothing, or not known yet
   - which chapters, where it adapts any
   - how much of the episode it is: whole, substantial, a sliver, not known yet
   - how it treats them: faithful, altered, departs, a recap of what was already shown, not known yet

   This is the change the fit asks for. A mixed episode is a source part and an original part; a recap segment
   is a part; an episode that adapts two works has two parts. `divergence`, `partial`, `graft`, `recap`,
   `side_story` and the rest each become a value of one part.
2. **What the episode is, as a whole.**
   - its standing in canon, and whose: the source's own, adopted (by the author, the studio, the community),
     none, not known yet; and whether it was dropped from canon later
   - its format: tv, ova, special, movie, recap
   - its type, canon, mixed or filler, is worked out from its parts and its standing, never typed by hand. A
     ruling of mine on a type is stored as a ruling on a part or on the standing, so the reason stays with it
3. **Where the reader is: position.** The chapter an episode ends on, and the continue point after it. A
   position exists only where the parts say so (see call 4 below), and is nothing (a dash) otherwise.
4. **Where it stands: place.** For an episode and for a work alike: its place in watch order, its place in
   story order where that differs, whether it counts toward the series' episodes, and where it is shown: in
   the episode list, beside it as a related work, or nowhere yet. A film and an OVA are a work with the same
   facts as an episode, so one read answers "where does this film fit" whatever table it lives in.

**How it grows.** Each fact and its words are one typed record, as a ledger rule is: the word, its meaning,
its status (in use, pending, retired with its successor). The database's checks, the docs, the app's types and
a census class "a value outside its list" are generated from the records. A word research needs and the list
lacks is filed as a proposal with its example; my ruling adds it; nothing is typed into a column by hand. A
retired word is kept and mapped, so a stored row and an outside reader never meet a word that vanished.

## Call 4, thought through: what an anchor is for

Today one row, an anchor, does two jobs: it says which chapters an episode draws on, and it says where the
reader is. `A1` ("no anchor on a filler row") is really about the second job, and it collides with the first:
blood-blockade-battlefront 12 is filler in type and still draws on chapters 1 to 14, out of order.

- **Recommended:** keep the two apart, as facts 1 and 3 above. Any episode may record what it draws on, a
  filler one included; that is how filler, a sliver, a graft and a loose retelling are told apart from the
  data. A position (the reader's place) exists only where a part is the series' source or its reading chain,
  is substantial or whole, and is not a departure. Then `A1` is no longer a rule someone must remember: a
  filler episode has no such part, so it has no position, and a row that has one without such a part is a
  fault the census counts on every series, loose ones included.
- **What it costs:** the migration splits the anchor's two halves (`chapters_adapted` becomes parts; the END
  and the continue stay as the position), and the 1,931 prose values in `chapters_adapted` are read into parts
  by script where they parse and listed for research where they do not.
- **The other ways:** `A1` binds everywhere as worded (the blood-blockade row loses what it draws on, which is
  real information); or loose series are exempt (two rules for one question, and the census stays blind there).
