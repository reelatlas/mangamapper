// Sorts finished/discontinued series whose total_chapters and latest_known_chapters disagree.
// Usage: node sort.mjs <dataDir> <chapterSpacesTs> <outDir>
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [, , D, CS, OUT] = process.argv
const jl = (f) => readFileSync(join(D, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))

const series = jl('series.jsonl')
const scopes = jl('scopes.jsonl')
const anchors = jl('anchors.jsonl')
const flags = jl('flags_open.jsonl')
const mu = jl('mu.jsonl')
const media = new Map()
for (const l of readFileSync(join(D, 'al_media.jsonl'), 'utf8').split('\n')) {
  if (!l) continue
  const r = JSON.parse(l)
  media.set(r.anilist_id, r.raw)
}
const ruled = new Map()
for (const m of readFileSync(CS, 'utf8').matchAll(/seriesId: '([^']+)',\s*ruleId: '[^']+',\s*value: \{\s*chapters: (\d+)/g)) ruled.set(m[1], Number(m[2]))

const scopeBy = new Map(scopes.map((s) => [s.series_id, s]))
const muBy = new Map(mu.map((m) => [m.manga_anilist_id, m]))
const anc = new Map()
for (const a of anchors) {
  const o = anc.get(a.series_id) ?? { max: null, n: 0 }
  o.n++
  const c = Number(a.chapter)
  if (Number.isFinite(c) && (o.max == null || c > o.max)) o.max = c
  anc.set(a.series_id, o)
}
const byManga = new Map()
for (const s of series) if (s.manga_anilist_id != null) byManga.set(s.manga_anilist_id, [...(byManga.get(s.manga_anilist_id) ?? []), s.id])
const flagsBy = new Map()
for (const f of flags) flagsBy.set(f.series_key, [...(flagsBy.get(f.series_key) ?? []), f])

const vbMax = new Map()
for (const v of jl('volume_boundaries.jsonl')) { const e = Number(v.chapter_end); if (Number.isFinite(e) && e > 0 && e > (vbMax.get(v.manga_anilist_id) ?? 0)) vbMax.set(v.manga_anilist_id, e) }
const sameEd = (x, count, floor) => { if (!x || x <= 0 || x >= 10000) return null; if (count != null && x < count * 0.8) return null; if (floor > 0 && x < floor) return null; return x }
const statusCount = (st) => { const m = /(\d+)\s+Chapters?\b/i.exec(st ?? ''); return m ? Number(m[1]) : null }
const covMax = (mr) => { const t = `${mr?.anime?.start ?? ''} ${mr?.anime?.end ?? ''}`; const n = [...t.matchAll(/Chap(?:ter)?\.?\s*(\d+)/gi)].map((m) => Number(m[1])).filter((x) => x > 0 && x < 10000); return n.length ? Math.max(...n) : null }
const provenance = (mr, T, anchorFloor, tableFloor, M) => {
  if (!mr) return { src: 'no staged row', value: null }
  const rel = sameEd(mr.latest_chapter, T, anchorFloor)
  const stc = rel == null ? sameEd(statusCount(mr.status), T, anchorFloor) : null
  const raw = rel ?? stc
  const cov = covMax(mr) ?? 0
  const floor = Math.max(cov, tableFloor)
  const value = raw == null ? (floor > 0 ? floor : null) : Math.max(raw, floor)
  let src
  if (raw != null && value === raw) src = rel != null ? 'release latest_chapter' : 'status-text chapter count'
  else if (value != null && value === cov) src = `MU anime-coverage floor (Chap ${cov})`
  else if (value != null && value === tableFloor) src = `volume-table floor (last bounded chapter ${tableFloor})`
  else src = 'none'
  return { src, value, reproduces: value === M, rel_rejected: mr.latest_chapter != null && rel == null, cov, tableFloor }
}
const node = (s) => {
  const head = media.get(s.anilist_id)
  const e = head?.relations?.edges?.find((x) => x.node?.id === s.manga_anilist_id)
  return e ? e.node : undefined
}

const cand = series.filter((s) => s.manga_anilist_id != null && ['finished', 'discontinued'].includes(s.manga_status) && s.total_chapters != null && s.latest_known_chapters != null && Number(s.total_chapters) !== Number(s.latest_known_chapters))

const rows = []
for (const s of cand) {
  const T = Number(s.total_chapters), M = Number(s.latest_known_chapters)
  const n = node(s)
  const m = muBy.get(s.manga_anilist_id)
  const a = anc.get(s.id) ?? { max: null, n: 0 }
  const sc = scopeBy.get(s.id)
  const fl = flagsBy.get(s.id) ?? []
  const mr = m?.raw
  const ev = []
  const staged = { al_node: n === undefined ? 'head or edge not staged' : { chapters: n.chapters, volumes: n.volumes, status: n.status }, mu: mr ? { latest_chapter: mr.latest_chapter, status: mr.status, completed: mr.completed, title: mr.title } : 'no staged MU row' }
  let cls, why, ratio = null
  const big = Math.max(T, M), small = Math.min(T, M)
  const rr = small > 0 ? big / small : null
  const mult = rr ? [2, 3, 4].find((k) => Math.abs(rr - k) / k <= 0.03) : undefined
  const muVolOnly = mr && typeof mr.status === 'string' && /Volume/i.test(mr.status) && !/Chapter|Ch\b|Chap/i.test(mr.status)
  const muCompletedFalse = mr && mr.completed === false && n && n.status === 'FINISHED'
  const muLow = mr && (mr.latest_chapter == null || Number(mr.latest_chapter) <= 1 || M <= 1) && Math.max(T, a.max ?? 0) >= 10
  const prov = provenance(mr, T, a.max ?? 0, vbMax.get(s.manga_anilist_id) ?? 0, M)
  const isFloor = prov.reproduces && /floor/.test(prov.src)
  const muMismatch = mr && mr.latest_chapter != null && Number(mr.latest_chapter) !== M
  if (ruled.has(s.id)) {
    cls = 'ruled'
    why = `CHAPTER_SPACE_OVERRIDES ${s.id} = ${ruled.get(s.id)}; stored ${T}${ruled.get(s.id) === T ? ' (matches)' : ' (DOES NOT match the ruling)'}`
  } else if (sc && sc.end_chapter != null && Number(sc.end_chapter) === T) {
    cls = 'scoped'
    why = `series_scopes end_chapter ${sc.end_chapter} = stored total; MU ${M} is the whole manga (scope note: ${sc.note})`
  } else if ((byManga.get(s.manga_anilist_id) ?? []).length >= 2) {
    cls = 'shared_manga'
    why = `manga ${s.manga_anilist_id} attached by ${byManga.get(s.manga_anilist_id).join(', ')}`
  } else if (!mr || muLow || muCompletedFalse || isFloor) {
    cls = 'mu_not_a_total'
    why = !mr ? 'no staged ingest_mangaupdates row for this manga id' : isFloor ? `the stored MU figure is a floor, not a total: the ${prov.src} (${prov.rel_rejected ? `the release latest_chapter ${mr.latest_chapter} failed the same-edition band or the anchor floor` : `the floor sits above the accepted release latest_chapter ${mr.latest_chapter}`}, lib/mu-latest.ts:16-24, 55-60)` : muLow ? `MU figure is a release record: staged latest_chapter ${mr.latest_chapter}, stored figure ${M}, against a total of ${T} and positions to ${a.max}` : `staged MU completed=false (status ${JSON.stringify(mr.status)}) while the AniList node is FINISHED`
  } else if (a.max != null && a.max > small) {
    cls = 'our_positions_decide'
    why = `highest mapped chapter ${a.max} > ${T < M ? 'stored total ' + T : 'MU figure ' + M}, so that figure cannot be the total`
  } else if (mult) {
    cls = 'ratio'; ratio = Number(rr.toFixed(3))
    why = `${big} / ${small} = ${rr.toFixed(3)}, within 3% of ${mult}x`
  } else if (big - small >= 1 && big - small <= 3) {
    cls = 'off_by_small'
    why = `differ by ${big - small} (${T > M ? 'AniList higher' : 'MU higher'})`
  } else {
    cls = 'unexplained'
    why = `differ by ${big - small} (${T > M ? 'AniList higher' : 'MU higher'}, ratio ${rr?.toFixed(3)})`
  }
  if (muMismatch && !['ruled','scoped','mu_not_a_total'].includes(cls)) why += `; the staged MU record does not hold the stored figure (its latest_chapter is ${mr.latest_chapter})`
  if (rr && ratio == null) ratio = Number(rr.toFixed(3))
  ev.push('read: series.total_chapters, series.latest_known_chapters, series.manga_status')
  if (mr) ev.push(`read: ingest_mangaupdates.raw latest_chapter=${mr.latest_chapter} status=${JSON.stringify(mr.status)} completed=${mr.completed}`)
  if (n) ev.push(`read: ingest_anilist_media edge node chapters=${n.chapters} volumes=${n.volumes} status=${n.status}`)
  if (muVolOnly) ev.push('read: MU status counts volumes only (no chapter count to fall back on)')
  if (muMismatch) ev.push(`read: MU raw latest_chapter ${mr.latest_chapter} differs from stored latest_known ${M}`)
  ev.push(`computed: scripts/sort.mjs reproduces bestLatestKnown as ${prov.value} from ${prov.src}${prov.reproduces ? ' (matches the stored figure)' : ' (does NOT match the stored figure)'}`)
  rows.push({
    series_id: s.id, title: s.title, source_type: s.source_type,
    anilist_total: n === undefined ? null : n.chapters ?? null, mu_figure: M, stored_total: T,
    our_highest_chapter: a.max, positions: a.n, class: cls, why, ratio,
    visibility: s.visibility, popularity: s.popularity,
    open_flag: fl.length ? fl.map((f) => `${f.id}:${f.kind}`).join(', ') : null,
    evidence: ev.join(' | '),
    _staged: staged, _prov: prov, _mu_raw_latest: mr?.latest_chapter ?? null, _mu_status: mr?.status ?? null, _scope: sc ?? null, _manga: s.manga_anilist_id, _status: s.manga_status,
  })
}
writeFileSync(join(OUT, 'rows_full.jsonl'), rows.map((r) => JSON.stringify(r)).join('\n') + '\n')
const keys = ['series_id', 'title', 'source_type', 'anilist_total', 'mu_figure', 'stored_total', 'our_highest_chapter', 'positions', 'class', 'why', 'ratio', 'visibility', 'popularity', 'open_flag', 'evidence']
writeFileSync(join(OUT, 'rows.jsonl'), rows.map((r) => JSON.stringify(Object.fromEntries(keys.map((k) => [k, r[k]])))).join('\n') + '\n')
const cnt = {}
for (const r of rows) cnt[r.class] = (cnt[r.class] ?? 0) + 1
console.log('series', series.length, 'candidates', cand.length, cnt, 'ruled ids in map', ruled.size)
// ruled ids whose stored total equals MU (not candidates) for reference
console.log('ruled not in candidates:', [...ruled.keys()].filter((id) => !cand.find((c) => c.id === id)).join(' '))
