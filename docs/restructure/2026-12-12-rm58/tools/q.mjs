// RM58's reader of the live database: GET only, so a worker's read cannot write.
//
//   node --env-file=/Users/sean/Projects/mangamapper/.env.ingest q.mjs --schema [--out file]
//   node --env-file=/Users/sean/Projects/mangamapper/.env.ingest q.mjs '<table>?select=a,b&c=eq.1' [--all] [--out file]
//
// The path is PostgREST's: a table or a view, then its filters (select, eq., is., order, limit, offset).
// It prints the rows as JSON lines, one row a line, and a last line on stderr:
//   rows <returned> of <total>
// A page is 1,000 rows at most; --all pages to the end. A count read from one page is not the table's: read "of".
// --schema lists every table and view with its columns (name, type, the column's comment) as JSON lines.
// Refused: anything that is not a read (rpc/, a method other than GET does not exist here).
import { writeFileSync } from 'node:fs'

const args = process.argv.slice(2)
const flag = (name) => {
  const i = args.indexOf(name)
  if (i < 0) return false
  args.splice(i, 1)
  return true
}
const opt = (name) => {
  const i = args.indexOf(name)
  if (i < 0) return null
  const [, v] = args.splice(i, 2)
  return v ?? null
}

const out = opt('--out')
const all = flag('--all')
const schema = flag('--schema')
const path = args[0] ?? ''
const base = process.env.SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY

const fail = (msg) => {
  console.error(msg)
  process.exit(2)
}
if (!base || !key) fail('no SUPABASE_URL or SUPABASE_SECRET_KEY: run with --env-file=<repo>/.env.ingest')
if (!schema && !path) fail('usage: q.mjs --schema | q.mjs "<table>?select=..." [--all] [--out file]')
if (/^\/?rpc\//i.test(path)) fail('refused: rpc/ is not a read of a table')
if (/[\s;]/.test(path)) fail('refused: a path holds no space and no semicolon (encode a space as %20)')

const headers = { apikey: key, Authorization: `Bearer ${key}` }
const emit = (lines) => {
  const text = lines.join('\n') + (lines.length ? '\n' : '')
  if (out) writeFileSync(out, text)
  else process.stdout.write(text)
}
// After a fetch the tool ends by returning (an exit there can cut the output short): a refusal sets the code.
const refused = (msg) => {
  console.error(msg)
  process.exitCode = 2
}

async function readSchema() {
  const res = await fetch(`${base}/rest/v1/`, { headers })
  if (!res.ok) return refused(`schema: ${res.status} ${await res.text()}`)
  const spec = await res.json()
  const lines = []
  for (const [table, def] of Object.entries(spec.definitions ?? {})) {
    for (const [column, c] of Object.entries(def.properties ?? {})) {
      lines.push(
        JSON.stringify({
          table,
          column,
          type: c.format ?? c.type ?? null,
          required: (def.required ?? []).includes(column),
          comment: c.description ?? null,
        }),
      )
    }
  }
  emit(lines)
  console.error(`rows ${lines.length} of ${lines.length} (columns of ${Object.keys(spec.definitions ?? {}).length} tables and views)`)
}

async function readRows() {
  const PAGE = 1000
  const lines = []
  let total = null
  let from = 0
  for (;;) {
    const res = await fetch(`${base}/rest/v1/${path.replace(/^\//, '')}`, {
      method: 'GET',
      headers: all
        ? { ...headers, Prefer: 'count=exact', 'Range-Unit': 'items', Range: `${from}-${from + PAGE - 1}` }
        : { ...headers, Prefer: 'count=exact' },
    })
    if (!res.ok) return refused(`${res.status} ${await res.text()}`)
    const rows = await res.json()
    const range = res.headers.get('content-range') ?? ''
    total = range.includes('/') ? range.split('/')[1] : total
    for (const r of rows) lines.push(JSON.stringify(r))
    if (!all || rows.length < PAGE) break
    from += PAGE
  }
  emit(lines)
  console.error(`rows ${lines.length} of ${total ?? '?'}`)
}

await (schema ? readSchema() : readRows())
