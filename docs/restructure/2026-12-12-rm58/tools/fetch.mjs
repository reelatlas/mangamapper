// RM58's reader of a public web page: one GET, saved to a file, the request naming the client and my contact.
//
//   node --env-file=/Users/sean/Projects/mangamapper/.env.ingest fetch.mjs <url> --out <file>
//
// The User-Agent is "mangamapper-research/0.2 (contact: <INGEST_CONTACT>)"; the contact is read from the env and is
// never printed. It prints one line: the status, the bytes saved, the final URL. A status that is not 200 saves
// nothing and exits 3: a refusal is reported, never tried another way. Two seconds are waited before each request.
import { writeFileSync } from 'node:fs'

const args = process.argv.slice(2)
const at = args.indexOf('--out')
const out = at >= 0 ? args.splice(at, 2)[1] : null
const url = args[0]
const contact = process.env.INGEST_CONTACT
const fail = (msg, code = 2) => {
  console.error(msg)
  process.exitCode = code
}
if (!contact) fail('INGEST_CONTACT is not set: run with --env-file=<repo>/.env.ingest')
else if (!url || !out || !/^https:\/\//.test(url)) fail('usage: fetch.mjs <https url> --out <file>')
else {
  await new Promise((r) => setTimeout(r, 2000))
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': `mangamapper-research/0.2 (contact: ${contact})` },
      redirect: 'follow',
      signal: AbortSignal.timeout(30000),
    })
    if (res.status !== 200) fail(`refused ${res.status} ${res.url}`, 3)
    else {
      const body = Buffer.from(await res.arrayBuffer())
      writeFileSync(out, body)
      console.log(`200 ${body.length} bytes ${res.url}`)
    }
  } catch (e) {
    fail(`failed ${e.name}: ${e.message}`, 3)
  }
}
