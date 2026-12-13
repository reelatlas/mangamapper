// Prints the typed rulings that touch the page's three series, as JSON lines. Read-only: imports the maps.
import * as types from '../../../../../scripts/ingest/lib/rulings/episode-types.ts'
import * as supp from '../../../../../scripts/ingest/lib/rulings/anchor-suppressed.ts'
const ids = new Set(['naruto-shippuden', 'beelzebub', 'dr-stone'])
for (const [mod, name] of [[types, 'episode-types'], [supp, 'anchor-suppressed']] as const) {
  for (const [k, v] of Object.entries(mod)) {
    if (!Array.isArray(v)) continue
    for (const e of v as { seriesId?: string }[]) if (e && e.seriesId && ids.has(e.seriesId)) console.log(JSON.stringify({ map: name, list: k, ...e }))
  }
}
