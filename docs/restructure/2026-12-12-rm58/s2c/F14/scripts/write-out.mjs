// writes rows.jsonl and cancelled.jsonl from data/diff.json (compare.mjs) and the code reading recorded in the report
import { readFileSync, writeFileSync } from 'node:fs'
const D = process.argv[2]
const diff = JSON.parse(readFileSync(`${D}/data/diff.json`, 'utf8'))
const CODE = "anilist-refresh.ts:32-33 resolveInputsOf sends this series to mode 'volatile'; refresh-anilist.ts edge calls refreshStitchedVolatile (anilist-refresh.ts:105), whose series update (resolve.ts:259-273 (the .update at 261)) has no manga_status/total_chapters/total_volumes, then stampResolved (resolve.ts:275) sets resolved_hash = content_hash so the debt reads paid"
const why = {
  'witch-watch': 'seeded series, afl_slug null, one ranged component',
  'the-summer-hikaru-died': 'seeded series, afl_slug null, one ranged component',
  'in-the-clear-moonlit-dusk': 'seeded series, afl_slug null, one ranged component',
  'sakamoto-days': 'seeded series, afl_slug null, two ranged components',
  'high-school-of-the-dead': 'stitched: two ranged components (8074 ep1, 9515 ep13); refresh-afl resolveSeries takes the stitched branch (resolve.ts:546-580: episodes + updated_at only)',
  'seraph-of-the-end-vampire-reign': 'stitched: two ranged components (20829 ep1, 20993 ep13); refresh-afl resolveSeries takes the stitched branch (resolve.ts:546-580)',
}
const lines = diff.map((r) => JSON.stringify({
  series_id: r.series_id, title: r.title, stored: r.stored,
  staged_copies: r.staged_copies.map((c) => ({ table: c.table, status: c.status, staged_at: c.staged_at, in_row: c.in_row, row_is_writer_input: c.in_row === r.anilist_id, row_changed_at: c.changed_at ?? null, row_resolved_at: c.resolved_at ?? null, chapters: c.chapters, volumes: c.volumes })),
  would_store_today: r.would_store_today,
  would_store_if_cancelled_discontinued: r.head_node_status === 'CANCELLED' ? 'discontinued' : r.would_store_today,
  stored_updated_at: r.stored_updated_at,
  cause: `found: ${why[r.series_id]} -> ${CODE}. Only aggregate (chain.ts:256) / rekeySeries (chain.ts:168) via the event scripts seed.ts, stitch.ts, reconcile-structure.ts would rewrite it; none runs on a cron. Inferred: the stored value is the mint-time read (series_ledger created ${r.series_id === 'high-school-of-the-dead' ? '2026-09-03' : '2026-09-05'}).`,
  evidence: `computed (scripts/compare.mjs over data/series.jsonl + data/media.jsonl): head row ${r.anilist_id} node ${r.manga_anilist_id} status ${r.head_node_status}, head resolved_at ${r.head_resolved_at}, resolved_hash==content_hash ${r.head_hash_resolved}; read: code lines cited in cause; stored total_chapters ${r.total_chapters} vs staged ${r.head_node_chapters}, total_volumes ${r.total_volumes} vs staged ${r.head_node_volumes}`,
}))
writeFileSync(`${D}/rows.jsonl`, lines.join('\n') + '\n')
const noWriterLN = (id, sid) => `no writer: ${sid} is light_novel with manga_anilist_id null, stored 'none'; the node is an ALTERNATIVE edge, which pickMangaNode (source-relations.ts:104-106) never picks (ADAPTATION + format MANGA only), and chain.ts:199 drops the manga for a novel source without a MANGA_LINK_OVERRIDES entry`
const c = [
  { table: 'ingest_anilist_media (edge in row 8074)', manga_anilist_id: 30669, belongs_to: 'series high-school-of-the-dead (attached manga; head 8074, ADAPTATION)', stored_manga_status: 'publishing', writer_that_would_move_it: 'no scheduled writer: mode volatile (anilist-refresh.ts:32-33) -> refreshStitchedVolatile writes no manga_status; refresh-afl resolveSeries takes the stitched branch (resolve.ts:546-580). Only a manual stitch.ts / reconcile-structure.ts run (aggregate chain.ts:256 + rekeySeries chain.ts:168) would store discontinued. Even a mode-afl series would wait: the map is not in aniListHash (anilist.ts:182-188), so a map change makes no resolve debt', next_run: 'none scheduled (the stitcher is an event trigger, runbook.md:47-48)', evidence: 'computed: scripts/cancelled.mjs; read: code lines cited' },
  { table: 'ingest_anilist_media (edge in row 116589)', manga_anilist_id: 101606, belongs_to: 'no series attaches it; edge of 86-eighty-six head (ALTERNATIVE)', stored_manga_status: "86-eighty-six: 'none'", writer_that_would_move_it: noWriterLN(101606, '86-eighty-six'), next_run: 'n/a', evidence: 'computed: scripts/cancelled.mjs' },
  { table: 'ingest_anilist_media (edge in row 131586)', manga_anilist_id: 128949, belongs_to: 'no series attaches it; edge of an 86-eighty-six component (ALTERNATIVE)', stored_manga_status: "86-eighty-six: 'none'", writer_that_would_move_it: noWriterLN(128949, '86-eighty-six'), next_run: 'n/a', evidence: 'computed: scripts/cancelled.mjs' },
  { table: 'ingest_anilist_media (edges in rows 20920, 101167)', manga_anilist_id: 85161, belongs_to: 'no series attaches it; edge of is-it-wrong-to-try-to-pick-up-girls-in-a-dungeon head and a component (ALTERNATIVE)', stored_manga_status: "'none'", writer_that_would_move_it: noWriterLN(85161, 'is-it-wrong-to-try-to-pick-up-girls-in-a-dungeon'), next_run: 'n/a', evidence: 'computed: scripts/cancelled.mjs' },
  { table: 'ingest_anilist_media (edge in row 19815)', manga_anilist_id: 78397, belongs_to: 'no series attaches it; edge of no-game-no-life head (ALTERNATIVE)', stored_manga_status: "'none'", writer_that_would_move_it: noWriterLN(78397, 'no-game-no-life'), next_run: 'n/a', evidence: 'computed: scripts/cancelled.mjs' },
]
writeFileSync(`${D}/cancelled.jsonl`, c.map((x) => JSON.stringify(x)).join('\n') + '\n')
