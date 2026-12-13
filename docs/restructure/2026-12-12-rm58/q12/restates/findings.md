The stored data shows no source copying another on episode type. Where both sites can be checked against the rulings, Anime Filler List (AFL) and Anime Filler Guide (AFG) mostly make different mistakes: 26 of 340 rows are shared, 22 of 147 without Boruto. For the chapter an episode ends on, no pair can be counted, because no episode has two derived sources beside a research anchor. The sites' own pages show two copying traces: AFG's home-page wording is a rewording of AFL's, and the One Piece Wiki says it started from Wikipedia content.

**rowcheck does not end `ok`.** All 31 rows fail on one check only: `tools/rowcheck.py:103` accepts `q` from 1 to 11, and change 4 says every row carries `q: 12`. I kept 12. A copy with `q` set to 11 (`rowcheck-q11/`, linked to the same data and pages) ends `ok`. So every quote, file and key checks out, and only the range blocks it. Raising the range to 12 in the tool would settle it.

**Episode type, AFL against AFG, measured against the type rulings**
- **How I counted.** I read the rulings file (`episode-types.ts`) as text: 154 entries give 902 ruled episodes on 84 series (r-1). The stored type matches the ruling on all 902, so the parse matches what the writer applied (r-2). I left out the 15 series with numbering shifts and counted only series with one AFL page and one AFG page, using the pages' own episode numbers.
- **Main figure.** I counted AFG only where it makes a claim (anything but canon, or canon with chapters listed), and read AFL's anime-only-canon as canon. That leaves 340 rows on 19 series:

| | rows |
|---|---|
| the two sites agree | 56 |
| shared mistakes | 26 |
| only AFL wrong | 161 |
| only AFG wrong | 112 |
| both right | 30 |

- **Share of each site's mistakes that are shared.** 26 of AFL's 198 (13%) and 26 of AFG's 149 (17%). Reading: independent (r-3).
- **Boruto weighs heavily.** It supplies 193 of the 340 rows (r-5). Without it there are 22 shared mistakes against 51 AFL-only and 40 AFG-only: about 27% of AFL's mistakes and 31% of AFG's. Still independent (r-6).
- **On Boruto the sites differ by class, not by error.** AFL has 179 anime-only-canon and 28 filler; AFG has 210 filler (r-23).
- **Counting every AFG row**, its default canon included: 59 shared mistakes against 161 and 113 (r-7). Keeping anime-only-canon apart, it drops to 32 of 400 (r-8). Half the shared mistakes are on One Piece (13 of 26), and 16 of 26 are both sites saying canon where the ruling says mixed (r-4). Some of these come from my reading anime-only-canon as canon, which makes AFL look like it agrees with AFG's plain canon.
- **A bias I cannot remove** (r-16, reasoned). Of the 154 ruling reasons, 67 name AFL, 53 name AFG, 33 name both, and 29 use a word for disagreement. The rulings were made where the sources were in doubt, often where the two sites split. Rows where they agree and are both wrong are the least likely to have been ruled, so this count under-samples exactly the mistake that would show copying. The "independent" reading is a lower bound on how much they share.
- **Each site alone against the rulings:** AFL wrong on 447 of 659 (r-14), AFG on 199 of 520 (r-15). These are contested rows, so they are not error rates for the catalog.

**The chapter an episode ends on**
- **Too few to judge.** No episode has both the AFG chart and the MangaUpdates (MU) pin beside a research anchor (2 have both with none, r-9). The same holds for AFG chart against AFG continua (52 with none, r-10) and for MU against continua (r-17).
- **Why, reasoned.** MU and continua anchors are written only where research holds no anchor, so they never meet a settled value.
- **The AFG chart alone** differs from research on 116 of 807 episodes (r-11).
- **The settled values are not independent of the sites.** Research notes name Fandom or a wiki on 4,186 of 4,819 anchors, Wikipedia on 2,291, AFG 478, MAL 143, MU 62, ListFist 57, AFL 27 (r-12). These are word matches, so upper bounds. Research that names AFG agrees with the AFG chart 86% of the time, and research that does not name it 85% (r-13). Naming AFG did not pull research toward it.
- **Fandom and Wikipedia episode lists are not staged** (r-30). A Fandom or Wikipedia pair cannot be counted from our data.

**What the sites say of their own data** (`says.jsonl`)
- **AFL:** "Community created filler lists" (r-18). Its contact form, the only correction route, says "Submissions for this form are closed." (r-19)
- **AFG names no source.** Its staged pages carry one author's byline, dated January 1, 2025 for Naruto Shippuden and Boruto and September 4, 2026 for One Piece (r-22). There is no about page at the address I guessed (404, r-31). Its home page rewords AFL's sentence by sentence (r-20 against r-21, reasoned). That is a trace of copying in the site's wording, not shown for its data; the type counts above argue against copied data.
- **Fandom:** Narutopedia says "The Narutopedia is not concerned with what is and is not canon." (r-25). It asks for a reference where the medium is not labeled (r-26). The One Piece Wiki says its first article was made "using content copied over from Wikipedia" (r-27).
- **Wikipedia:** plot summaries "may be sourced from the works themselves" (r-28).
- **MangaUpdates:** information is submitted by users (r-29).
- **ListFist:** the conversion page research cites names no source (r-24).

**Pages that did not return content.** None refused me with a block, a login or a challenge.
- **My wrong addresses:** `https://www.mangaupdates.com/about` and `/faq` (404). The MU home page then linked `/site/aboutus` and `/site/faq`, which I read.
- **No about page:** `https://www.animefillerguide.com/about/` (404). The page before it was `https://www.animefillerguide.com/`.
- **Pages that do not exist** (returned 200 with `missingtitle`): Fandom `Narutopedia:Canon_Policy` and `One_Piece_Wiki:Canon`. I then found the real title through `Template:RulesIndex`.
- **Not in the saved page:** MU's FAQ answer on fixing wrong data. Only the question list is in the static page.

Pages used: Fandom 6 of 12; AFL 2, AFG 2, ListFist 2, MU 4, Wikipedia 1.

1. Answer: the stored data shows no copying on episode type (26 of 340 rows shared, 22 of 147 without Boruto); no chapter pair can be counted; the sites' own pages show AFG rewording AFL's text and the One Piece Wiki starting from Wikipedia.
2. Strongest: AFL against AFG on ruled types gives 26 shared mistakes against 161 only-AFL and 112 only-AFG (r-3, with r-6 for Boruto left out).
3. Strongest: the rulings were drawn largely where the sites split (67 reasons name AFL, 53 AFG, 33 both), so agreeing mistakes are under-sampled (r-16).
4. Strongest: research notes name Fandom or a wiki on 4,186 of 4,819 anchors, so a Fandom-against-research comparison would not be independent (r-12); naming AFG does not change agreement with AFG (r-13).
5. Not settled: Fandom, Wikipedia episode-list and ListFist pairs, because none are staged (r-30); staging them or a sampled read would settle it. rowcheck rejects q 12; raising its range would.
6. Not reached: AFG's about page (before `https://www.animefillerguide.com/`, 404 at `https://www.animefillerguide.com/about/`). MU's FAQ answer bodies are not in the static page.
7. Surprised me: AFG's home page is a sentence-by-sentence rewording of AFL's (r-20, r-21), and on Boruto AFG calls filler what AFL calls anime-only-canon (r-23).
8. Tool calls: 44.
9. rowcheck's last two lines: `31 rows: 0 code, 1 doc, 19 data, 11 web; 0 web unproven (read by the fetcher alone)` / `31 failing`, all on q 12. The q-11 copy ends `ok`.
10. Files, in `/private/tmp/claude-501/s/012847902297/scratchpad/q12/restates/`:
    - `rows.jsonl`, `pairs.jsonl`, `says.jsonl`
    - `scripts/`: `pairs.py`, `reasons.py`, `afg_text.py`, `text.py`, `rows_data.py`, `rows_web.py`
    - `data/`: `pairs.txt`, `reasons.txt`, `afg_html_text.txt` and the query output
    - `downloads/` (11 pages kept: the 2 not-found Fandom replies plus 9 read; the 404s saved nothing), `rowcheck-q11/rows.jsonl`