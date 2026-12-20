// RM81 context generator (my go, 2026-12-19: "yes everythign you recommend ready to proceed with the waves"): my
// earlier rulings read again against today's rules and today's sources. A target is a series; its asks are every
// ruling on it in the oldest tier (`tierOf`: ruled through 2026-11, `revalidate`) that no later ruling has marked
// overtaken, each printed whole (value, reason, cites, day) with what the worklist read its cites as resting on
// (docs/restructure/2026-12-19-rm81/WORKLIST.json) and the current statement of the rule it sits under. The series'
// stored state is printed whole beside them (the batch-25 shape: every anchor, every annotation, every row, the
// volume table, the open flags), read today. Verdicts per rm81/PROTOCOL.md.
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/context.ts <outdir> [wave]
// Read-only on the database; writes only to <outdir> (the session's scratch folder: a context holds today's stored
// state and is never committed).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { db, selectAll } from '../../lib/db';
import { rule } from '../../lib/ledger';
import { translateEpisodeNumber } from '../../lib/resolve';
import { ALL_RULINGS, type RulingEntry } from '../../lib/rulings/index';
import { CHAPTER_SPACE_OVERRIDES } from '../../lib/rulings/chapter-spaces';
import { tierOf } from '../../lib/rulings/tier';
import { sourceKindOf } from '../../lib/rulings/source-kinds';

const OUT = process.argv[2];
const WAVE = process.argv[3] ? Number(process.argv[3]) : null;
if (!OUT) {
  console.error('usage: context.ts <outdir> [wave]');
  process.exit(2);
}

/** [series, wave]: wave 1 is the eight series with the most AniList popularity among those whose oldest-tier rulings
 * rest on nothing stronger than a fan wiki (the plan card of 2026-12-19); My Hero Academia and Naruto are wave 2,
 * each split by rule; Fullmetal Alchemist: Brotherhood, drawn for wave 1, went unread there and opens wave 2 */
export const TARGETS: [string, number][] = [
  ['attack-on-titan', 1],
  ['jujutsu-kaisen', 1],
  ['hunter-x-hunter-2011', 1],
  ['demon-slayer-kimetsu-no-yaiba', 1],
  ['the-promised-neverland', 1],
  ['one-punch-man', 1],
  ['tokyo-ghoul', 1],
  ['fullmetal-alchemist-brotherhood', 2],
  ['my-hero-academia', 2],
  ['naruto', 2],
];

type WorkRow = { map: string; seriesId: string; ruleId: string; ruledOn: string; cites: string[]; citeKinds: string[]; strongest: string; named_in_script: string[]; inReach: string };
const WORK: WorkRow[] = JSON.parse(readFileSync('docs/restructure/2026-12-19-rm81/WORKLIST.json', 'utf8')).rows;

/** a later ruling marks the entry it overtakes in place (the apply-batch skill): such an entry is history, not an ask */
const overtaken = (r: RulingEntry) => /^(PARTLY )?OVERTAKEN/.test(r.retiresWhen ?? '');

/** each entry beside its worklist row, matched by series, rule, day and cites, in order (two entries alike in all four
 * take their rows in turn) */
function withRows(entries: RulingEntry[]): { r: RulingEntry; w: WorkRow | null }[] {
  const used = new Set<WorkRow>();
  return entries.map((r) => {
    const cites = JSON.stringify(r.cite ?? []);
    const w = WORK.find((x) => !used.has(x) && x.seriesId === r.seriesId && x.ruleId === r.ruleId && x.ruledOn === r.ruledOn && JSON.stringify(x.cites) === cites) ?? null;
    if (w) used.add(w);
    return { r, w };
  });
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const index: string[] = [];
  for (const [id, wave] of TARGETS) {
    if (WAVE !== null && wave !== WAVE) continue;
    const { data: s } = await db.from('series').select('*').eq('id', id).maybeSingle();
    if (!s) {
      console.log('MISSING', id);
      continue;
    }
    const mine = ALL_RULINGS.filter((r) => r.seriesId === id);
    const asks = withRows(mine.filter((r) => tierOf(r.ruledOn) === 'revalidate' && !overtaken(r)));
    const standing = mine.filter((r) => tierOf(r.ruledOn) !== 'revalidate' && !overtaken(r));
    const gone = mine.filter(overtaken);
    const comps = await selectAll<any>('series_components', '*', (q) => q.eq('series_id', id).order('season_order'));
    const anchors = await selectAll<any>('chapter_anchors', 'episode, chapter, start_chapter, chapters_adapted, volume, source, continue_chapter, continue_kind, continue_note, note', (q) => q.eq('series_id', id).order('episode'));
    const ann = await selectAll<any>('episode_annotations', 'episode, kind, basis, chapters, note', (q) => q.eq('series_id', id).order('episode'));
    const eps = await selectAll<any>('episodes', 'number, title, type, air_date, format', (q) => q.eq('series_id', id).order('number'));
    const bounds = s.manga_anilist_id ? await selectAll<any>('volume_boundaries', 'volume, chapter_start, chapter_end, source', (q) => q.eq('manga_anilist_id', s.manga_anilist_id).order('volume')) : [];
    const flags = await selectAll<any>('ingest_flags', 'id, kind, detail', (q) => q.eq('series_key', id).eq('status', 'open'));
    const { data: afl } = s.afl_slug ? await db.from('ingest_afl_shows').select('raw').eq('slug', s.afl_slug).maybeSingle() : { data: null };
    const aflClaim = new Map<number, string>();
    for (const e of (afl?.raw?.episodes ?? []) as { number: number; type: string }[]) {
      const n = translateEpisodeNumber(id, e.number, 'afl');
      if (n != null) aflClaim.set(n, e.type === 'anime-only-canon' ? 'anime canon' : e.type);
    }
    const kind = sourceKindOf(s.source_type);
    const L: string[] = [];
    L.push(`# ${s.title} (series_id: ${id}): RM81 wave ${wave}, my earlier rulings read again`);
    L.push('');
    L.push(`The asks are the ${asks.length} rulings below, numbered. Answer each by rm81/PROTOCOL.md. Every stored value and every ruling here is OUR claim; any of them may be the error.`);
    L.push('');
    L.push('## The source and its chapter space');
    L.push(`source kind = ${s.source_type ?? 'UNRULED'} (${kind?.noun ?? '?'}; instrument unit = ${kind?.unit ?? '?'}); manga link AniList ${s.manga_anilist_id ?? 'NONE'} (status ${s.manga_status}); total_chapters=${s.total_chapters} latest_known=${s.latest_known_chapters} total_volumes=${s.total_volumes}; mapping_mode=${s.mapping_mode}`);
    const cs = CHAPTER_SPACE_OVERRIDES[s.id];
    if (cs) L.push(`RULED CHAPTER SPACE (N35): ${cs.chapters} chapters${cs.volumes ? ` / ${cs.volumes} volumes` : ''}`);
    L.push(`status=${s.status} aired_episodes=${s.aired_episodes} total_episodes=${s.total_episodes}; AniList anime id=${s.anilist_id} (MAL ${s.mal_id}); AFL slug ${s.afl_slug ?? 'none'}`);
    L.push(`Components (season_order: anilist_id episodes [kind] label): ${comps.map((c) => `${c.season_order}: ${c.anilist_id} ${c.episode_start ?? 'null'}-${c.episode_end ?? 'null'} [${c.kind}] ${c.label ?? ''}`).join('; ') || 'none'}`);
    L.push('');
    L.push(`## The asks: ${asks.length} rulings ruled through 2026-11 (tier revalidate)`);
    const rules = new Set<string>();
    asks.forEach(({ r, w }, i) => {
      const rec = rule(r.ruleId);
      if (rec) rules.add(rec.id);
      L.push('');
      L.push(`### Ask ${i + 1}: ${r.ruleId}${rec && rec.id !== r.ruleId ? ` (${rec.id})` : ''}, map ${w?.map ?? '(not matched to a worklist row)'}, ruled ${r.ruledOn} by ${r.ruledBy}`);
      L.push(`- value: ${JSON.stringify(r.value)}`);
      L.push(`- reason: ${r.reason}`);
      if (r.cite?.length) L.push(`- cites: ${r.cite.map((c) => `\`${c}\``).join('; ')}`);
      if (r.retiresWhen) L.push(`- retiresWhen: ${r.retiresWhen}`);
      if (w) L.push(`- what its cites rest on (the worklist's reading): ${w.citeKinds.join('; ') || 'nothing read'}; strongest kind ${w.strongest}${w.named_in_script.length ? `; named in a script: ${w.named_in_script.join(', ')}` : ''}; a subtitle track in reach: ${w.inReach}`);
    });
    L.push('');
    L.push('## The rules these asks sit under, as they read today (docs/rules.md is the record)');
    for (const id2 of [...rules].sort()) {
      const rec = rule(id2)!;
      L.push(`- **${rec.id}** ${rec.title}: ${rec.statement}`);
    }
    L.push('');
    L.push(`## Rulings on this series that are not asks (${standing.length} ruled from 2026-12-01, ${gone.length} marked overtaken): context only`);
    for (const r of standing) L.push(`- ${r.ruleId} (${r.ruledBy} ${r.ruledOn}): ${JSON.stringify(r.value).slice(0, 200)} — ${r.reason.slice(0, 300)}`);
    for (const r of gone) L.push(`- OVERTAKEN ${r.ruleId} (${r.ruledOn}): ${JSON.stringify(r.value).slice(0, 120)} — ${r.retiresWhen!.slice(0, 200)}`);
    L.push('');
    L.push(`## Stored anchors (ALL ${anchors.length}): ep→END [START] {chapters_adapted} vol (source) | continue — note`);
    L.push(anchors.map((a) => `ep${a.episode}→${a.chapter}${a.start_chapter != null ? ` [${a.start_chapter}]` : ''}${a.chapters_adapted ? ` {${a.chapters_adapted}}` : ''}${a.volume != null ? ` v${a.volume}` : ''} (${a.source})${a.continue_chapter != null ? ` | continue ${a.continue_chapter}${a.continue_kind ? `/${a.continue_kind}` : ''}` : ''}${a.note ? ` — ${String(a.note).slice(0, 260)}` : ''}`).join('\n') || 'none');
    L.push('');
    L.push(`## Stored annotations (${ann.length})`);
    L.push(ann.map((a) => `ep${a.episode} ${a.kind}${a.basis ? `{${a.basis}}` : ''}${a.chapters ? ` {${a.chapters}}` : ''}: ${(a.note ?? '').slice(0, 260)}`).join('\n') || 'none');
    L.push('');
    L.push(`## Volume table (${bounds.length})`);
    L.push(bounds.map((b) => `v${b.volume}: ${b.chapter_start}-${b.chapter_end ?? '?'} (${b.source})`).join(', ') || 'none');
    L.push('');
    L.push(`## Stored rows (ALL ${eps.length}): number [stored type | AFL's claim] title (air_date) format`);
    L.push(eps.map((e) => `${e.number} [${e.type} | AFL: ${aflClaim.get(e.number) ?? '—'}] ${e.title || '(no title)'}${e.air_date ? ` (${e.air_date})` : ''}${e.format && e.format !== 'TV' ? ` ${e.format}` : ''}`).join('\n') || 'none');
    L.push('');
    L.push('## Open flags');
    L.push(flags.map((f) => `#${f.id} [${f.kind}] ${JSON.stringify(f.detail).slice(0, 400)}`).join('\n') || 'none');
    writeFileSync(`${OUT}/${id}.md`, L.join('\n') + '\n');
    const unmatched = asks.filter((a) => !a.w).length;
    index.push(`${id}: ${asks.length} asks (${unmatched} not matched to a worklist row), ${standing.length} standing, ${gone.length} overtaken; rows ${eps.length}, anchors ${anchors.length}, annotations ${ann.length}`);
  }
  console.log(index.join('\n'));
}
main().then(() => process.exit(0)).catch((e) => {
  console.error(e);
  process.exit(1);
});
