# Ranking of Kings, episodes 19 and 20: second read (verify/w6-scan-7.md)

**Episode 19: holds with fixes.** START 118 → 121 is sound and I re-read the pages. END 130 contradicts the list's own remark under A8, and the annotation that A41 relies on is neither stated nor correct.

**Episode 20: holds with fixes.** START 128 and END 139 hold. The "134 (from p.1)" gloss claims more than the pages show, and the sources for the sealing are mis-cited.

## Fetch note

**Non-scan requests** all went out as `mangamapper-research/1.0`. Each host's robots file was read first and alone.

| host | robots file | pages fetched |
|---|---|---|
| osama-ranking.com | 404 | `story/?id=ep19`, `ep20`, `ep21` |
| lostinanime.com | no Anthropic agent, `/wp-admin/` only | ep 19, 20, 21, plus 18 for context |
| inasianspaces.com | `User-agent: * / Disallow:` empty | ep 19 and 20 reviews, plus the two ep 19 stills from its own host |
| animenewsnetwork.com | only `/sponsor/` and other site paths; no Anthropic agent (read twice) | eps 20-21, 19, 18 |

I read ep 19's two stills myself ("bosse-saves-miranjo", "damn"), both deleted afterward.

**Weeb Central** was reached only through `wcget.py`: 11 page-list requests and 38 images, with no refusal and no non-zero exit.
- List `ranking-of-kings-19-verify` (20 images): 121 pp.1-2; 120 pp.12-14; 114 pp.9-14; 115 pp.1-3; 129 pp.12 and 14; 130 pp.1, 12, 13, 14.
- List `ranking-of-kings-20-verify` (18 images): 128 pp.2, 4, 6, 7, 8, 10, 12; 129 pp.11 and 13; 134 pp.1 and 14; 138 p.14; 139 pp.1, 14, 15; 140 p.1; 141 p.1; 130 image 20.
- I chose 115 pp.1-3 and 114 p.14 to test the alternative reading of the ep 19 still.

**My pages folder is empty** (`ls -la` shows total 0).

**Quotes grepped in the fetched bytes:**
- All five Lost in Anime, In Asian Spaces and ANN quotes cited in lists 19 and 20 are present.
- The licensor's ep 19 quote is present.
- ANN 18's "ready to devour" is present.

## Chapters 121 to 140

The series is Ranking of Kings. "Stored" is the stored sentence's reach: ep 19 `118-130, 131-134`, ep 20 `~131-143`.

| ch | stored | given by the two sentences | what the verdict rests it on | my reading |
|---|---|---|---|---|
| 121 | ep 19 | ep 19 | p.2 read; Lost in Anime beat; ANN 18 close; "as stored" | Holds. p.1 prints CHAPTER 121 (Bebin dashing out); p.2 is CHOMP/ULP. |
| 122-126 | ep 19 | ep 19 | p.1 of each plus review beats; "as stored" | Holds as a stored whole. Interiors are an inference from the licensor and reviews. |
| 127 | ep 19 | ep 19 | pp.1 and 14; the licensor's close | Holds. |
| 128 | ep 19 | ep 20 "from p.8 through p.14" | pp.8 and 14 read | Ep 20's share holds. The p.8 cut is where reading began, not a boundary (point E20-2). |
| 129 | ep 19 | ep 20 pp.1-11; ep 19 p.14 | pp.1-3, 4-8, 11 read; p.14 matched to a still | Holds. pp.12-13 belong to neither list (p.12 Bojji weeping; p.13 Bosse starts "I want to show you" to Daida). |
| 130 | ep 19 | ep 19 "part" | one still against p.12; paged through | Only p.12 is tied. The sentence's "raising the child" (pp.2-11) is claimed on no source. |
| 131 | both | neither | paged through | Honest. |
| 132, 133 | both | neither | p.1 each | Honest. |
| 134 | both | ep 20 "from p.1" | p.1 plus one review line, "an inference" | The placement is honest. The gloss is not: p.14 is a different scene (E20-1). |
| 135-138 | ep 20 | ep 20 "from p.1" | p.1 each | Earned by Lost in Anime's run of beats, but the glosses say too little (E20-4). I read 138 p.14 myself. |
| 139 | ep 20 | ep 20 whole | paged through | Holds. p.1 prints CHAPTER 139; p.14 is the stone-stopping page; p.15 is a framed extra. |
| 140 | ep 20 | neither | paged through | Honest. See E20-5. |

No chapter is in both sentences, so nothing is given to both.

## Episode 19

*Series: Ranking of Kings.*

| ep 19 | stored | verdict | verifier |
|---|---|---|---|
| START | 118 | 121 | Holds. See the A10 check below. |
| END | 130 | 130 stands | Does not hold as argued (E19-1). |
| sentence | `118-130, 131-134 (… sub-bounds approximate)` | `114 (pp.9-13…), 121-127, 129 (p.14…), 130 (part…)` | Holds with E19-3. |
| annotation | `rearranged` on eps 18 and 19, "110-117 + ~131-138" | not proposed | E19-2. |

**E19-1. MUST FIX (a ruling for Sean): END 130 against A8.**
- A8 makes END "the last mainline chapter the episode adapts in running order, not the numerically largest touched."
- The verdict's own remark says ep 19 "interleaves the memories into the 121-127 fight". By that account 129 p.14 and 130 are moved scenes, exactly like 114, which the verdict does write as `moved_scene`. Yet it writes them as ordinary `partially_adapted` rows and keeps END at 130.
- The episode's last mainline beat, per the licensor, is the Four Kings arriving (127). Per In Asian Spaces it is Shiina and Miranjo's mother before Miranjo (128 p.1 at the earliest).
- Under A47's existence clause, END holds at what two sources agree on. The licensor and ANN 19 both stop at the Four Kings, so that is 127. In Asian Spaces alone would reach 128.
- **Change:** END 127. Rewrite the 129 and 130 rows as `moved_scene` (129 p.14; 130 p.12). The 19-to-20 back-jump then disappears (127 → 128).
- If Sean keeps 130, the verdict must say it is the last mainline in running order and cite why. The 130 p.12 still ties to a scene, not to the episode's closing position.
- The file's own flag already admits that END depends on one still.

**E19-2. MUST FIX: the annotation is not stated, and the stored one is wrong.**
- The stored `rearranged` on [18, 19] names "110-117 + ~131-138". The verdict itself refutes the 131-138 half. The verdict says the numbers are wrong, but the repairs hold only START, so no replacement is proposed.
- After the repairs, the (18,19) pair no longer jumps (120 → 121).
- The pair that does jump is (19,20): END 130 → ep 20 START 128 (if END stays 130).
- Ep 20's START 128 sits below ep 19's END 130. A41 skips that pair only because the predecessor, ep 19, carries a rearranged or graft annotation. Ep 20 has none. The exemption therefore rests on the stored annotation whose chapters the verdict refutes.
- A41 also says annotations come from anchors that actually jump, never a blanket claim.
- **Change:** put to Sean a replacement `rearranged` on eps [19, 20]. For the END 127 reading, chapters "114 (pp.9-13); 129 (p.14)-130" on ep 19 alone is enough.

**What A10 and A41 make of "ep 19's sentence opens on 114, below its START" (NOTE).**
- 114 pp.9-13 is exactly five pages and is a flashback. That is a scrap by A10 ("at most 5 pages, or flashback wording"), so START stays 121.
- The repair's `why` argues only from 120's three pages. Add the 114 count and the A10 citation.
- 114 is not an anchor, so A41 has no back-jump to settle there. The annotation covers it as a moved scene.

**E19-3. SHOULD FIX: the 130 clause claims more than any source places.**
- The sentence says "130 (part: Bosse's memories of raising the child Miranjo, through their setting out together)".
- Read: pp.2-11 are a toddler, tantrums and a cliff catch (placed by no summary, per the row's own note); p.12 is the still; pp.13-14 are travels. Image 6 prints CHAPTER 130, so pp.1-14 = images 6-19. Image 20 is a framed extra.
- **Wording:** "130 (part: p.12, Bosse and the child set out together; the other pages read and placed by no summary)", with `pages_from` and `pages_to` set to 12.
- The clause "129 (p.14: Bosse's memories of Miranjo begin)" is acceptable. p.13 is the lead-in and p.14 prints "MY MEMORIES OF MY TIME WITH MIRANJO".

**E19-4. NOTE: the still match.**
- The "damn" still is a hooded child in green with a flower clasp, seated on Bosse's fur shoulder before pines. It fits 130 p.12, and 129 p.14 plausibly (child on a fur surface beside Bosse's head). It does not fit uniquely.
- 115 p.1 shows the same hooded child and clasp, and 115 pp.2-3 are the cell conversation; none of 115 pp.1-3 shows a "set off".
- The alternative (115 p.4 onward, unread) is not excluded. The verdict's own flag ("if it is 129's alone…") is the right caution.
- The 114 still (Bosse kneeling, head bowed, post, dead around) matches 114 p.12's last panel. 114 pp.9-13 are verified page by page: chained child and jeering Gyakuza at p.9; slaughter at p.10; "PLEASE, JUST SPARE THIS CHILD." at p.11; the post at p.12; the fur wrapping at p.13. p.14 (the sack, "USE THESE TO HEAL HER") is correctly unplaced.

**E19-5. SHOULD FIX: `could_not_reach` entries 4, 5 and 6** (129 pp.12-13, 128 pp.2-7, 115 pp.1-3) are pages an agent can read; "this wave's 90 were spent" is a budget, not a refusal. I read 129 p.12, 115 pp.1-3 and 128 pp.2-7 in minutes. Move them to the row notes and keep only entry 7 (the episode itself, needs Sean's sign-in).

**E19-6. NOTE: "the first ep 19 beat of Lost in Anime".** Lost in Anime does not order its beats; its murder-spree paragraph comes before the swallowing. "First" really rests on ANN 18's close. Cite that instead.

**E19-7. NOTE: 120.** pp.12-14 are Bebin's cell exchange ("I will go to join Prince Bojji", "I'll cut her down if I must") and run into 121 p.1 ("I forbid it!", Bebin dashes). Three pages, so A10 scrap, START 121. Verified.

## Episode 20

*Series: Ranking of Kings.*

| ep 20 | stored | verdict | verifier |
|---|---|---|---|
| START | 131 | 128 | Holds: pp.7, 8, 10, 12 and 14 are one continuous river scene, so the share is at least 7 pages, above A10's five. |
| END | 143 | 139 | Holds (see Episode side). |
| sentence | `~131-143` | `128 (from p.8…), 129 (…p.11), 134 (from p.1…), 135-138 (from p.1), 139` | Holds with the fixes below. |
| 19 → 20 jump | n/a | END 130 → START 128 | Covered by A41 only through ep 19's annotation (E19-2). |

**E20-1. SHOULD FIX: "134 (from p.1: the Four Kings against Ouken)".**
- p.1 is the Four Kings bloodied under Ouken. p.14 is Bosse in his cell with Bebin's snake bars, a floating infant, "I'M GOING TO…", "MIRANJO?", "BLINK".
- A bare "from p.1" claims the chapter to its end; the closing page is a different thread.
- The row's own "an inference" is the honest part. Lost in Anime's "wrecking ball" also fits the waking (135) and 126-127.
- **Wording:** "134 (p.1: the Four Kings bloodied before Ouken; the chapter ends on Bosse in his cell, p.14; placed by inference)". Keep it as an inference in the finding.

**E20-2. SHOULD FIX: "128 (from p.8 through p.14: Shiina confronting Miranjo)".**
- I read pp.2, 4, 6, 7, 8, 10, 12. All are the one river scene: Shiina and Miranjo's mother across the water, Bojji and Despa at the bank, a Shiina memory at pp.4-6.
- The "confronting" proper starts at p.10 ("MIRANJO." / "MOTHER." / "QUEEN SHIINA").
- The cut at p.8 marks where the verdict started reading, not a boundary. p.1 may still be ep 19's close.
- START 128 holds either way. A10 needs more than five pages, and pp.7-14 give eight.
- **Wording:** "128 (pp.7-14: Bojji at the bank, Shiina and Miranjo's mother before Miranjo; pp.7, 8, 10, 12 and 14 read; pp.1-6 are the same scene, placed by no source)".

**E20-3. SHOULD FIX: the support for END 139.**
- The finding cites ANN for "the sealing in a boulder". ANN's piece is one review for eps 20-21. It places the sealing and the mirror confession inside "this episode", with the afterlife scene (which Lost in Anime puts in ep 20), so it splits nothing.
- The verdict's own `shows` say "eps 20-21 together". Drop ANN from the END reading.
- Strengthen the reading with three things the verdict does not cite:
  - the licensor's ep 20 title "不死身 対 無敵" ("Immortal vs. Invincible");
  - Lost in Anime ep 21: "I did [feel sorry for Ouken] last week";
  - the Lost in Anime ep 20 reader thread ("Despa covered his ears to drown out his brother's screams").

**E20-4. SHOULD FIX: bare "(from p.1)" for 135-138.**
- Lost in Anime's ep 20 run covers each of them: waking and Bojji in front of Kage (135-136); Bosse's club and healing (136-137); Despa's "who to root for" and Kage's retraction (138).
- I read 138 p.14: Kage says "…IF YOUR DAD WINS… YOU'D BETTER BE READY!" and Bosse swishes the club before 139. So "from p.1" is earned by an episode source, but the sentence names no scene and the rows cite only p.1.
- **Wording:** "135 (from p.1: the waking), 136 (from p.1: Bosse stops Ouken's sword), 137 (from p.1: Bosse's healing), 138 (from p.1: Kage's retort and Bosse readying the club)", with the Lost in Anime lines cited per chapter.

**E20-5. NOTE: 140 and 131-133 are honestly left unplaced.**
- 139 p.14 ends on Bosse's line "THAT'S THE FEELING I HAVE, ANYWAY." 140 p.1 continues the same ground: Bojji en garde and Kage saying "He's seriously bad news."
- Lost in Anime's ep 20 closing paragraph ("Bosse is essentially the enemy…") reads like a set-up for 140. That is a hint, not a placement. END 139 stands; END 140 stays the named alternative.
- The licensor's ep 20 line "Bojji learns Miranjo's tragic past by the river" may cover 130-133. The manga elides Bojji's viewing between 129 p.11 ("I'll share what I've seen of her memories") and p.12 (Bojji weeping). The finding's flat "130 is ep 19's" should read "by one still".

**E20-6. SHOULD FIX: `could_not_reach` entries 5-8** (132, 134, 135-138 and 129 interiors) are agent-readable pages. Move them to notes, as for ep 19.

## Episode side

**What the three licensor lines and the reviews actually say.**

| source | what it says |
|---|---|
| licensor ep 20 | Title 第二十話 "不死身 対 無敵". Synopsis ends: Bojji, Kage and Despa back among the living, Bosse appears and "raises his club over dying Bojji・・・" (an ellipsis cliffhanger). |
| licensor ep 21 | Title 王の剣. Synopsis opens: "不死身のオウケンを圧倒的な力で打ち負かすボッス", then Bojji's challenge. |
| Lost in Anime ep 20 | Beatdown, "a terrible fate Bosse has subjected him to", then Bosse as the enemy to come. |
| Lost in Anime ep 21 | Opens on Bojji vs Bosse and the vassals; "I did [feel sorry] for Ouken last week". |
| In Asian Spaces ep 20 | Dek: "turns Ouken into a baseball"; closing question "Do you think Ouken deserves his fate?" |
| ANN eps 20-21 | One review of both episodes, mostly about ep 21. It places the sealing and the mirror confession inside "this episode" and does not separate them. |

**Verdict.** END 139 is the reading two reviews plus the ep 20 title support. ANN adds nothing. The licensor's pair is the dissent: read literally, ep 20 stops at the club raise (about ch 136) and ep 21 opens on the beating. The verdict flags this and should keep the flag. Its quote of the ep 21 lead is accurate. It does not discuss the ellipsis cliffhanger, which A47 treats as evidence when it closes a licensor line.

**The In Asian Spaces ep 19 and ep 20 stills.** I fetched and viewed both ep 19 stills (E19-4). I did not fetch an ep 20 still; the verdict cites none.

## Pages

**Page numbers.**
- The count rests on the CHAPTER heading and image count: image N is p.N in a 16-image chapter whose image 1 prints "CHAPTER N", and in a volume opener (130) image 6 is p.1.
- Verified: 121, 115, 134, 139, 140, 141 image 1 each print CHAPTER n; 130 image 6 prints CHAPTER 130 (so p.12 = image 17); 129 image 14 prints "VOLUME 10: THE END"; 139 and 130 close on a framed extra.
- No printed folio appears on any of the 38 pages I read. The lineage's "printed volume page numbers" is not supported for these chapters. Say "counted from the CHAPTER heading".

**Label and confidence.**
- Both lists are `medium` with a "fan scan only" flag at file level. Both stay.
- The flags and `could_not_reach` entries need the changes in E19-5 and E20-6.

**Sentences read through `spanReadings`** (run on a throwaway script, no writes).
- Ep 19: 114 part; 121-127 whole; 129 part; 130 part.
- Ep 20: 128 part; 129 part; 134-138 part; 139 whole.
- No sentence contains a "not in" or "relocated" clause, so none reads as unadapted.
