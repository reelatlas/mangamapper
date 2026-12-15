// usage: node odd.mjs <datadir>  -> prints JSON lines, one series that does not fit the simple case
import { readFileSync } from 'node:fs'
const d = process.argv[2]
const rd = (f) => readFileSync(`${d}/${f}`, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l))
const s = rd('series.jsonl'), a = rd('anchors.jsonl'), sc = rd('scopes.jsonl'), ec = rd('ec.jsonl')
const CHAPTER_KINDS = new Set(['manga', 'manhwa', 'manhua', 'webtoon', 'doujinshi'])
const SPACES = ['fist-of-the-blue-sky-regenesis','to-the-abandoned-sacred-beasts','soul-eater-not','orange','don-t-toy-with-me-miss-nagatoro','cells-at-work-code-black','dragon-quest-the-adventure-of-dai','ghost-in-the-shell-2026','sailor-moon','sailor-moon-crystal','gto-great-teacher-onizuka','re-zero-starting-life-in-another-world','blue-box','project-arms','the-summer-hikaru-died','seraph-of-the-end-vampire-reign']
const LINKS = { 'dragon-ball-super': 86508, 'attack-on-titan-no-regrets': 85199, 'magic-knight-rayearth-2026': 30119 }
const TYPE_OV = ['outlaw-star','solo-leveling','the-beginning-after-the-end','ghost-in-the-shell-arise-alternative-architecture','thus-spoke-rohan-kishibe','jujutsu-kaisen-0','attack-on-titan-no-regrets']
const scoped = new Set(sc.map((x) => x.series_id))
const by = {}; for (const r of a) (by[r.series_id] ||= []).push(r)
const ecBy = {}; for (const r of ec) ecBy[r.series_id] = (ecBy[r.series_id] || 0) + 1
for (const r of s) {
  const why = []
  if (!CHAPTER_KINDS.has(r.source_type)) why.push('kind:' + r.source_type)
  if (r.manga_anilist_id != null && !CHAPTER_KINDS.has(r.source_type)) why.push('manga attached to non-chapter kind')
  if (r.manga_anilist_id == null && CHAPTER_KINDS.has(r.source_type)) why.push('chapter kind, no manga attached')
  if (SPACES.includes(r.id)) why.push('ruled chapter space')
  if (scoped.has(r.id)) why.push('scope')
  if (LINKS[r.id]) why.push('link override ' + LINKS[r.id])
  if (TYPE_OV.includes(r.id)) why.push('source type override')
  if (r.source_relation === 'parallel') why.push('parallel')
  if (!why.length) continue
  const rows = by[r.id] || []
  const ch = rows.map((x) => x.chapter).filter((x) => x != null)
  const vol = rows.map((x) => x.volume).filter((x) => x != null)
  const notes = rows.map((x) => x.note).filter(Boolean)
  const volNote = notes.filter((n) => /\bv(ol)?\.? ?\d|volume|novel|LN\b/i.test(n)).slice(0, 2)
  console.log(JSON.stringify({ id: r.id, kind: r.source_type, relation: r.source_relation, manga: r.manga_anilist_id, mode: r.mapping_mode, status: r.manga_status, vis: r.visibility,
    anchors: rows.length, chMin: ch.length ? Math.min(...ch) : null, chMax: ch.length ? Math.max(...ch) : null, volSet: vol.length, volMax: vol.length ? Math.max(...vol) : null,
    total_chapters: r.total_chapters, total_volumes: r.total_volumes, latest: r.latest_known_chapters, ecRows: ecBy[r.id] || 0, why, volNote }))
}
