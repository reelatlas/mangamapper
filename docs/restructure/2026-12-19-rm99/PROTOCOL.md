# RM99 research: narrow asks on rows the census holds above zero (pinned for this pass, `R31`)

Read your agent definition first. This file pins only the task and the output.

## The task

Your context file holds one series as we store it today: the series row, every episode with its stored type, every
anchor, annotation and chapter row, the open flags, and my standing rulings on it. Your brief holds the ask: the facts
wanted, each with an id.

Our stored values, our notes and my rulings are OUR words. Most were written between August and early December, with
weaker sources and methods than we have now. Any of them may be the error, and a ruling of mine is a claim to check,
never a source (my word, 2026-12-19: "if I made a decision or ruling, it was with incomplete information and much
worse research methods in place … we make sure we validate with our stronger methods"). So a fact one of my rulings
states is answered from the sources, and the verdict says whether the ruling holds.

A census line in a brief reports OUR label (a stored type, a stored total). It names the fork a check saw; it is not
a premise. A third answer the pages prove is the answer.

## Sources

Bound by the rules batch 26 runs under, read in full before the first request:
`scripts/ingest/research/batch26/PROTOCOL.md`, the section "Sources (R3)", and everything from "Where you may read when
a page refuses" down to, not including, "Waves": which sites are read and how, the Internet Archive's copy of a page
whose live host refused and how it is labeled, when a fan scan may be a source, and the shared tool for the surveyed
reader sites. A site's standing today is its record in `docs/read-from.md`; look a host up there before its first page.

## Output: one JSON file, at the path your brief names

```json
{
  "series_id": "<as in the context>",
  "summary": "<two or three sentences: what was settled, what was not>",
  "facts": [
    {
      "fact": "<the id in the brief>",
      "answer": "settled | could_not_settle",
      "value": "<the fact, in the plainest form: a number, a list of chapters, a sentence>",
      "finding": "<what the sources show, three sentences at most>",
      "confidence": "high | medium",
      "sources": [ { "url": "...", "quote": "<the words on the page>", "shows": "<what it proves>", "lineage": "<whose data this is>", "read_on": "<yyyy-mm-dd>" } ],
      "could_not_reach": [ { "before": "<the page you were on>", "refused": "<the page that refused>", "would_show": "..." } ],
      "for_sean": "<only when could_not_settle: what would settle it, and where a person could look>"
    }
  ],
  "rulings_checked": [ { "rule": "<id, as in the context>", "stored": "<the ruling's value>", "holds": "holds | does_not_hold | cannot_tell", "why": "<one sentence, naming the fact above>" } ],
  "proposals": [ { "episode": 13, "field": "<type | chapters_adapted | start_chapter | end_chapter | continue_chapter | total_chapters | ...>", "old": "<as stored>", "new": "...", "why": "...", "rests_on": ["<fact id>"] } ],
  "flags_for_sean": []
}
```

- Every fact of the brief is one entry of `facts`, in the brief's order. A `could_not_settle` entry has `value` and
  `confidence` null.
- `settled` takes two or more independent sources, or one lineage matched by you against a second kind of page, at
  `medium` (the "Sources (R3)" section says how).
- `proposals` states a change the facts force on a stored value, the stored value first. Nothing is written by you and
  nothing is applied before I rule.
- Write the file as you go, so a stop leaves it.

## Your final message

As your agent definition says: five to ten lines, then the recap baseline, the series as its title, one line a row you
name, stored first: `ep N: stored {type} → proposed {same | new type}`. No footer, no recommendation beyond the
proposals.
