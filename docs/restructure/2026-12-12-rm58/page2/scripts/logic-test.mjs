// Runs the page's logic.js on every ruled group, under both readings of when a source scene counts, and compares it
// with what classify/scripts/recheck.py wrote.
// Usage: node logic-test.mjs <path to proof2.jsonl> <path to table.json>     exits 1 on any difference
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
const here = dirname(fileURLToPath(import.meta.url))
const { summarize } = new Function(readFileSync(join(here, 'logic.js'), 'utf8') + '\nreturn { summarize, storyNeeds }')()
const [proofPath, tablePath] = process.argv.slice(2)
const table = JSON.parse(readFileSync(tablePath, 'utf8'))
const row = (S, O, R) => table.rows.find((r) => r.S === S && r.O === O && r.R === R)
const OWN = new Set(['outlaw-star'])
let n = 0, bad = 0
for (const line of readFileSync(proofPath, 'utf8').split('\n')) {
  if (!line.trim()) continue
  const g = JSON.parse(line); n += 1
  for (const [rule, want] of [['scene', g], ['story', g.story_rule]]) {
    const got = summarize(g.parts, g.adopted, OWN.has(g.series), rule)
    const r = row(got.S, got.O, got.R)
    if (got.S !== want.S || got.O !== want.O || got.R !== want.R || (r.type || null) !== (want.table || null)) {
      bad += 1
      console.log(`${g.g} ${g.series} (${rule}): the page says ${got.S}/${got.O}/${got.R} -> ${r.type}; the script says ${want.S}/${want.O}/${want.R} -> ${want.table}`)
    }
  }
}
console.log(`${n} groups compared under both readings, the three summary facts and the type each: ${bad} differ`)
process.exit(bad ? 1 : 0)
