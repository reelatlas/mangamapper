# IBM Plex Sans SC and TC

The Chinese members of the app's IBM Plex family, hosted with the app because Google Fonts does not serve them
(RM59, my yes of 2026-12-10). Each file is IBM's own, from github.com/IBM/plex at its release tag, its git blob hash
checked against GitHub's on download:

| file | release tag | bytes | git blob |
|---|---|---|---|
| IBMPlexSansSC-Regular.woff2 | @ibm/plex-sans-sc@1.1.0 | 3,813,972 | 67da9922c3ccec0ee5cf6f64e157b2a20be1e7e9 |
| IBMPlexSansSC-SemiBold.woff2 | @ibm/plex-sans-sc@1.1.0 | 4,020,292 | 236ed3d80bcf917d9aca1347bde00b54ca926670 |
| IBMPlexSansTC-Regular.woff2 | @ibm/plex-sans-tc@1.1.1 | 2,496,872 | a4970b96606a1fad433341a95ba48a7a5972f403 |
| IBMPlexSansTC-SemiBold.woff2 | @ibm/plex-sans-tc@1.1.1 | 2,638,892 | 46e8122c371292e4a2fde810ba5368a17433c6e9 |

Licensed under the SIL Open Font License 1.1 (`LICENSE.txt`, the packages' own, the same text for both). A file loads
only when text marked Chinese (`:lang(zh-Hans)`, `:lang(zh-Hant)`, src/index.css) is drawn.
