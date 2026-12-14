# Sources opened (worker 19, 2026-12-14)

All fetched by curl with its default client name, or by read-only `gh api` / `gh search` calls. Fetch log: `pages/_fetchlog.txt`. Nothing refused.

## Read in the brief
- /Users/sean/Projects/mangamapper/docs/restructure/2026-12-14-rm73-sources/reports/04-scan-readers.md: the first pass and its refusals (read only).

## Tachimanga
- https://tachimanga.app/help/guides/extensions_guide.html (200, 51 KB): a copy of the old Tachiyomi "write an extension" guide; links go to tachiyomiorg/extensions-lib and tachiyomiorg/extensions. Names no extension repo of its own. `pages/tachimanga_ext_guide.html`, `.txt`
- https://tachimanga.app/help/guides/repositories.html (200): "Extension repositories are where you can get third-party extension files (.jar)"; the URL "usually ends with index.pb". `pages/tachimanga_repositories.*`
- `gh api users/tachimanga/repos` (orgs/tachimanga is 404; tachimanga is a user): Flutter libs, a Tachidesk-Server fork (MPL-2.0), no extensions repo. `pages/gh_tachimanga_repos.tsv`

## Keiyoushi index (branch `repo`, commit f08ee4344192d76d33d2eeb48da35867db98bb82, 2026-12-14T02:58Z)
- https://raw.githubusercontent.com/keiyoushi/extensions/repo/index.min.json (765 bytes): a stub with two entries, "Outdated App" and "Update to Mihon 0.20.1+". Last changed 2026-08-13 in "Reinitialize release-based extensions repo".
- `gh api repos/keiyoushi/extensions/contents?ref=repo`: README.md, index.html, index.json (1.79 MB), index.min.json, index.pb (128 KB), release-assets.json, repo.json, icon/.
- .../README.md: the repo URL to add is https://github.com/keiyoushi/extensions/raw/repo/index.pb
- .../repo.json: `index_v2` = index.pb; signing key fingerprint.
- .../index.json: the full readable index, 1728 extensions and 2838 sources; APK/JAR files are GitHub release assets. `pages/keiyoushi_index.json`
- .../release-assets.json: package to hash map.

## Keiyoushi source (keiyoushi/extensions-source, main, commit b33ebd8cff0d5440163423af8fc7cec31258e18d, 2026-12-14T02:55Z)
- `gh api repos/keiyoushi/extensions-source`: Apache-2.0, created 2024-01-08T22:47Z, 4985 stars.
- https://codeload.github.com/keiyoushi/extensions-source/tar.gz/b33ebd8… (200, 89 MB): the whole tree at that commit, unpacked without images into `pages/src_tar/`. Never built or run; read with grep and `python3 -I`. Files read, all under that commit:
  - README.md, LICENSE, CONTRIBUTING.md (the WebView/challenge sections are only named)
  - src/*/*/build.gradle.kts (all 1728, for `theme =`)
  - the named sites: src/en/mangakatana, src/all/mangadex, src/all/mangafire, src/en/weebcentral, src/en/comix, src/all/mangadotnet, src/en/atsumaru, src/all/mangaball, src/en/mangapill, src/en/mangahubio, src/en/mangago, src/en/mangatown, src/en/mangafox, src/en/mangafreak, src/all/cubari, src/ja/rawkuma, src/ja/kisslove, src/ja/klmanga, src/ja/senmanga, src/ja/nicomanga, src/ja/rawdevartart, src/ja/rawotaku
  - themes: lib-multisrc/madara, mangathemesia, mangahub, natsuid, zing, rawspa, mangareader
- `gh api repos/keiyoushi/extensions-source/issues/14260`: "Removed Extensions (Legal / Maintenance Reasons)", last edited 2026-11-12. `pages/issue_14260.json`
- `gh api search/issues q=repo:keiyoushi/extensions-source DMCA`: 45 hits, among them 8798 "LunarrScan (PT): Shutdown for DMCA" and 7349 "Tsuki Mangás - Death Source for DMCA". `pages/search_issues_dmca.tsv`
- `gh api search/commits` (DMCA: 0 hits). `pages/search_commits_*.tsv`

## Keiyoushi website source (keiyoushi/keiyoushi.github.io, commit dcc5872f5082c04528985819568ba44edcb010dd)
- codeload tarball (740 KB) in `pages/site_tar/`. Read: website/docs/faq/general.md (it has nothing on takedowns) and docs/guides/troubleshooting/http-errors.md.

## Predecessors and kin
- `gh api repos/tachiyomiorg/extensions`: archived, last push 2024-01-08T22:40Z. https://raw.githubusercontent.com/tachiyomiorg/extensions/main/README.md: no shutdown notice.
- `gh api repos/tachiyomiorg/tachiyomi`: 404. tachiyomiorg/extensions-lib: archived.
- `gh api repos/mihonapp/mihon` and its README (disclaimer line 65).
- `gh search repos "tachiyomi extensions" --sort stars`: `pages/gh_search_repos.txt`
- `gh api repos/yuzono/tachiyomi-extensions` and its README: Komikku's repo, merges Keiyoushi every 6 hours, index at yuzono/manga-repo.
- `gh api repos/timschneeb/tachiyomi-extensions-archive` and its README: "This archive repository was DMCA'd and has been erased."
