// every staged MANGA-type node whose status is CANCELLED, in any ingest_anilist_media row (edges or the row itself)
import { readFileSync } from 'node:fs'
const D = process.argv[2]
const rd = (f) => readFileSync(`${D}/${f}`, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse)
const media = rd('media.jsonl'), series = rd('series.jsonl'), comps = rd('components.jsonl'), woe = rd('woe.jsonl'), rwe = rd('rwe.jsonl')
const ownerOfRow = new Map()
for (const s of series) if (s.anilist_id != null) ownerOfRow.set(s.anilist_id, s.id + ' (head)')
for (const c of comps) if (!ownerOfRow.has(c.anilist_id)) ownerOfRow.set(c.anilist_id, c.series_id + ' (component)')
const nodes = new Map()
for (const m of media) {
  for (const e of m.rel?.edges ?? []) if (e.node?.type === 'MANGA' && e.node.status === 'CANCELLED') {
    const k = e.node.id; if (!nodes.has(k)) nodes.set(k, { id: k, title: e.node.title?.romaji, format: e.node.format, in: [] })
    nodes.get(k).in.push({ row: m.anilist_id, row_owner: ownerOfRow.get(m.anilist_id) ?? 'no series', rel: e.relationType, fetched: m.fetched_at })
  }
  if ((m.type === 'MANGA' || ['MANGA', 'NOVEL', 'ONE_SHOT'].includes(m.format)) && m.status === 'CANCELLED') console.log('SELF ROW CANCELLED', m.anilist_id)
}
for (const n of nodes.values()) {
  const ss = series.filter((s) => s.manga_anilist_id === n.id)
  const w = woe.filter((x) => x.anilist_id === n.id), r = rwe.filter((x) => x.anilist_id === n.id)
  console.log(JSON.stringify({ node: n.id, title: n.title, format: n.format, series_attached: ss.map((s) => ({ id: s.id, stored: s.manga_status, afl_slug: s.afl_slug, comps: comps.filter((c) => c.series_id === s.id).map((c) => [c.anilist_id, c.episode_start]), head: s.anilist_id })), watch_order: w.map((x) => x.series_id + ':' + x.relation), related_ids: r.length, in: n.in }))
}
console.log('CANCELLED nodes', nodes.size)
