// lib-hash — ONE definition of "the lib content hash" (T2.6, rule P4 /
// invariant 2 made checkable). build-functions.ts stamps it into every edge
// bundle's banner; system-census recomputes it and fails if any bundle
// carries an older hash — a lib change without a rebuild is the silent
// drift invariant 2 exists to prevent. Deploying the rebuilt bundles is
// still the P3 procedure; this proves the bundles are CURRENT. lib/ledger/
// (the rules records) is excluded: nothing runtime imports it, so a rule-text
// edit must not demand a deploy. lib/rulings/ IS included — the gates read it.
// Test files (*.test.ts) are excluded since 2026-12-16 for the same reason,
// and so is lib/fixtures/ (my call 32, 2026-12-16): fixtures serve the tests,
// and no bundle imports one.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';

export function libHash(root = process.cwd()): string {
  const files: string[] = [];
  const fixtures = join(root, 'scripts/ingest/lib/fixtures');
  const walk = (d: string) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) { if (f !== 'ledger' && p !== fixtures) walk(p); } // lib/ledger is docs-as-code, lib/fixtures (that folder only) serves the tests (call 32, 2026-12-16): no bundle imports either
      else if (f.endsWith('.ts') && !f.endsWith('.test.ts')) files.push(p); // a test file is in no bundle: changing one asks for no rebuild (R30 call 15, 2026-12-16)
    }
  };
  walk(join(root, 'scripts/ingest/lib'));
  walk(join(root, 'supabase/functions/_src'));
  const h = createHash('sha256');
  for (const f of files.sort()) h.update(relative(root, f)).update('\0').update(readFileSync(f));
  return h.digest('hex');
}
