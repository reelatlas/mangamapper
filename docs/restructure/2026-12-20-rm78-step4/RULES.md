# The row's rules, as I ruled them on 2026-12-20

The home of these rules until the build (step 3) writes each into the ledger with its gate and its audit class
(`/add-rule`; a ledger record is written last, after its mechanism). The page draws this table
(`page/build.py` reads it). "Today" says where a rule already stands: a ledger id is a rule with code and an audit
class; "new" has neither yet. My direction behind each: `docs/FINDINGS.md` ▸ Thirteenth pass; the rounds: `RECORD.md`.

| # | About | The rule | Today |
|---|---|---|---|
| 1 | Chapters | The list holds every chapter the episode adapts: whole, shortened or in part, in number order | New on screen; my answer of 2026-12-16 |
| 2 | Chapters | A scene from another chapter, a glimpse and a re-shown chapter stay out of the list; the note names them | New |
| 3 | Chapters | A bigger piece from elsewhere in the source is a part, and a part is in the list | My answer of 2026-12-16; new on screen |
| 4 | Chapters | A glimpse is a brief first showing that carries no story; a first showing that carries the story is a part at any size | A rule today (the labels; A10) |
| 5 | Chapters | The rest of a chapter after a glimpse counts as the whole chapter | New |
| 6 | START and END | They are the first and last chapter of the episode's main run; a scene, a glimpse and a re-shown chapter never set them | A rule today (A10, A47) |
| 7 | Continue point | Where the episode stops partway through its last chapter, the continue point is that chapter | A rule today (C1) |
| 8 | Continue point | It stops partway when it holds a part that is not the chapter's last one, or when the next episode starts on that chapter | A rule today (C1) |
| 9 | Continue point | The last part of a chapter finishes it, so the point is the next chapter | A rule today (C1, the closing share) |
| 10 | Continue point | Otherwise the point is the next chapter not yet adapted, stepping past chapters an earlier episode adapted | A rule today (C2) |
| 11 | Continue point | A chapter left open earlier in the episode, a scene, a glimpse, a chapter out of order and a skip never move it | A rule today (C2); my ruling of 2026-12-20 for the chapter left open |
| 12 | Continue point | No continue point is set by hand: where a stored value and the rule differ, the rows or the rule are put right | New, ruled 2026-12-20; 877 are set by hand today |
| 13 | Note | Every note is written by rule from a stored fact, one phrase a fact, in chapter order | A rule today for skips and chapters stepped over (C6); new for the rest |
| 14 | Note | A part: "Ch 173, 174 partially adapted", whether the episode leaves it open or finishes it | A rule today for the last chapter only (C6) |
| 15 | Note | Where a part's earlier part stands more than five canon or mixed episodes back, the note says where it began: "Ch 317, 318 partially adapted, begun in ep 56"; filler is not counted | New, ruled 2026-12-20 |
| 16 | Note | "Scene from ch 184", "Glimpse of ch 62", "Ch 276 re-shown from ep 81", "Ch 172-176 shortened" | New |
| 17 | Note | A fact worked out with no page read says so: "(best estimate)" after its words, so a reader who knows better can tell us | New, ruled 2026-12-20 |
| 18 | Note | A skip says what became of each chapter; chapters stepped over name the episodes that adapted them | A rule today (C6) |
| 19 | The data | Each row says its own episode's share: a chapter may be a part in one episode and whole in another, and it is finished at the first episode that holds it whole, else at its last part | A rule today in the walk's words (C1, C2); new from the rows |
| 20 | The data | Shortened is the whole chapter told start to end with material cut, and counts as adapted; partially adapted is one stretch of the chapter | A rule today (the labels; my answer of 2026-12-16) |
| 21 | The data | Every short first showing carries its weight (turning point, carries the story, glimpse) with the reason in words | New; the column exists, 6 rows hold a weight |
| 22 | The data | Two neighboring episodes that share a chapter each hold a part of it; a row that says whole there is put right | New |
| 23 | The data | Whether a piece is in order or out of place is stored apart from how much of its chapter it is | New, ruled 2026-12-20: today "moved scene" is the one out-of-place mark |
| 24 | No hand values | Where a hand value seems needed, or two rules disagree, the work pauses and the rule is looked at first: a rule that captures the case, an adjustment, or a named exception | New, ruled 2026-12-20; rare exceptions are mine to grant |
