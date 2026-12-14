import { readFileSync } from 'node:fs';
import { allSegments } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/sliver.ts';
const rows = readFileSync('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/data/anchors.jsonl','utf8').trim().split('\n').map((l)=>JSON.parse(l));
const bare=/^\d+(\.\d+)?$/, rng=/^\d+(\.\d+)?\s*[-–]\s*\d+(\.\d+)?$/;
let lists=0, ne=0, neRaw=0, oneOther: string[] = [];
for (const r of rows) { const ca=r.chapters_adapted; if (ca) neRaw++; if(!ca||!String(ca).trim()) continue; ne++;
  const o=allSegments(ca).filter((s)=>!bare.test(s)&&!rng.test(s)); if (o.length) lists++; }
console.log({neRaw, ne, listsWithOther: lists});
