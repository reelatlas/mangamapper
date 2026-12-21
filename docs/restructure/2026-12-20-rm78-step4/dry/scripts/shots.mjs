// The dry run's page seen before it is published (kit S52): 1280 and 390 px, light and dark, full page; and the checks a
// script can make. Every count is worked out here again from the JSON, in this script's own code, and read back from
// the page by counting its rows. Usage: node scripts/shots.mjs <folder for the shots>
import { chromium } from '/Users/sean/Projects/mangamapper/node_modules/playwright/index.mjs'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
const dir = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = process.argv[2]
if (!out) { console.error('usage: node scripts/shots.mjs <folder for the shots>'); process.exit(2) }
const read = (n) => JSON.parse(readFileSync(join(dir, n), 'utf8'))
const spec = read('spec.json'), before = read('before.json'), after = read('after.json'), edges = read('edges.json')
const PUT_RIGHT_KEY = 'neighbors_share_whole'
const AGAINST_KEY = 'annotation_against_row'
let failed = 0
const ok = (n, c, x = '') => { if (!c) failed++; console.log(c ? 'PASS' : 'FAIL', n, x) }
const norm = (s) => s.replace(/\s+/g, ' ').trim()
const fmt = (n) => n.toLocaleString('en-US')

// ---- the counts, from the files
const endOf = (s) => { const v = edges[`${s.series_id}#${s.episode}`]; return v && v[1] != null ? Number(v[1]) : null }
const sent = (c, end) => (c && c.continue_chapter != null ? Number(c.continue_chapter) : end == null ? null : Math.floor(end) + 1)
const noteOf = (c) => (c && c.continue_note) || ''
const looked = (plan) => plan.healer.map((s) => ({ s, was: sent(s.stored, endOf(s)), now: sent(s.next, endOf(s)), end: endOf(s), sn: noteOf(s.stored), nn: noteOf(s.next) }))
const A = looked(after)
const move = A.filter((x) => x.was !== x.now)
const groupOf = ({ was, now, end }) => {
  if (was == null || now == null || end == null) return 'e'
  if (was === end && now > end) return 'a'
  if (was > end && now === end) return 'b'
  if (was > end && now > end) return now > was ? 'c' : 'd'
  return 'e'
}
const expectSec = {}
for (const g of 'abcde') expectSec[`move-${g}`] = move.filter((x) => groupOf(x) === g).length
for (const b of ['differs', 'stands_by_ruling', 'not_walked', 'equal']) expectSec[`hand-${b}`] = after.release.filter((r) => r.bucket === b).length
expectSec.cleared = after.healer.filter((s) => s.action === 'clear').length
const EST = ' (best estimate)'
const bare = (p) => p.split(EST).join('')
const kindOf = (p) => {
  const t = bare(p)
  if (/^Skips /.test(t)) return 'skips'
  if (/partially adapted, begun in ep/.test(t)) return 'part_begun'
  if (/partially adapted$/.test(t)) return 'part'
  if (/^Scenes? from/.test(t)) return 'scene'
  if (/^Glimpse/.test(t)) return 'glimpse'
  if (/re-shown/.test(t)) return 're_shown'
  if (/shortened$/.test(t)) return 'shortened'
  if (/previously adapted in ep/.test(t)) return 'stepped'
  return 'other'
}
const byKind = (n) => { const m = new Map(); for (const p of n ? n.split(' · ') : []) { const k = kindOf(p); if (!m.has(k)) m.set(k, new Set()); m.get(k).add(bare(p)) } return m }
const same = (a, b) => a.size === b.size && [...a].every((x) => b.has(x))
const quiet = A.filter((x) => x.was === x.now && (x.s.moves.includes('note') || x.s.moves.includes('gains')) && x.sn !== x.nn)
const changed = quiet.filter((x) => x.sn && x.nn)
const onlyEst = changed.filter((x) => bare(x.sn) === bare(x.nn))
const appear = quiet.filter((x) => !x.sn)
const kinds = spec.note_kinds.map((k) => k.key)
const table = { only_estimate: [onlyEst.length] }
const touched = {}
for (const k of kinds) { table[k] = [0, 0, 0]; touched[k] = 0 }
for (const x of changed) {
  if (bare(x.sn) === bare(x.nn)) continue
  const a = byKind(x.sn), b = byKind(x.nn)
  for (const k of kinds) {
    const i = b.has(k) && !a.has(k) ? 0 : a.has(k) && !b.has(k) ? 1 : a.has(k) && !same(a.get(k), b.get(k)) ? 2 : -1
    if (i >= 0) { table[k][i]++; touched[k]++ }
  }
}
expectSec['note-only_estimate'] = onlyEst.length
for (const k of kinds) if (touched[k]) expectSec[`note-${k}`] = touched[k]
const appearKind = {}
for (const k of kinds) { appearKind[k] = appear.filter((x) => byKind(x.nn).has(k)).length; if (appearKind[k]) expectSec[`appear-${k}`] = appearKind[k] }
if (Array.isArray(after[PUT_RIGHT_KEY])) expectSec['put-right'] = after[PUT_RIGHT_KEY].length
// the annotations against rows, split as the page splits them: at an END, and elsewhere (counted here from the file's own `where`)
if (Array.isArray(after[AGAINST_KEY])) {
  expectSec['against-end'] = after[AGAINST_KEY].filter((r) => /END/.test(r.where ?? '')).length
  expectSec['against-rest'] = after[AGAINST_KEY].filter((r) => !/END/.test(r.where ?? '')).length
}
const computed = (plan) => {
  const L = looked(plan), wr = L.filter((x) => x.nn && x.nn !== x.sn)
  return { moves: fmt(L.filter((x) => x.was !== x.now).length), notes_appear_all: fmt(L.filter((x) => x.nn && !x.sn).length),
    best_estimate_share: spec.share.replace('{a}', fmt(wr.filter((x) => x.nn.includes(EST)).length)).replace('{b}', fmt(wr.length)) }
}
const written = A.filter((x) => x.nn && x.nn !== x.sn)
const C = Object.fromEntries(Object.entries(after.counts).map(([k, v]) => [k, fmt(v)]))
Object.assign(C, { moves: fmt(move.length), notes_change: fmt(A.filter((x) => x.sn && x.nn && x.sn !== x.nn).length), notes_appear: fmt(A.filter((x) => x.nn && !x.sn).length),
  best_estimate: fmt(written.filter((x) => x.nn.includes(EST)).length), notes_written: fmt(written.length), before_hash: before.hash, after_hash: after.hash })
const fill = (s) => s.replace(/\{([a-z_]+)\}/g, (m, k) => C[k] ?? m)

// ---- every word of the spec that the data draws
const words = [spec.title, spec.sub, spec.line, spec.calls_title, spec.counts_title, spec.counts_note, ...spec.counts_head, ...Object.values(spec.count_labels),
  ...spec.counts_computed.map((x) => x[1]), spec.moves_title, spec.moves_note, ...spec.head5, spec.hand_title, spec.hand_note, ...spec.equal_counts_head,
  ...spec.equal_counts.map((x) => x[1]), spec.equal_first, spec.equal_more, spec.notes_title, spec.notes_note, ...spec.notes_head, spec.notes_only_estimate,
  ...spec.notes_head3, spec.notes_first, spec.notes_more, spec.appear_title, spec.appear_note, ...spec.appear_head, spec.appear_estimate,
  spec.cleared_title, spec.cleared_note, spec.foot, spec.calls_recommended, spec.calls_otherwise, ...spec.head_bullets,
  ...spec.calls.flatMap((c) => [c.call, c.recommended, c.otherwise]),
  ...spec.groups.filter((g) => expectSec[`move-${g.key}`] || g.key !== 'e').map((g) => g.title), ...spec.hand_groups.flatMap((g) => [g.title, g.note]),
  ...spec.note_kinds.filter((k) => touched[k.key] || appearKind[k.key]).map((k) => k.title),
  ...[...new Set(after.release.filter((r) => r.bucket === 'not_walked').map((r) => r.why))].map((w) => spec.why_words[w]),
  ...[...new Set(after.release.filter((r) => r.bucket === 'stands_by_ruling').map((r) => (r.curated_entry ? 'curated_entry' : r.ruling)))].map((w) => spec.ruling_words[w]),
  ...(Array.isArray(after[PUT_RIGHT_KEY]) ? [spec.put_right_title, ...spec.put_right_head] : []),
  ...(Array.isArray(after[AGAINST_KEY]) ? [spec.against_title, spec.against_end, spec.against_rest, ...spec.against_head] : [])]
const pieces = words.flatMap((s) => s.split(/\{[a-z_]+\}/)).map(norm).filter(Boolean)

const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
for (const [w, h] of [[1280, 900], [390, 844]]) for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await p.goto(pathToFileURL(join(dir, 'index.html')).href)
  await p.locator(`input[name="theme"][value="${theme}"]`).check()
  await p.waitForTimeout(200)
  await p.screenshot({ path: `${out}/${w}-${theme}.jpg`, fullPage: true, quality: 80 })
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  ok(`${w} ${theme} no sideways overflow of the page`, wide <= 0, wide)
  if (w === 1280 && theme === 'light') {
    const text = norm(await p.evaluate(() => document.body.textContent))
    const miss = pieces.filter((s) => !text.includes(s))
    ok(`every word of the spec is on the page (${pieces.length} pieces)`, miss.length === 0, JSON.stringify(miss.slice(0, 5)))
    ok('no unfilled placeholder', !/\{[a-z_]+\}/.test(text))
    const bullets = await p.locator('#bullets li').allTextContents()
    ok('the head bullets carry the counts worked out here', spec.head_bullets.every((b, i) => norm(bullets[i] ?? '') === norm(fill(b))), JSON.stringify(bullets))
    ok('the foot carries both hashes', norm(await p.locator('#foot').textContent()) === norm(fill(spec.foot)))
    const bc = computed(before), ac = computed(after)
    const cells = await p.evaluate(() => [...document.querySelectorAll('#counts tr[data-count]')].map((r) => [r.dataset.count, ...[...r.querySelectorAll('td')].map((t) => t.textContent.trim())]))
    const wantCounts = [...Object.keys(after.counts).filter((k) => k in before.counts).map((k) => [k, fmt(before.counts[k]), fmt(after.counts[k])]), ...spec.counts_computed.map(([k]) => [k, bc[k], ac[k]])]
    ok(`the counts table: ${wantCounts.length} rows, each as the files count it`, JSON.stringify(cells) === JSON.stringify(wantCounts), JSON.stringify(cells.filter((c, i) => JSON.stringify(c) !== JSON.stringify(wantCounts[i])).slice(0, 3)))
    const secs = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-sec]')].map((d) => [d.dataset.sec, { n: Number(d.querySelector(':scope > summary .n').textContent.replace(/,/g, '')), rows: d.querySelectorAll('tr[data-row]').length, open: d.open }])))
    const want = Object.entries(expectSec).filter(([k, n]) => n || !k.startsWith('move-e'))
    ok(`every section on the page that the files call for (${want.length})`, want.every(([k]) => k in secs) && Object.keys(secs).every((k) => k in expectSec), JSON.stringify(Object.keys(secs).filter((k) => !(k in expectSec))))
    const bad = want.filter(([k, n]) => !secs[k] || secs[k].rows !== n)
    ok('each section\'s rows on the page equal the count from the files', bad.length === 0, JSON.stringify(bad.map(([k, n]) => [k, n, secs[k]?.rows])))
    const badN = Object.entries(secs).filter(([, v]) => v.n !== v.rows)
    ok('every summary\'s count equals its rows', badN.length === 0, JSON.stringify(badN))
    ok('the first group is open and no other section is', secs['move-a']?.open && Object.entries(secs).filter(([k, v]) => v.open && k !== 'move-a').length === 0)
    const ncells = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#notes tr[data-kind]')].map((r) => [r.dataset.kind, [...r.querySelectorAll('td')].map((t) => t.textContent.trim()).filter((t) => t !== '—').map((t) => Number(t.replace(/,/g, '')))])))
    const nwant = Object.fromEntries(Object.entries(table).filter(([k, v]) => k === 'only_estimate' || k !== 'other' || v.some(Boolean)))
    ok('the notes table counts each kind as the files do', Object.entries(nwant).every(([k, v]) => JSON.stringify(ncells[k]) === JSON.stringify(v)), JSON.stringify({ page: ncells, files: nwant }))
    const acells = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#appear tr[data-kind]')].map((r) => [r.dataset.kind, Number(r.querySelector('td').textContent.replace(/,/g, ''))])))
    ok('the new notes table counts each kind as the files do', acells.estimate === appear.filter((x) => x.nn.includes(EST)).length && kinds.every((k) => (acells[k] ?? 0) === appearKind[k]), JSON.stringify(acells))
    const eq = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#hand td[data-count]')].map((t) => [t.dataset.count, t.textContent.trim()])))
    const rel = after.release.filter((r) => r.bucket === 'equal')
    ok('the equal-to-the-rule counts, counted from the rows', eq.equal_note_changes === fmt(rel.filter((r) => r.note_changes).length) && eq.equal_kind_changes === fmt(rel.filter((r) => r.kind_changes).length) && eq.equal_value_cleared === fmt(rel.filter((r) => r.value_cleared).length), JSON.stringify(eq))
    ok('the moving points counted again from the page match the healer', Object.entries(secs).filter(([k]) => k.startsWith('move-')).reduce((a, [, v]) => a + v.rows, 0) === move.length, `${move.length}`)
    ok('the cleared rows that move the reader are marked', await p.locator('#cleared td.moved').count() === move.filter((x) => x.s.action === 'clear').length, `${move.filter((x) => x.s.action === 'clear').length}`)
  }
  await ctx.close()
}
ok('no console error', errors.length === 0, errors.slice(0, 3).join(' | '))
await browser.close()
process.exit(failed ? 1 : 0)
