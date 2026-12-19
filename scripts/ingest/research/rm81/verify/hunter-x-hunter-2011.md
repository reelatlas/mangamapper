# Hunter x Hunter (2011): verdict check, RM81 wave 1

File checked: `/Users/sean/Projects/mangamapper/scripts/ingest/research/rm81/out/hunter-x-hunter-2011.json`. Every row below is stored `canon`.

One repair is refuted as written (ep 110's span string), and ask 16's facts hold but its kind contradicts its own reasoning. Everything else sampled holds, some with notes.

## Changes (asks 14, 15, 16)

| row | kind | stored → verdict | verifier | why |
|---|---|---|---|---|
| ask 14, ep 80 | change | graft `204` → `204 (p.1-8)` | HOLDS WITH NOTE | `Episode_80_(2011)` carries `\|Adapted 3 = [[Chapter 204]] p. 1-8`, `Episode_87_(2011)` carries `\|Adapted 4 = [[Chapter 204]] p.9-15`, and `Chapter_204` carries `\|Page length = 15`. Ep 80's captions run Gyro's story from 01:47 to 08:31 (`ジャイロは０歳から12歳まで / とある飯場で育った` at 01:55). Notes: the page bound is Hunterpedia's alone, and programming-cafe gives `204 \| ジャイロは \| 87`. The chapter's reborn-Gyro coda has no caption in eps 79-88, so "p.8" is unproven. The synopsis quote is link-stripped. |
| ask 15, ep 83 | change | graft `288` → `288 (p.9-10)` | HOLDS WITH NOTE | `Episode_83_(2011)` carries `\|Adapted 4 = [[Chapter 288]] p. 9-10`. Captions hold the call at 02:17-03:01, and ep 122 replays it at 10:41-11:20, so "flash-forward" is right. programming-cafe carries `288 \| 賞賛 百式観音 \| 121,122`. Notes: this changes no stored data, since the stored annotation already reads `288 (p.9-10)` from batch 15. It rewrites a batch-8 map entry that batch 15 overtook, which reads more like "overtaken" than `change`. The line stamped 02:22 starts at 02:19. |
| ask 16, ep 87 | change | partial `197` → `197 (p.12-13)`, "first and only" | HOLDS WITH NOTE | The fact holds. `Episode_84_(2011)` carries `\|Adapted = [[Chapter 197]] p. 1-11, 14-15` and `Episode_87_(2011)` carries `\|Adapted = [[Chapter 197]] p. 12-13`. Ep 87's captions narrate it in the present at 02:34-02:54 (`１日250体分の肉団子を—`, `（女王）フフッ… 動いた`). No such line exists in eps 79-86 or 88, and ep 84 passes Pokkle's discovery (15:05) without it. The defect: `value_after` keeps kind `partial`, while the finding says "a scene moved later" and the ep 87 START repair calls it "a moved opener (A12, ask 16)". A12 asks a graft or rearranged annotation, `docs/labels.md` gives `graft` as "Moved scene", and eps 80 and 83 of the same shape are `graft`. |

## Repairs (14 of 26 sampled)

| row | kind | stored → verdict | verifier | why |
|---|---|---|---|---|
| ep 83 START | repair | 195 → 194 | HOLDS | The batch-15 file says "start=195 by majority rule (the 194 fragments are an 8-page tail)". Hunterpedia carries `[[Chapter 194]] p. 6-7, 10-15`, which is 8 pages against A10's 5. Captions at 03:08-07:24 are ch 194 (five ranks, "到着は３日後よ", Colt's "その状態で俺を殴れ", Hagya's order). programming-cafe carries `83 \| No.194～No.196`. |
| ep 136 START | repair | null → 315 | HOLDS WITH NOTE | Two lineages name 315 as the lowest chapter (Hunterpedia; programming-cafe `136 \| No.315～No.316`). On screen, though, ep 136 opens on ch 318 (01:30-02:23, `両国合わせて500万人の生存者は / 難民扱いとなり—`), then 315 at 02:38, 316 at 15:24, and 318 again at 20:58. Hunterpedia's own Episode 136 synopsis opens the same way. A12 as written gives START 318; A3 as the verdict reads it gives 315. A fork for Sean. |
| ep 136 span | repair | null → `315 (p.1-13), 316 (p.5-18), 318 (p.12-19)` | HOLDS WITH NOTE | The splits match the field (`page 1 till 13`, `page 5 till 18`, `from page 12`). The string is in chapter order, not screen order, and hides that 318 opens the episode. The ep 80 and ep 83 spans are in screen order. |
| ep 136 annotation | repair | none → rearranged `{315-316}` | HOLDS WITH NOTE | Ep 135's fields match (`[[Chapter 315]] from page 14`, `[[Chapter 316]] page 1 till 4 and page 19`, `[[Chapter 318]] until page 11`), and its captions end on Meruem's death (23:05-23:11). It must land with START 315 as one package: `anchor_start_offtrend` fires on 315 < 317 unless the annotation exists. Its text omits the 318 opener. |
| ep 110 span | repair | null → `261 (p.1-8, 10-18), 262 (to p.19)` | REFUTED as written | The source says it (`[[Chapter 262]] until page 19`; ch 262 is 19 pages). But `lib/sliver.ts#sliverEnd` reads `262 (to p.19)` as a 1-page tail. Ep 111 STARTs on 262, so it derives END 261 (`owned-tail`), against ask 3's kept 262. It should read `262 (p.1-19)`. The aside "the stored continue 262/open stands" is doubtful: ep 111 holds only `from page 19`. |
| ep 110 START | repair | null → 261 | HOLDS | `[[Chapter 261]] page 1-8 and 10-18`; programming-cafe `110 \| No.261～No.262`. |
| ep 80 START | repair | null → 189 | HOLDS WITH NOTE | `[[Chapter 189]] p. 10-15` is 6 pages, exactly A10's minimum. Captions at 09:20-13:52 are ch 189's close (the gun Ant, Cheetu, Colt and Peggy, `誰だ？ レイナって`). programming-cafe is cited for this repair but says the opposite: `80 \| No.190` and `189 \| 潜入 \| 79`. So one lineage plus captions. |
| ep 80 span | repair | null → `204 (p.1-8), 189 (p.10-15), 190` | HOLDS | Screen order confirmed. The episode closes on `未曽有のバイオハザードになる` at 21:46, ch 190's last line. |
| ep 87 START | repair | null → 202 | HOLDS | `Episode_86` carries `[[Chapter 202]] p. 2-10` and `Episode_87` carries `[[Chapter 202]]`. programming-cafe carries `87 \| No.202～No.204` and `202 \| 決闘 \| 86,87`. |
| ep 87 span | repair | null → `197 (p.12-13), 202-203, 204 (p.9-15)` | HOLDS | Screen order confirmed: the Queen at 02:34, Colt and Peggy at 15:19, Shoot at 21:29. |
| ep 94 START | repair | null → 219 | HOLDS | `[[Chapter 218]] pg. 12-15` is 4 pages, scraps. `sliverStart` returns 219. programming-cafe `94 \| No.218～No.220` agrees 218 is touched. |
| ep 116 START | repair | null → 274 | HOLDS | `[[Chapter 273]] from page 17` of 19 is 3 pages. programming-cafe `116 \| No.274～No.275`. |
| ep 120 START | repair | null → 284 | HOLDS | `[[Chapter 283]] from page 17` of 19 is 3 pages, and `281 page 18 only` is one moved page. programming-cafe `120 \| No.284～No.287`. |
| ep 97 START | repair | null → 225 | HOLDS WITH NOTE | One lineage only (whole chapters 225-229, no pages). programming-cafe says `97 \| No.228～No.229`. The why cites "ep 96's END 227", but the stored row is ep 96 → 225 (afg). Both lineages put ep 96 at 227, and the verdict does not flag the stored 225. |

## Keeps (sampled)

| row | kind | stored → verdict | verifier | why |
|---|---|---|---|---|
| ask 5, ep 120 | keep | END 286 → 286 | HOLDS | Captions end on Pitou's `それ以上… こっちへ来るな` and `プフ！` (21:40-21:46), ch 286's last scene, with nothing of 287. This is stronger than the verdict's medium. |
| ask 6, ep 136 | keep | END 318 → 318 | HOLDS | Netero's video is in ep 136 only (`投票率95パーセント未満なら / 無効再選挙` at 21:14, `達成難度は"Ｄ"` at 21:23). programming-cafe's `318 \| 遺言 \| 135` is contradicted. |
| ask 7, ep 80 | keep | END 190 → 190 | HOLDS | Chapter_190's "unprecedented biohazard" line matches the caption at 21:46. programming-cafe `80 \| No.190`. |
| ask 8, ep 87 | keep | END 204 → 204 | HOLDS | Same evidence as the ep 87 repairs; `Episode_88` opens on `[[Chapter 205]]`. |

## Asked directly

- **Fandom route:** it obeys. My first request to `https://hunterxhunter.fandom.com/robots.txt` answered 403 with "Just a moment...", and `api.php` answered 200. The `fandom` record in `docs/read-from.md` puts `api.php` first and bars only live pages; the `kingdom-fandom` record is this same state. Two form gaps: every `could_not_reach` is empty (the refusal sits only in `flags_for_sean`), and the cited URLs are live `/wiki/` addresses that were never fetched. I could not tell whether `request.ts` at one request a second was used.
- **Independence:** Hunterpedia and programming-cafe are independent. programming-cafe differs on at least nine rows in ways a copy would not (ep 80 = 190 only, 96/97 single-assigned, 120 = 284-287, 136 = 315-316, no page splits) and differs from the stored afg rows too. But it is chapter-level only: it backs no page range and none of the three grafts. For asks 14-16 the second voice is the Netflix caption track, which is not yet calibrated, as the verdict says itself.
- **Count:** the rows are right, 15 kept and 3 changed. `validate.py` prints `change 3, keep 15`; the summary's "14 kept, 4 changed" is a miscount.

## Flags

- **Ep 82 flag (A47 → END 193) is weak.** Ep 82's captions also play Kite's compliments scene (19:48-20:23). By the Chapter 194 synopsis order that is p.2-3, which Hunterpedia assigns to neither episode. That would make ep 82's share 7 pages, not 5, and END 194 would stand. This is my inference from synopsis order.
- **Two flags the verdict does not raise.** Ep 96's stored END 225 sits against 227 on both lineages. Ep 111's stored START 262 rests on one page.

## Refused pages

- Page before: none (first request). Page that refused: `https://hunterxhunter.fandom.com/robots.txt` (403, Cloudflare challenge).
- Nothing else refused. `raw.githubusercontent.com/robots.txt` and `api.github.com/robots.txt` answered 404, as their record says.

## Summary

1. Fix before it reaches Sean: ep 110's span string would move its END to 261 through the project's own derivation, and ask 16's kind should be put to him as `graft`.
2. For Sean to rule: ep 136's START (315 by bulk, 318 by A12 and screen order), with its three repairs landing as one package.
3. Not checked: asks 2-4, 9-13 and 18, eps 96-97 captions, and the Wikipedia quote in ask 6; about 37 tool calls, downloaded captions and pages removed, repo untouched.
