// Ranks the research classes and checks rows.jsonl. Usage: node rank.mjs <outDir>
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const [, , OUT] = process.argv
const keys = ['series_id', 'title', 'source_type', 'anilist_total', 'mu_figure', 'stored_total', 'our_highest_chapter', 'positions', 'class', 'why', 'ratio', 'visibility', 'popularity', 'open_flag', 'evidence']
const lines = readFileSync(join(OUT, 'rows.jsonl'), 'utf8').split('\n').filter(Boolean)
let bad = 0
const rows = lines.map((l, i) => {
  let r
  try { r = JSON.parse(l) } catch (e) { bad++; console.log('line', i + 1, 'does not parse'); return null }
  const miss = keys.filter((k) => !(k in r))
  if (miss.length) { bad++; console.log('line', i + 1, 'misses', miss.join(',')) }
  return r
}).filter(Boolean)
console.log(`rows.jsonl: ${lines.length} lines, ${rows.length} parse, ${bad} faults, every line checked for ${keys.length} keys`)
const cnt = {}
for (const r of rows) cnt[r.class] = (cnt[r.class] ?? 0) + 1
console.log(cnt)
// rank: visible first; AniList-higher before MU-higher; then the relative excess weighted by popularity
const score = (r) => {
  const T = r.stored_total, M = r.mu_figure
  const over = T > M ? (T - M) / M : 0
  return [r.visibility === 'public' ? 1 : 0, T > M ? 1 : 0, over * (r.popularity ?? 0), r.popularity ?? 0]
}
const cmp = (a, b) => { const x = score(a), y = score(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i] - x[i]; return 0 }
const research = rows.filter((r) => ['ratio', 'off_by_small', 'unexplained'].includes(r.class)).sort(cmp)
const txt = research.map((r, i) => `${i + 1}. ${r.series_id} | AL/stored ${r.stored_total} | MU ${r.mu_figure} | ours to ${r.our_highest_chapter ?? '-'} (${r.positions}) | ${r.class} | pop ${r.popularity} | ${r.visibility} | flag ${r.open_flag ?? '-'}`)
writeFileSync(join(OUT, 'research_ranked.txt'), txt.join('\n') + '\n')
console.log(txt.join('\n'))
for (const c of ['ruled', 'scoped', 'shared_manga', 'mu_not_a_total', 'our_positions_decide']) console.log(c, rows.filter((r) => r.class === c).map((r) => `${r.series_id} ${r.stored_total}/${r.mu_figure}`).join('; '))
