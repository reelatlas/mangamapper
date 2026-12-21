# RM81: research protocol (pinned for the batch, R31)

My earlier rulings read again (`docs/PLAN.md` RM81; my words of 2026-12-19: a ruling of mine made through
November 2026 is a claim to check, never a source; my go for the waves the same day). Each ask is one ruling in the
typed maps under `scripts/ingest/lib/rulings/`, ruled through 2026-11, which no later ruling has marked overtaken.
The vocabulary and the traps live in `.claude/agents/research-agent.md`; the rules for sources live in batch 26's
protocol (named below, read in full); this file pins the task, the output and what differs. Where they disagree on
the OUTPUT, this file wins for RM81.

## The task

Your context file holds one series: its asks (numbered, each a ruling printed whole: its rule, its map, the value
ruled, the reason, the cites, the day, and what the worklist read its cites as resting on), the current statement
of every rule they sit under, and the series' stored state read today (every anchor, annotation, row, the volume
table, the open flags). Your task names which asks are yours, by number.

For each ask, answer one question: **is this ruling, as stored, what today's rule and today's sources say it should
be?** The ruling, its reason, its cites and the stored rows are all OUR words; any of them may be the error. Deliver
one of:

- `keep`: the value holds under the rule as it reads today, on sources you read today (R3, below). Its reason may
  still be rewritten to cite them (`reason_after`); a reason is always rewritten when its sources were not read
  again or no longer show what it says.
- `change`: the value is wrong. `value_after` holds the value as it should be, in the same shape as the stored
  value, with the sources that prove it.
- `retire`: the ruling is no longer needed or no longer means anything: the rows it rules on are gone, a later rule
  or a gate derives the same value without it, or it rules on a question the current rule no longer asks. Say which,
  with the file and the words in the repo that show it (`retire_why`); never on a guess. A retirement is checked by
  script before it is put to me.
- `could_not_settle`: what you read leaves it open. Say what would settle it and where a person could look
  (`for_sean`).

A ruling's old cites are leads, never proof: open each that still resolves and say what it shows today. A cite that
no longer opens is a finding (`cites_read`).

Stored rows that contradict a ruling, or a ruling that contradicts the rows, are evidence; neither wins by being
stored. Where the pages prove a stored row wrong that no ask covers, it is a `repairs` entry, never a silent edit of
an ask.

## Read before the first ask

- `scripts/ingest/research/batch26/PROTOCOL.md`, in full: "Sources (R3)", "Tightened after wave 1", and "Where you
  may read when a page refuses" (robots files, archives, fan scans, the subtitle track, the shared tool
  `batch26/wcget.py`, the stops). They bind here word for word.
- `docs/read-from.md`: each host's standing and how it is read. A host whose record is closed is not read, but as
  its record says.
- The rule of each ask, as the context prints it today. Where an ask's reason relies on an older reading of the rule,
  the rule as it reads today decides.

## Where to look first

- **The subtitle track first where the context says one is in reach** (batch 26's protocol, "A subtitle track may
  be a source for the episode side"): it is the episode's own words, the strongest source an agent can read. Where
  the worklist's reading says "none known", the written sources first.
- For an anchor (END, START, chapters adapted, volume): pages, not numbers (A4, A10); a chapter is placed in an
  episode on a quote about the chapter, matched against a quote about the episode.
- For a type pin or an annotation (T6, T25 to T28): the standing of the episode's content against the source, two
  independent sources.
- For an identity or franchise ruling (the I family): the work's own publisher, licensor or broadcaster pages
  first, then the wikis.

## Output: one JSON file, at the path your task names

```json
{
  "series_id": "<as in the context>",
  "asks_answered": [1, 2, 3],
  "summary": "<three sentences at most: how many kept, changed, retired, not settled, and the strongest finding>",
  "rulings": [
    {
      "ask": 1,
      "rule": "<the ask's rule id, as printed>",
      "map": "<the ask's map, as printed>",
      "value_stored": "<the ask's value, character for character, as printed>",
      "verdict": "keep | change | retire | could_not_settle",
      "finding": "<what the sources show, in plain words, three sentences at most>",
      "confidence": "high | medium",
      "sources": [ { "url": "...", "quote": "<the words on the page>", "shows": "<what it proves>", "lineage": "<whose data, and how you read it>" } ],
      "cites_read": [ { "cite": "<an old cite, as printed>", "today": "opens and shows it | opens and shows otherwise | does not open | not a page (a repo file, a § entry)" } ],
      "value_after": "<keep: the stored value; change: the value as it should be, same JSON shape; retire or not settled: null>",
      "reason_after": "<the reason as it should read today, one or two sentences, naming today's sources>",
      "retire_why": "<retire only: the file and words in the repo that show it>",
      "could_not_reach": [ { "before": "<the page you were on>", "refused": "<the page that refused>", "would_show": "..." } ],
      "for_sean": "<only when could_not_settle, or a call only I can make: what it is, in a line>"
    }
  ],
  "repairs": [ { "episode": 0, "field": "...", "old": "...", "new": "...", "why": "...", "sources": [ ] } ],
  "flags_for_sean": [ "<one line each>" ]
}
```

- `confidence: high` needs two independent lineages that each state the fact (batch 26, "Tightened after wave 1").
  A `keep` at `medium` is a result; a `keep` with one lineage says so in `finding`.
- A `change` to an anchor gives the whole anchor (END, START, chapters adapted, volume), not the one field.
- Every ask your task names gets a ruling entry, in order. None is skipped for want of time: a ruling not reached is
  `could_not_settle` with "not reached" in `finding`.

## Before you finish

- The JSON parses; `asks_answered` is exactly your task's asks; every `value_stored` is the context's, character
  for character.
- No verdict contradicts itself (batch 26's last bullet of "Tightened after wave 1").
- Remove anything you downloaded (scans, subtitle files) from your scratch folder.

## Your final message

Ten lines at most: the counts by verdict, the strongest change, every `could_not_reach` pair (the page before and
the page that refused), the tool calls used, the file written.

## Waves (P12: eight a wave, never wider for a wave that reads the web)

- **Wave 1** (2026-12-19), eight agents: attack-on-titan in two (its anchor rulings, the A family, asks by number in
  the task; its other rulings), jujutsu-kaisen, hunter-x-hunter-2011, demon-slayer-kimetsu-no-yaiba,
  the-promised-neverland, one-punch-man, tokyo-ghoul. Fullmetal Alchemist: Brotherhood's four asks open wave 2.
- **Wave 2** (2026-12-20), eight agents: fullmetal-alchemist-brotherhood; my-hero-academia in three and naruto in two,
  split by episode run rather than by rule (added 2026-12-20, before the wave: neighbors' anchor and annotation
  rulings rest on the same pages, so a split by rule would have two agents read the same chapters); the asks of each
  split are `validate.py`'s `SPLITS` and the task names them: my-hero-academia-a eps 1-64, -b eps 66-113, -c eps
  117-171 with the specials, the movie, the watch-order entries and the batch records; naruto-a eps 37-100, -b eps
  107-135 with the six films and shorts and the batch records. Two agents on wave 1's held positions ("Held positions",
  below): jujutsu-kaisen-held; hunter-x-hunter-2011-held, demon-slayer-kimetsu-no-yaiba-held and
  the-promised-neverland-held in one task, a file each.

- **Wave 3a** (2026-12-21), eight agents, positions ("Positions (wave 3)", below): naruto-shippuden in two by episode
  run (`validate.py`'s `SPLITS`: -w3-a its asks 1 to 18, eps 72 to 302; -w3-b its asks 19 to 34, eps 323 to 478);
  fist-of-the-north-star; d-gray-man; tokyo-mew-mew; detective-conan and hajime-no-ippo-the-fighting in one task, a
  file each; ajin-demi-human and magic-knight-rayearth in one task; kingdom and tokyo-ghoul-re in one task. The
  series where a ruling of mine waits on the wave and where a continue point set by hand differs from the rule.

## Positions (wave 3, added 2026-12-21 before the wave: a task shape of its own)

A position is one episode of a series: its type, its anchor (START, END, the chapters list, the volume), its chapter
rows and its annotations. Since 2026-12-20 the rows are the truth: the chapters list, START, END, the continue point
and the note an episode shows are worked out from its rows by rule (`docs/restructure/2026-12-20-rm78-step4/RULES.md`,
24 lines, read in full). The asks of wave 3 are the positions where a rule cannot yet read the rows alone, each
recomputed from the rows as stored the day the context was made (`context-w3.ts`). Its context is `<series>-w3.md`:
each ask's value is the position whole as stored today, and under it the questions on it, numbered. The series' whole
stored state is `<series>.md` beside it; its rulings are printed there as context, never as asks, and they are claims.

The four kinds of question:

- `annotation_against_row`: an annotation of the episode (`partial`, `graft`, `recap`, `abridged`) and the chapter's
  row disagree on the chapter's share. One of them is wrong, or both. Until the row is settled the annotation decides
  the continue point, so a wrong one sends a reader to the wrong chapter.
- `continue_hand_set`: the continue point was set by hand and the rule, read from the rows, gives another chapter. No
  continue point is set by hand any more (RULES.md line 12): you do NOT deliver a continue point. You deliver the rows
  as the pages show them, and say in `continue_facts` what the episode finishes and what it leaves open; the rule
  then gives the value. Where the rows are right and the rule's value still looks wrong to you, say so in `for_sean`:
  that is a question about the rule, and it is mine.
- `neighbors_share_whole`: two neighboring episodes meet on one chapter and a row says the episode holds it whole.
  Either the chapter is split between them (each row a part, with its pages) or one of the two edges is wrong.
- `named`: a question written by hand, with where it came from.

For each position, read what the episode adapts: every chapter it shows, and for each one how much, which pages, in
what order, shown for the first time or shown before. Read the neighbors as far as the questions reach (a chapter's
share in one episode is settled with its share in the next). Then deliver, for the position:

- `keep`: the position as stored is what the pages show, rows, anchor and annotations all. `value_after` is the stored
  value, character for character. A question's premise may simply be wrong; say which.
- `change`: `value_after` is the position as it should stand, in the same shape, whole:
  - `anchor`: `chapter` (END), `start_chapter` (START), `chapters_adapted` and `volume`. The list in batch 26's words
    (a bare number is the whole chapter; a share carries its pages, "171 (p.1-9)", or says "opening:", "a part:",
    "the rest"), in chapter order, holding every chapter the episode adapts whole, shortened or in part, and nothing
    else: a scene from another chapter, a glimpse and a re-shown chapter stay out of it (RULES.md lines 1 to 3).
    Leave the anchor's other fields (`source`, the four `continue_` fields, `note`) as stored: the apply does not read
    them from you.
  - `rows`: one row for every chapter the episode shows, the listed ones and the ones kept out of the list:
    `chapter`; `extent` (`whole`, `shortened`, `partially_adapted`, `moved_scene`; shortened is the whole chapter told
    start to end with material cut, partially adapted is one stretch of it, RULES.md line 20); `pages_from` and
    `pages_to` where a source gives them (story pages, never image numbers); `reshown` with `first_episode` where the
    material was shown before; `story_weight` on every short first showing (`turning_point`, `main_story`,
    `side_story`, `glimpse`) with the reason in the row's `note` (what the pages are, how long they play, whether a
    story beat happens in them; RULES.md lines 4 and 21); `placement` (`in_order` or `out_of_order`: whether the piece
    stands where the source tells it, stored apart from how much of the chapter it is, RULES.md line 23; null where
    you did not read it). Leave `certainty` and `written_by` out or as stored.
  - `annotations`: the episode's annotations as they should stand; one left out is retired, and `finding` says why.
- `could_not_settle`: what would settle it; a position only an eye on the episode can settle says "watch" in `for_sean`.

`retire` is not an answer for a position. Beside the fields of a ruling, a position's entry carries:

- `answers`: one entry a question, `{ "question": 1, "answer": "<one or two sentences: what the pages show>" }`, every
  question answered, in order.
- `continue_facts`: one sentence: the last chapter the episode adapts in order, whether it finishes it, and any chapter
  it leaves open.

Before you deliver a changed list, read it the way the walk will: `npx tsx scripts/ingest/research/rm81/read-list.ts
"<the list>"` prints each chapter's touch. A chapter your rows call a part that prints `whole`, or the reverse, is a
list whose words are wrong: fix the words. Paste the tool's lines for every changed list into `finding`.

`rule` is `position` and `map` is `positions (wave 3)`, as the context prints them. The output file is
`out/<series>-w3.json` (a split task: `out/<series>-w3-a.json`, `-b`), its `series_id` the series', its
`asks_answered` the asks your task names. An agent given two series writes two files and reads each series' sources
on their own: nothing read for one is evidence for the other.


## Held positions (wave 2, added 2026-12-20 before the wave: a task shape, the output unchanged)

A held position is a row wave 1 read and could not land (`CURATION.md` ▸ "Held, listed"). Its context is
`<series>-held.md`: each ask's value is the stored row as read today (`{episode, type, anchor}`, the anchor null where
the row holds none) and the question the hold left open; the series' whole stored state is `<series>.md` beside it,
and wave 1's verdict and verifier report on it are leads, never proof. The verdict is the same as for a ruling:
`keep` (the stored row holds as it is), `change` (`value_after` the whole row as it should stand, the anchor whole,
A4, A10 and A47 read as the rule reads today), or `could_not_settle` (what would settle it; a row only an eye on the
episode can settle says so, "watch", in `for_sean`). `retire` is not an answer for a position. The output file is
`out/<series>-held.json`, its `series_id` the series'.

## Verification (R23, R24)

`verdict-verifier` (an independent read, on whichever model fits the role: R23 as amended 2026-12-21, my ruling of
that day, changed here on it), over every verdict that carries a `change` or a `retire`, in
halves as verdicts land (the research-batch skill's trap). A file of `keep` and `could_not_settle` only is read by
the session against its sources' quotes, and sampled.
