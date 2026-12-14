import { readFileSync, writeFileSync } from 'node:fs';
import { spanContributions } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/coverage.ts';
import { allSegments } from '/Users/sean/Projects/mangamapper/scripts/ingest/lib/sliver.ts';
const rows = readFileSync('/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/data/anchors.jsonl','utf8').trim().split('\n').map((l)=>JSON.parse(l));
const bare=/^\d+(\.\d+)?$/, rng=/^\d+(\.\d+)?\s*[-–]\s*\d+(\.\d+)?$/;
let nLists=0,nSeg=0,nOther=0,anyWhole=0,allWhole=0,oneWhole=0,empty=0,distinctAny=new Set<string>();
const ex:any[]=[]; const reseg:any[]=[];
for (const r of rows) {
  const ca=r.chapters_adapted; if(!ca||!String(ca).trim()) continue; nLists++;
  for (const seg of allSegments(ca)) { nSeg++;
    if (bare.test(seg)||rng.test(seg)) continue; nOther++;
    if (allSegments(seg).length!==1) reseg.push(seg);
    const m=spanContributions(seg); const v=[...m.values()];
    if (v.length===0) empty++;
    if (v.includes('whole')) { anyWhole++; distinctAny.add(seg); ex.push([r.series_id,r.episode,seg,JSON.stringify([...m])]); }
    if (v.length>0 && v.every((t)=>t==='whole')) allWhole++;
    if (v.length===1 && v[0]==='whole') oneWhole++;
  }
}
console.log({nLists,nSeg,nOther,anyWhole,allWhole,oneWhole,noContribution:empty,distinctAnyWhole:distinctAny.size,resplit:reseg.length});
writeFileSync('c5_whole_entries.json',JSON.stringify(ex,null,0));
const step=Math.floor(ex.length/10); for(let i=0;i<10;i++) console.log(JSON.stringify(ex[i*step]));
