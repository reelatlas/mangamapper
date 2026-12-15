// compare stored series.manga_status with the staged manga node(s) through MANGA_STATUS_MAP (copied from source-kinds.ts:229)
import { readFileSync, writeFileSync } from 'node:fs'
const D = process.argv[2]
const rd = (f) => readFileSync(`${D}/${f}`, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse)
const MAP = { RELEASING: 'publishing', FINISHED: 'finished', HIATUS: 'hiatus', NOT_YET_RELEASED: 'publishing', CANCELLED: 'finished' }
const of = (n) => (n ? MAP[n.status ?? ''] ?? 'publishing' : 'none')
const series = rd('series.jsonl'), media = rd('media.jsonl')
const byId = new Map(media.map((m) => [m.anilist_id, m]))
// every copy of every manga node: in relation edges of any staged row, or the node staged as its own row
const copies = new Map()
for (const m of media) for (const e of m.rel?.edges ?? []) if (e.node?.type === 'MANGA') {
  if (!copies.has(e.node.id)) copies.set(e.node.id, [])
  copies.get(e.node.id).push({ table: 'ingest_anilist_media', in_row: m.anilist_id, relationType: e.relationType, status: e.node.status, chapters: e.node.chapters, volumes: e.node.volumes, staged_at: m.fetched_at, changed_at: m.changed_at, resolved_at: m.resolved_at, hash_resolved: m.resolved_hash === m.content_hash })
}
for (const m of media) if (copies.has(m.anilist_id) || m.format === 'MANGA' || m.format === 'NOVEL' || m.format === 'ONE_SHOT') {
  if (!copies.has(m.anilist_id)) copies.set(m.anilist_id, [])
  copies.get(m.anilist_id).push({ table: 'ingest_anilist_media', in_row: m.anilist_id, relationType: 'SELF', status: m.status, chapters: m.chapters, volumes: m.volumes, staged_at: m.fetched_at })
}
const out = [], all = []
for (const s of series) {
  if (s.manga_anilist_id == null) continue
  const head = byId.get(s.anilist_id)
  const headNode = head?.rel?.edges?.find((e) => e.node?.id === s.manga_anilist_id)?.node ?? null
  const cs = copies.get(s.manga_anilist_id) ?? []
  const today = headNode ? of(headNode) : null
  const statuses = [...new Set(cs.map((c) => of(c)))]
  const row = { series_id: s.id, title: s.title, anilist_id: s.anilist_id, manga_anilist_id: s.manga_anilist_id, stored: s.manga_status, head_staged: !!head, head_source: head?.source, head_node_status: headNode?.status ?? null, head_fetched_at: head?.fetched_at, head_resolved_at: head?.resolved_at, head_hash_resolved: head ? head.resolved_hash === head.content_hash : null, would_store_today: today, copy_statuses: statuses, stored_updated_at: s.updated_at, afl_slug: s.afl_slug, visibility: s.visibility, total_chapters: s.total_chapters, total_volumes: s.total_volumes, head_node_chapters: headNode?.chapters ?? null, head_node_volumes: headNode?.volumes ?? null, staged_copies: cs }
  all.push(row)
  if ((today != null && today !== s.manga_status) || statuses.some((x) => x !== s.manga_status)) out.push(row)
}
writeFileSync(`${D}/../data/diff.json`, JSON.stringify(out, null, 1))
console.log('series with manga id', all.length, 'differ', out.length, 'no head node', all.filter((r) => !r.head_node_status).length)
for (const r of out) console.log([r.series_id, r.stored, 'head:' + r.head_node_status + '->' + r.would_store_today, 'copies:' + r.copy_statuses.join('/'), 'n=' + r.staged_copies.length, 'upd ' + r.stored_updated_at?.slice(0, 10), 'headfetch ' + r.head_fetched_at?.slice(0, 10), 'resolved ' + r.head_resolved_at?.slice(0, 10), 'hashok ' + r.head_hash_resolved, 'slug ' + r.afl_slug, 'ch ' + r.total_chapters + '/' + r.head_node_chapters, 'vol ' + r.total_volumes + '/' + r.head_node_volumes].join(' | '))
