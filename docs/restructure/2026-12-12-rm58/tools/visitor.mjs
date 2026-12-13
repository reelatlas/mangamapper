// What a visitor who is not signed in can read: one GET a table with the app's public key (the key a browser already has).
const base = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
if (!base || !key) { console.error('no public url or key in the env file'); process.exitCode = 2 }
else {
  for (const t of process.argv.slice(2)) {
    const res = await fetch(`${base}/rest/v1/${t}?select=*&limit=1`, { headers: { apikey: key, Authorization: `Bearer ${key}`, Prefer: 'count=exact' } })
    const body = await res.json().catch(() => null)
    console.log(t, res.status, 'rows', Array.isArray(body) ? body.length : '-', 'of', (res.headers.get('content-range') || '').split('/')[1] ?? '?', Array.isArray(body) && body[0] ? 'columns: ' + Object.keys(body[0]).join(',') : '')
  }
}
