I gave all 83 claims a verdict: 73 hold, 7 need correcting, 1 is wrong, and 2 I could not reach. One claim would mislead a reader badly: b-65 says nothing of library or reader management is built, and part of it is. `verdictcheck` ends in `ok`.

These are the rows that are not confirmed, ranked by how much damage they would do if believed:

| id | verdict | what the source says |
|---|---|---|
| b-65 | wrong | Library and reader management is partly built, not absent. `src/App.tsx:46` routes `/library` to the Library page. `src/components/library/` holds the library views and the reader and series forms. Migration `20251217070232` creates the `anime_progress` and `manga_reader_sites` tables, each limited to the user's own rows. This bears directly on AniList's ban on use in list or tracker services (b-16). |
| i-12 | corrected | The detail page's rank does count staged series, but only those more popular than the series shown. In the live data, 291 of 341 public series have between 1 and 32 staged series counted above them. None has all 34. |
| l-50 | corrected | The "most likely Lovable" inference rests on more than access. My Lovable project was also seen receiving every push of 2026-12-08 as "Pushed from GitHub" (l-8). It is still true that the Lovable docs I read describe no way for a synced push to deploy functions. |
| k-59 | corrected | The 1.5 s spacing in konomi's AniList pull is a pace of about 40 a minute. But the pull makes at most 10 requests (`SERIES_LIMIT 500 / PER_PAGE 50`), so as set it cannot go past 30 in a minute. |
| b-32 | corrected | AFL's footer links Home, Privacy Policy and Changelog. Contact is in the header, not the footer. The rest holds: there is no terms page, and the policy says nothing on automated reading. |
| b-48 | corrected | MangaDex's ban is a temporary IP ban (a 403, duration not documented). If the client still keeps sending, MangaDex stops replying to that IP for a while. |
| b-34 | corrected | AFG's clause (c) covers one of the four uses it defines when that use has no signal (here `ai-input`). It does not cover any use it fails to name. A non-AI catalog is outside all four uses, so the file says nothing about it. The claim's conclusion stands, but by a different reading. |
| b-31 | corrected | AFL's disallow list is Drupal's standard set: core folders, install and text files, admin, comment reply, node add, search and user paths. It is wider than just "admin, search and user". The 10 s crawl delay and the absence of a `/shows/` rule both hold. |
| b-42, k-52 | could not reach | Both rest on `scripts/ingest/lib/mangaupdates.ts`. Your brief says the privacy hook refused a read of that file, so I did not read it. I don't have the hook's own words. |

- **Counts:** 73 confirmed, 7 corrected, 1 wrong, 2 could not reach. Two confirmed rows lean partly on `mangaupdates.ts`, which I did not read:
  - b-43: the "under one request a second" half assumes the MangaDex bridge sends one request.
  - k-51: my timeout search skipped that file.
- **verdictcheck's last two lines:** `83 claims: 73 confirmed, 7 corrected, 2 could not reach, 1 wrong` and `ok`.
- **Tool calls:** 40.
- **Read for yourself first:** b-65, then i-12 and l-50.
- **Noticed beside the claims:**
  - **Contact address printed:** my read of `http.ts` and `wikipedia.ts` printed the contact address into my own tool output. It went nowhere else and is written as `<contact address>` in my verdicts.
  - **Wrong column name:** i-35's source column is `synopsis_html`, not `synopsis`.
  - **POST to AniList:** I sent one POST to AniList's GraphQL endpoint to re-measure b-20. A GET returns 404 with no rate headers.

Files are in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/c3/`:
- `verdicts.jsonl`
- `scripts/count.py`
- `scripts/find.py`
- `scripts/write_verdicts.py`
- `data/`
- `downloads/`