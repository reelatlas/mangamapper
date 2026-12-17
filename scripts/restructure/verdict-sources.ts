// The verdict files the register's coverage is read over (RM96; R32): every JSON under scripts/ingest/research/<batch>/
// out*/, as docs/restructure/2026-12-17-rm96/verdict_sources.py reads them. The disk half of
// scripts/ingest/lib/read-from/coverage.ts (pure); read by the register's test and by the system census.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { coverageOf, sourceEntries, type Coverage } from '../ingest/lib/read-from/coverage';

/** every verdict file: a JSON under research/<batch>/out*\/, dot-files left out */
export function verdictFiles(root: string): string[] {
  const res = join(root, 'scripts/ingest/research');
  const files: string[] = [];
  const walk = (d: string) => {
    for (const f of readdirSync(d)) {
      if (f.startsWith('.')) continue;
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (f.endsWith('.json')) files.push(p);
    }
  };
  for (const batch of readdirSync(res)) {
    const b = join(res, batch);
    if (batch.startsWith('.') || !statSync(b).isDirectory()) continue;
    for (const out of readdirSync(b)) if (out.startsWith('out') && statSync(join(b, out)).isDirectory()) walk(join(b, out));
  }
  return files;
}

/** the register's coverage of every verdict file's source entries, with the count of files read */
export function verdictCoverage(root: string): Coverage & { files: number } {
  const files = verdictFiles(root);
  const entries = files.flatMap((f) => sourceEntries(JSON.parse(readFileSync(f, 'utf8'))));
  return { ...coverageOf(entries), files: files.length };
}
