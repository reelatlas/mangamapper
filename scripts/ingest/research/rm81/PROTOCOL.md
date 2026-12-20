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

`verdict-verifier` on another model than the author, over every verdict that carries a `change` or a `retire`, in
halves as verdicts land (the research-batch skill's trap). A file of `keep` and `could_not_settle` only is read by
the session against its sources' quotes, and sampled.
