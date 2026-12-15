// usage: node counts.mjs <datadir>
import { readFileSync } from 'node:fs'
const d = process.argv[2]
const rd = (f) => readFileSync(`${d}/${f}`, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l))
const tally = (rows, f) => { const m = {}; for (const r of rows) { const k = JSON.stringify(f(r)); m[k] = (m[k] || 0) + 1 } return Object.entries(m).sort((a, b) => b[1] - a[1]) }
const s = rd('series.jsonl'), a = rd('anchors.jsonl'), e = rd('ec.jsonl'), w = rd('woe.jsonl')
console.log('series.source_type', tally(s, (r) => r.source_type))
console.log('series.source_relation', tally(s, (r) => r.source_relation))
console.log('type x relation', tally(s, (r) => [r.source_type, r.source_relation]))
console.log('manga_anilist_id set', tally(s, (r) => r.manga_anilist_id != null))
console.log('type x manga attached', tally(s, (r) => [r.source_type, r.manga_anilist_id != null]))
console.log('mapping_mode', tally(s, (r) => r.mapping_mode))
console.log('manga_status', tally(s, (r) => r.manga_status))
console.log('visibility', tally(s, (r) => r.visibility))
console.log('source_origin_country', tally(s, (r) => r.source_origin_country))
console.log('anchors.volume set', tally(a, (r) => r.volume != null))
console.log('anchors.source', tally(a, (r) => r.source))
console.log('anchors.continue_kind', tally(a, (r) => r.continue_kind))
console.log('ec.work', tally(e, (r) => r.work))
console.log('ec.volume set', tally(e, (r) => r.volume != null))
console.log('ec.source_kind', tally(e, (r) => r.source_kind))
console.log('ec.work x volume set x chapter set', tally(e, (r) => [r.work, r.volume != null, r.chapter != null]))
console.log('woe.kind', tally(w, (r) => r.kind))
console.log('woe.relation', tally(w, (r) => r.relation))
