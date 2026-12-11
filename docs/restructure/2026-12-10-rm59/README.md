# RM59: every series carries its romanized title and both origins

The dry run of 2026-12-10, read-only: `dryrun.json` is what each public series would get, read from the AniList
records the import already keeps (`ingest_anilist_media.raw`: `title.romaji`, `countryOfOrigin`, and the
`countryOfOrigin` of the related-works node the series' `manga_anilist_id` names). Nothing was written.

- 341 of 341 have a romanized title; 183 differ from the English and would show in the subtext.
- The anime's country: JP 341.
- The source's country: JP 254, KR 2 (The God of High School, Solo Leveling), none 85 (38 originals, 33 light
  novels, 9 visual novels, 3 games, 1 webtoon, 1 manga with no record linked): left empty, shown as unknown.
- The romaji typed by hand for RM56's page agree with AniList's on 91 of 99.
- The proposed fields, put to me: `series.title_romanized` (the title in Latin letters: romaji for Japanese,
  pinyin for Chinese), `series.origin_country` and `series.source_origin_country` (ISO 3166-1 alpha-2 codes).
- The way in: the Supabase CLI, signed in and linked to `ysjnqbnbtftjdepovpkt`, every migration applied (read
  with `supabase migration list --remote`, 2026-12-10); the functions deploy with the push to main (runbook).
