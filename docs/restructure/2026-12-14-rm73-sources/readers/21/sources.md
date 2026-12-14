# Sources, worker 21 (MADB contents to chapter lists), read 2026-12-14

## MADB
- SPARQL endpoint `https://mediag.bunka.go.jp/sparql`, POST, `Accept: application/sparql-results+json`, curl's default client name, 3 s sleep after each call (`scripts/run.sh`). 14 queries were sent, all returned HTTP 200 in under 2 s, and none was refused. Each query and its result are in `queries/q01..q12*`.
- Query documentation: https://mediag.bunka.go.jp/madb_lab/lod/howto (query 2, the contents through `schema:hasPart`; the 60 s limit; the note that the same IP may be blocked for rapid calls).
- Credit line, per the terms page cited in report 03: 出典：文化庁「MADB Lab」.
- Dataset repository: https://github.com/mediaarts-db/dataset (README saved as `queries/gh_readme.md`). The releases came from https://api.github.com/repos/mediaarts-db/dataset/releases (saved as `queries/gh_releases.json`).
- Dumps used (in `dump/`, release 1.2.22 of 2026-11-20):
  - `metadata102_json_1.2.22.zip`: 7,679,689 bytes, sha256 e9d805a5…177d, unpacks to 218,343,283 bytes.
  - `metadata102_ttl_1.2.22.zip`: 7,232,492 bytes.
  - `metadata106_json_1.2.22.zip`: 2,250,761 bytes.
  - All three were read only with `python3 -I`, by my scripts.

## Independent lists
- ja.wikipedia (API `action=parse`, wikitext), saved in `wiki/`. Only volume titles are listed, with no chapter titles.
  - NARUTO -ナルト-
  - 史上最強の弟子ケンイチ
  - コブラ (漫画)
- en.wikipedia chapter lists (API wikitext), saved as `wiki/en_1..4.json` and parsed to `wiki/naruto_en_list.csv` and `wiki/kenichi_en_list.csv`:
  - List of Naruto chapters (Part I)
  - (Part II, volumes 28–48)
  - (Part II, volumes 49–72)
  - List of Kenichi: The Mightiest Disciple chapters
  - These lists have chapter numbers and Japanese titles. The Japanese titles are wrong in places (see `claims.csv`).
- NDL Search (independent of the magazine records; this is the volumes' own contents):
  - OpenSearch `https://ndlsearch.ndl.go.jp/api/opensearch?title=史上最強の弟子ケンイチ` (`ndl/kenichi_os.xml`).
  - Record pages for Kenichi vols 46, 49, 52, 55 and 58 carry 目次 with BATTLE numbers.
  - Vols 15 and 26 carry no contents (`ndl/v*.html`).

## Refused or not reached
- Nothing refused.
- Not reached: a numbered list of Cobra's chapters with titles. None was found. ja.wikipedia has the 18 volume titles only, and Cobra's chapters carry no number in the magazine.

## Scripts (mine, in `scripts/`)
- `run.sh`: one query, then a 3 s sleep.
- `analyze.py`: builds the per-series CSV and its flags.
- `enlist.py`: parses the en.wikipedia lists.
- `check.py`: the 20-point check and the whole-run title alignment.
- `stats.py`: pure-order and derived agreement over the whole run.
- `summary.py`: break counts.
- `cobra_vols.py`: matches the Cobra volume titles.
- `dump_scan.py`: scans the dump for contents.
