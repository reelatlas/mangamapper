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
  // wave 3 (2026-12-21): the series of wave 3a's positions (context-w3.ts, W3_TARGETS). Here their contexts are the
  // series' whole stored state, read beside <series>-w3.md: their rulings are printed as context, not as asks
  ['naruto-shippuden', 3],
  ['fist-of-the-north-star', 3],
  ['d-gray-man', 3],
  ['tokyo-mew-mew', 3],
  ['detective-conan', 3],
  ['hajime-no-ippo-the-fighting', 3],
  ['ajin-demi-human', 3],
  ['magic-knight-rayearth', 3],
  ['kingdom', 3],
  ['tokyo-ghoul-re', 3],
];

/** wave 1's held positions (rm81/CURATION.md ▸ "Held, listed"), read again in wave 2: each is an ask whose value is
 * the stored row as read today (its anchor, or null where it holds none, and its type), with the question the hold
 * left open and the files that hold wave 1's reading of it. Written to <series>-held.md beside the series' context. */
type Held = { episode: number; rule: string; question: string };
const HELD: Record<string, { leads: string; rows: Held[] }> = {
  'jujutsu-kaisen': {
    leads: 'out/jujutsu-kaisen.json; verify/jujutsu-kaisen.md; CURATION.md ▸ Jujutsu Kaisen',
    rows: [
      { episode: 26, rule: 'A3', question: 'no anchor: what the episode adapts (since ep 25 now ends on 66, the census lists ep 28 jumping over 67-72 after eps 26 and 27)' },
      { episode: 27, rule: 'A3', question: 'no anchor: what the episode adapts (the same gap as ep 26)' },
      { episode: 32, rule: 'A47', question: 'END 88 rests on three pages of ch 88 (the sibling of ep 33, whose END moved to 90): do two lineages give the share, and is END 87 with a partial the honest row' },
      { episode: 37, rule: 'A10', question: 'START 101 lands only if ch 100 (p.17-21) is the chapter\'s close, so the walk still finishes 100: what those pages are' },
      { episode: 44, rule: 'A3', question: 'its note on ch 133\'s opening: the stored "trio flashback" gloss is wrong; what ch 133\'s opening in the episode is' },
    ],
  },
  'hunter-x-hunter-2011': {
    leads: 'out/hunter-x-hunter-2011.json; verify/hunter-x-hunter-2011.md; CURATION.md ▸ Hunter x Hunter 2011',
    rows: [
      { episode: 82, rule: 'A47', question: 'wave 1 flagged END 193 (A47) against stored 194; the verifier found Kite\'s compliments scene (ch 194 p.2-3?) in the captions, making the share 7 pages: which stands' },
      { episode: 96, rule: 'A3', question: 'stored END 225 (afg) against 227 on both lineages' },
      { episode: 111, rule: 'A10', question: 'stored START 262 rests on one page: is the opening a sliver (A10) or the episode\'s real start' },
    ],
  },
  'demon-slayer-kimetsu-no-yaiba': {
    leads: 'out/demon-slayer-kimetsu-no-yaiba.json; verify/demon-slayer-kimetsu-no-yaiba.md; CURATION.md ▸ Demon Slayer',
    rows: [
      { episode: 26, rule: 'A10', question: 'START 51 on the episode field alone, contradicted by the wiki\'s own Chapter 51 infobox and programming-cafe (52); a cluster with ep 25 (END 53, "skips ch 52")' },
      { episode: 31, rule: 'A47', question: 'END 62 on "62 (p.1-2)" (the wiki) against programming-cafe 60-61: the same shape as eps 32 and 45' },
      { episode: 32, rule: 'A47', question: 'END 64 [62] (afg) with ch 64 on two pages (the wiki alone; programming-cafe gives 62-64; captions 21:26): END 63 with a partial, or 64' },
      { episode: 45, rule: 'A47', question: 'END 102 on "102 (p. 1-2)" (the wiki) against programming-cafe 98-101: the same shape' },
    ],
  },
  'the-promised-neverland': {
    leads: 'out/the-promised-neverland.json; verify/the-promised-neverland.md; CURATION.md ▸ The Promised Neverland',
    rows: [
      { episode: 16, rule: 'A3', question: 'START 72 holds on the track (01:36-03:20); landing it moves the row to the manual tier, so its END 109 and list {73, 104-109} must be verified too' },
    ],
  },
};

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
    L.push(`# ${s.title} (series_id: ${id}): RM81 wave ${wave}, ${wave >= 3 ? 'the series as stored' : 'my earlier rulings read again'}`);
    L.push('');
    L.push(wave >= 3
      ? `This file is the series' whole stored state, read beside ${id}-w3.md, which holds your asks (positions). The ${asks.length} rulings below are context in this wave, NOT asks: each is a claim of ours ruled through 2026-11, never proof. Every stored value here is OUR claim; any of them may be the error.`
      : `The asks are the ${asks.length} rulings below, numbered. Answer each by rm81/PROTOCOL.md. Every stored value and every ruling here is OUR claim; any of them may be the error.`);
    L.push('');
    L.push('## The source and its chapter space');
    L.push(`source kind = ${s.source_type ?? 'UNRULED'} (${kind?.noun ?? '?'}; instrument unit = ${kind?.unit ?? '?'}); manga link AniList ${s.manga_anilist_id ?? 'NONE'} (status ${s.manga_status}); total_chapters=${s.total_chapters} latest_known=${s.latest_known_chapters} total_volumes=${s.total_volumes}; mapping_mode=${s.mapping_mode}`);
    const cs = CHAPTER_SPACE_OVERRIDES[s.id];
    if (cs) L.push(`RULED CHAPTER SPACE (N35): ${cs.chapters} chapters${cs.volumes ? ` / ${cs.volumes} volumes` : ''}`);
    L.push(`status=${s.status} aired_episodes=${s.aired_episodes} total_episodes=${s.total_episodes}; AniList anime id=${s.anilist_id} (MAL ${s.mal_id}); AFL slug ${s.afl_slug ?? 'none'}`);
    L.push(`Components (season_order: anilist_id episodes [kind] label): ${comps.map((c) => `${c.season_order}: ${c.anilist_id} ${c.episode_start ?? 'null'}-${c.episode_end ?? 'null'} [${c.kind}] ${c.label ?? ''}`).join('; ') || 'none'}`);
    L.push('');
    L.push(wave >= 3 ? `## Rulings ruled through 2026-11 (tier revalidate), ${asks.length}: context in wave 3, not asks` : `## The asks: ${asks.length} rulings ruled through 2026-11 (tier revalidate)`);
    const rules = new Set<string>();
    asks.forEach(({ r, w }, i) => {
      const rec = rule(r.ruleId);
      if (rec) rules.add(rec.id);
      L.push('');
      L.push(`### ${wave >= 3 ? 'Ruling' : 'Ask'} ${i + 1}: ${r.ruleId}${rec && rec.id !== r.ruleId ? ` (${rec.id})` : ''}, map ${w?.map ?? '(not matched to a worklist row)'}, ruled ${r.ruledOn} by ${r.ruledBy}`);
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
  if (WAVE === 2) {
    for (const [id, h] of Object.entries(HELD)) {
      const anchors = await selectAll<any>('chapter_anchors', 'episode, chapter, start_chapter, chapters_adapted, volume, source, continue_chapter, continue_kind, note', (q) => q.eq('series_id', id).in('episode', h.rows.map((r) => r.episode)));
      const eps = await selectAll<any>('episodes', 'number, type', (q) => q.eq('series_id', id).in('number', h.rows.map((r) => r.episode)));
      const L: string[] = [];
      L.push(`# ${id}: RM81 wave 2, wave 1's held positions read again`);
      L.push('');
      L.push(`The asks are the ${h.rows.length} positions below, numbered. The series' whole stored state is its context, ${id}.md, beside this file. Wave 1's reading of each: ${h.leads} (leads, never proof). Answer each by rm81/PROTOCOL.md ▸ "Held positions".`);
      L.push('');
      L.push(`## The asks: ${h.rows.length} held positions`);
      h.rows.forEach((r, i) => {
        const a = anchors.find((x) => x.episode === r.episode) ?? null;
        const type = eps.find((x) => x.number === r.episode)?.type ?? null;
        L.push('');
        L.push(`### Ask ${i + 1}: ${r.rule}, map held (wave 1), ep ${r.episode}`);
        L.push(`- value: ${JSON.stringify({ episode: r.episode, type, anchor: a })}`);
        L.push(`- question: ${r.question}`);
      });
      writeFileSync(`${OUT}/${id}-held.md`, L.join('\n') + '\n');
      index.push(`${id}-held: ${h.rows.length} held positions`);
    }
  }
  console.log(index.join('\n'));
}
main().then(() => process.exit(0)).catch((e) => {
  console.error(e);
  process.exit(1);
});
