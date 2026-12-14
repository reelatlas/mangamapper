// Batch 25 context generator (copied from batch 24 under P34, 2026-12-13): wave 1 = RM74's first mapping wave, the
// canon and mixed episodes that hold no chapters and stand behind a continue point (Naruto Shippuden, Kenichi), One
// Piece's episodes with nothing stored, and One Piece's far-earlier chapters stored as adapted a second time (my go,
// 2026-12-13). Verdicts per batch25/PROTOCOL.md (the batch-21 shape). No continue points are asked: the continue rule
// is being amended (RM58) and the point is derived from the anchors.
// Prints EVERY ruling on the series and ALL anchors (the outlaw-star lesson).
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch25/context.ts <outdir>
import { writeFileSync } from 'node:fs';
import { CHAPTER_SPACE_OVERRIDES } from '../../lib/rulings/chapter-spaces';
import { db, selectAll } from '../../lib/db';
import { EPISODE_TYPE_OVERRIDES, SOURCE_NUMBERING_SHIFTS, COMMUNITY_COUNT_OVERRIDES, translateEpisodeNumber } from '../../lib/resolve';
import { sourceKindOf } from '../../lib/rulings/source-kinds';
import { ANCHOR_SUPPRESSED } from '../../lib/rulings/anchor-suppressed';
import { ALL_RULINGS } from '../../lib/rulings/index';

const OUT = process.argv[2] ?? '/tmp/batch25-ctx';

const TERMINAL = (pin: string, extra = '') => `HONEST TERMINAL (lane A1, G36/G56): ${pin} Deliver (1) the LAST canon/mixed row's anchor — END / START / chapters_adapted / volume, ≥ 2 sources (A4/A10; "pages, not numbers"); (2) its post-series continue (C5 coverage + 1, or C1 in the straddled chapter) with the never-adapted range named for the reader; (3) whether MU's chapter is actually reached by that row (pin redundant, G56) or overstated / another edition (say what MU counted, G37); (4) repairs to stored anchors / types with old → new and evidence — a filler-typed row that in fact adapts source pages is a T28 type repair with 2 sources, never an anchor as stored (A1). ${extra}`;

const GAP = (fence: string, extra = '') => `GAP BLOCK (lane A2, anchor_gap_research): ${fence} Deliver an anchor for EVERY canon/mixed target row — END / START / chapters_adapted / volume, ≥ 2 sources (A4/A10; "pages, not numbers") — or an anchor_hostile entry with the A44 reason; filler-typed rows take nothing (A1) unless you propose the type repair with 2 sources (T28). The two bracketing stored anchors are the fence: a delivered END sits between them in running order, or you REPAIR the fence anchor with old → new and evidence. Continue points where rows skip source material (C2/C3 parity, the unseen range in the note) or end mid-chapter (C1 — any mid-chapter ending, not only at a filler boundary; Sean 2026-08-27). ${extra}`;

// [id, target episodes (OUR numbering), lane, ask]
const NARROW = (ask: string) => `NARROW FOLLOW-UP (lane C): ${ask} Deliver exactly this — anchors (≥ 2 sources, A4/A10) or anchor_hostile for the named rows, repairs with old → new, type corrections under T28, the named continue; rows outside the ask are not yours.`;
const DATES = (ask: string) => `NUMBERING / AIR DATES (lane B, N11 / G53 / G54): ${ask} Output the batch-19 B3 shape to out/airdates/<series>.json: repairs only (air_date / title, old → new, ≥ 2 sources), flags_for_sean for TRUE deviations (G54 acks) and numbering findings, structure.notes = the row → title → date identity table for the span. Never index-join (R20).`;

// [id, target episodes (OUR numbering), lane, ask, wave] — the wave tag is how validate.ts / scan.ts match a verdict file (`<id>-w<N>.json`; no suffix = the series' lowest wave)
const MUPIN = (ask: string) => `MU PIN VERIFICATION (lane L-D, mu_pin_unverified — G31/G32/G37/G56): ${ask} The series' ONLY anchor is an unverified MU frontier pin at the last aired episode. Verify the season END against TWO independent sources (the finale's chapter coverage: fandom episode/chapter pages, ja-WP, vol TOCs — "pages, not numbers", A4/A10): (1) CONFIRMED → deliver the same value as a manual-tier anchor with the citations (and START / chapters_adapted where the sources give pages); (2) WRONG → deliver the corrected anchor with old → new and what MU actually counted (a whole-manga count, another season's endpoint, a continue-pointer stored as an end, ANOTHER EDITION or a franchise-continuous space — name it, G37); (3) NO honest end exists (the finale is anime-original — A1) → anchor_hostile with the type evidence and the honest terminal on the last canon/mixed row. Add the C5 post-series continue (or C1 mid-chapter) with the never-adapted range named. Small task: ONE row plus its continue; rows below the finale are not yours.`;

const IDENTITY = (ask: string) => `IDENTITY (lane I, T21 direction — standings only, NO anchors): ${ask} Deliver type_corrections (≥ 2 sources, T28) + annotations (side_source / adopted{basis} / retconned / divergence) per row or arc, structure.notes = the arc table (arc → episodes → manga chapters → direction → rule id), flags for the forks; anchors: [] — a row that could take one later is a flag. Recap baseline on every row you name (stored type first).`;

const TYPED = (ask: string) => `TYPED BLOCK (lane T, type_default_unclassified — the census line reads, verbatim: "the row's type is the wiki mint's default (canon) and no source has typed it"; G59 path A rows for a season the AFL page does not list; the default is OUR label, not a claim about the episode): ${ask} Deliver, for EVERY target row: (1) its standing under T25-T28 on ≥ 2 independent sources — a type_corrections entry where the default is wrong, and where canon is CONFIRMED say so per row in structure.notes (a confirmed default is a result, never an empty verdict); (2) an anchor — END / START / chapters_adapted / volume, ≥ 2 sources, A4 / A10 / A47, "pages, not numbers" — or an anchor_hostile entry with its A44 basis; (3) annotations for every non-source segment (weight: significant | sliver); (4) a continue only where C1-C3 apply (the block's frontier is derived from the anchors, never delivered as a post-series continue on a season that continues); (5) repairs for a stored title or air_date the pages refute (old → new, ≥ 2 sources; a wiki-minted row can be title-less — old is the empty string); (6) structure.notes = the block's arc ↔ instrument map; flags_for_sean for what only Sean can rule. Rows outside the ask are not yours. THE FORK IS NOT A PREMISE. AniList is down: the context's facts are STAGED — never guess a date, a count or an id.`;

const REZERO_INSTRUMENT = "THE INSTRUMENT IS THE LIGHT NOVEL (T24: source_type light_novel, NO manga link, and NO stored anchor on ANY of this series' 79 rows — you are the first to anchor it): anchors are in LN VOLUME space — end_chapter / start_chapter carry the LN VOLUME number (MF文庫J 長月達平『Re:ゼロから始める異世界生活』, the tankōbon numbering), volume the same number, chapters_adapted the chapters INSIDE the volume as the printed table of contents numbers them (never the web-novel arc/chapter numbering — a different space; say which space every cited page uses: ja-WP's episode list carries 原作 volume ranges per episode, the fandom's episode pages list the light-novel volume and chapter). The per-arc manga comicalizations are DOWNSTREAM licensed works: never the instrument, never a citation for a position (T24: never a fake manga position). AFL's page lists 1-50 only (the chain's retiresWhen) — the target rows carry no AFL claim. The stored air_date and title come from Wikipedia's table (G59) — repair only with ≥ 2 sources.";

// wave 2's reading of the same clause: rows 51-79 are anchored in this space now (§12.155); rows 1-50 are the block
const REZERO_INSTRUMENT_W2 = REZERO_INSTRUMENT.replace("NO stored anchor on ANY of this series' 79 rows — you are the first to anchor it", "rows 51-79 ARE anchored in this space (batch 24 wave 1, §12.155 — the context prints them; the convention is proven) and rows 1-50 are not");

// batch 25's own asks. NO CONTINUE POINTS (RM58, Sean 2026-12-13: the point is derived from the anchors, flowing forward;
// deliver the coverage FACTS and nothing about where a reader continues).
const NOT_MAPPED = (fence: string, extra = '') => `NOT MAPPED (lane A2 — our label, verbatim: "a canon or mixed episode with no chapters stored and no note that says what it adapts"; the type is the filler list's claim and no source has given the row its chapters; the label is OURS, not a claim about the episode): ${fence} Deliver, for EVERY target row, on ≥ 2 independent sources (R3; "pages, not numbers", A4 / A10 / A47): an anchor — END / START / chapters_adapted / volume, confidence high | medium — or an anchor_hostile entry with its A44 basis where what the row adapts has no chapter number, or a type_corrections entry (T28, ≥ 2 sources) where the row is not canon or mixed at all. chapters_adapted lists every chapter the row adapts FOR THE FIRST TIME as a bare number or range, and every chapter it only touches with a qualifier in parentheses that says what kind of touch: a tail of the chapter before ("41 (tail)"), a fragment, a flashback or re-shown material ("1 (flashback, re-shown from ep 4)"), a first half or pages ("180 (first half)"). A re-shown or restaged scene is NEVER a bare number (T28's recap clause). Annotations for every non-source or relocated segment (weight: significant | sliver). The stored anchors on either side are the fence: a delivered END sits between them in running order, or you REPAIR the fence anchor with old → new and evidence (THE FORK IS NOT A PREMISE — the stored endpoint may be the error). NO continue_points: leave the list empty; where an episode ends inside a chapter, say so in chapters_adapted with the page or half. ${extra}`;
const SECOND = (ask: string) => `SECOND SHOWING (lane C — our label, verbatim: "a chapter this row's stored list holds as adapted, more than five below the row's START, that an earlier episode had already adapted"): ${ask} For EACH named row and chapter deliver, on ≥ 2 independent sources, WHICH it is: (a) RE-SHOWN or a flashback to material an earlier episode already adapted — then a repair of chapters_adapted (old → new) that keeps the chapter with its qualifier in parentheses ("1 (flashback, re-shown from ep 4)") and an annotation (recap for re-shown footage, graft for a relocated scene, with the chapter, weight sliver | significant); or (b) FIRST-TIME material of that chapter that no earlier episode adapted — then say which pages or scenes, and whether the EARLIER episode's share needs the repair instead (its list marked partial); or (c) the stored list is simply wrong — a repair with old → new. The stored lists are EVIDENCE the pages must confirm, never a premise. NO continue_points. Rows outside the ask are not yours.`;

// [id, target episodes (OUR numbering), lane, ask, wave] — the wave tag is how validate.ts / scan.ts match a verdict file (`<id>-w<N>.json`; `-w1a` / `-w1b` where a series is split)
export const TARGETS: [string, string, 'A1' | 'A2' | 'C' | 'B' | 'I' | 'T', string, number][] = [
  // ---- batch 25 wave 1 (Sean's go 2026-12-13, RM74) — the episodes behind a continue point, and One Piece's
  ['naruto-shippuden', '1-16', 'A2', NOT_MAPPED(`NARUTO SHIPPUDEN 1-16 (the Kazekage Rescue arc's first half; the series' first stored anchor is ep 32 → END 281, an END alone with no START and no list; the manga's Part II opens at chapter 245 — a fact for the pages to confirm). No stored anchor precedes these rows: the lower fence is the series' own first chapter, the upper fence is the next ask's rows and ep 32.`, `The seam at 16 / 17 is shared with the ask for rows 17-27, 29-31 and must agree across the two files. → naruto-shippuden-w1a.json`), 1],
  ['naruto-shippuden', '17-27,29-31', 'A2', NOT_MAPPED(`NARUTO SHIPPUDEN 17-27 and 29-31 (the Kazekage Rescue arc's second half; ep 28 is filler-typed and is not yours unless the pages refute the type with 2 sources; ep 32 → END 281 is the stored upper fence, an END alone — deliver its START and list as a repair if the pages give them).`, `The seam at 16 / 17 is shared with the ask for rows 1-16 and must agree across the two files. → naruto-shippuden-w1b.json`), 1],
  ['naruto-shippuden', '75-79', 'A2', NOT_MAPPED(`NARUTO SHIPPUDEN 75-79 (stored fences: ep 74 → 318-319 [START 318, END 319]; ep 80 → END 328, an END alone). Stored rows far later go back into this stretch (ep 112 holds 317-318, "Akatsuki thread only"): say which chapters of 320-328 each of 75-79 adapts and which thread of them, so a later row's share can be told from these.`, `→ naruto-shippuden-w1c.json`), 1],
  ['kenichi-the-mightiest-disciple', '40-50', 'A2', NOT_MAPPED(`KENICHI: THE MIGHTIEST DISCIPLE 40-50 (the 2006 TV series' last eleven episodes; stored fences: ep 39 → 103-105; the next stored row is ep 51, an OVA row holding "144, 145 (elements only; bulk of 145 in ep 53)". Ep 55's stored list reads "106-109 (Apachai Flashback arc — the exact chapters the 2006 TV series skipped between our eps 39-40)": confirm or refute on the pages which chapters between 106 and 143 the TV series adapted, in which episode, and which it left out).`, `→ kenichi-the-mightiest-disciple-w1.json`), 1],
  ['one-piece', '46-47,49,68-69,101,174,265,430', 'A2', NOT_MAPPED(`ONE PIECE, nine rows with nothing stored, each fenced by its stored neighbours (the context prints every anchor): 46, 47 (mixed), 49, 68, 69 (mixed), 101 (mixed), 174, 265, 430. Each row stands alone: say what it adapts, or that it adapts nothing with a chapter number (then anchor_hostile with the A44 basis and the annotation that says what it is — a cover-page story is side_story, as stored on 453-456).`, `→ one-piece-w1a.json`), 1],
  ['one-piece', '616,648,657,675,702,711,714-715,745,865,871,900,1045,1109', 'A2', NOT_MAPPED(`ONE PIECE, fourteen rows with nothing stored, each fenced by its stored neighbours (the context prints every anchor): 616, 648, 657 (mixed), 675, 702, 711, 714, 715, 745, 865, 871, 900, 1045, 1109. Stored beside 900: ep 899 holds "913, 915" and ep 901 holds "914-915". Each row stands alone: say what it adapts, or that it adapts nothing with a chapter number (then anchor_hostile with the A44 basis and the annotation that says what it is).`, `→ one-piece-w1b.json`), 1],
  ['one-piece', '18-19,91,176,256,320,325,504,642,654', 'C', SECOND(`ONE PIECE, ten rows, the far-earlier chapter in each stored list: ep 18 "22, 42" (chapter 22); ep 19 "5, 42" (chapter 5); ep 91 "142, 154-155" (142); ep 176 "268, 15, 269" (15); ep 256 "358, 366" (358); ep 320 "358, 435" (358); ep 325 "434, 440-441" (434); ep 504 "1, 589" (1; ep 4 holds "1, 8"); ep 642 "706, 711-712" (706); ep 654 "706, 723" (706).`) + ` → one-piece-w1c.json`, 1],
];

const ranges = (s: string): [number, number][] => s.split(',').map((p) => p.trim()).map((p) => { const [a, b] = p.split('-').map(Number); return [a, b ?? a]; });

async function main() {
  const index: string[] = [];
  for (const [id, range, lane, ask, wave] of TARGETS) {
    // a series with more than one TARGETS entry gets one context file per entry (`<id>-w<wave>-<range>.md`), else `<id>.md`
    const { data: s } = await db.from('series').select('*').eq('id', id).maybeSingle();
    if (!s) { console.log('MISSING', id); continue; }
    const comps = await selectAll<any>('series_components', '*', (q) => q.eq('series_id', id).order('season_order'));
    const anchors = await selectAll<any>('chapter_anchors', 'episode, chapter, start_chapter, chapters_adapted, volume, source, continue_chapter, continue_kind, continue_note, note', (q) => q.eq('series_id', id).order('episode'));
    const ann = await selectAll<any>('episode_annotations', 'episode, kind, basis, chapters, note', (q) => q.eq('series_id', id).order('episode'));
    const eps = await selectAll<any>('episodes', 'number, title, type, air_date, format', (q) => q.eq('series_id', id).order('number'));
    const bounds = s.manga_anilist_id ? await selectAll<any>('volume_boundaries', 'volume, chapter_start, chapter_end', (q) => q.eq('manga_anilist_id', s.manga_anilist_id).order('volume')) : [];
    const flags = await selectAll<any>('ingest_flags', 'id, kind, detail', (q) => q.eq('series_key', id).eq('status', 'open'));
    const { data: afl } = s.afl_slug ? await db.from('ingest_afl_shows').select('raw').eq('slug', s.afl_slug).maybeSingle() : { data: null };
    const aflClaim = new Map<number, string>();
    for (const e of (afl?.raw?.episodes ?? []) as { number: number; type: string }[]) {
      const n = translateEpisodeNumber(id, e.number, 'afl');
      if (n != null) aflClaim.set(n, e.type === 'anime-only-canon' ? 'anime canon' : e.type);
    }
    const rs = ranges(range);
    const inRange = (n: number) => rs.some(([a, b]) => n >= a && n <= b);
    const near = (n: number) => rs.some(([a, b]) => n >= a - 4 && n <= b + 4);
    const kind = sourceKindOf(s.source_type);
    const lines: string[] = [];
    lines.push(`# ${s.title} (series_id: ${id}) — research context, batch 24 (${lane === 'T' ? 'lane T — a typed block: every target row typed and anchored' : lane === 'A1' ? 'the honest terminal' : lane === 'A2' ? 'the gap blocks' : lane === 'C' ? 'narrow follow-ups' : lane === 'I' ? 'identity — standings and direction, no anchors' : 'numbering & dates'}), lane ${lane}`);
    lines.push(`Target episodes (OUR cumulative numbering): ${range}.`);
    lines.push(`ASK: ${ask}`);
    lines.push('');
    lines.push('## The source and its chapter space');
    lines.push(`source kind = ${s.source_type ?? 'UNRULED'} (${kind?.noun ?? '?'}; instrument unit = ${kind?.unit ?? '?'}); manga link AniList ${s.manga_anilist_id ?? 'NONE'} (status ${s.manga_status}); chapter space: total_chapters=${s.total_chapters} latest_known=${s.latest_known_chapters} total_volumes=${s.total_volumes}; mapping_mode=${s.mapping_mode}`);
    {
      const cs = CHAPTER_SPACE_OVERRIDES[s.id];
      if (cs) lines.push(`RULED CHAPTER SPACE (N35): ${cs.chapters} chapters${cs.volumes ? ` / ${cs.volumes} volumes` : ''} — the PRINTED numbering; every stored value below is in it.${cs.sourceShifts?.length ? ` sourceShifts (a source's N → ours): ${cs.sourceShifts.map((x) => `${x.source}: from ${x.from} delta ${x.delta}`).join('; ')} — DELIVER IN THE PRINTED SPACE and state each conversion.` : ''}`);
    }
    lines.push('');
    lines.push('## Entry facts');
    lines.push(`status=${s.status} aired_episodes=${s.aired_episodes} total_episodes=${s.total_episodes}; AniList anime id=${s.anilist_id} (MAL ${s.mal_id})`);
    lines.push(`Components (season_order: anilist_id episodes [kind] label): ${comps.map((c) => `${c.season_order}: ${c.anilist_id} ${c.episode_start ?? 'null'}-${c.episode_end ?? 'null'} [${c.kind}] ${c.label ?? ''}`).join('; ')}`);
    const rul: string[] = [];
    if (EPISODE_TYPE_OVERRIDES[id]) rul.push(`EPISODE_TYPE_OVERRIDES (T6): ${JSON.stringify(EPISODE_TYPE_OVERRIDES[id])}`);
    if (SOURCE_NUMBERING_SHIFTS[id]) rul.push(`SOURCE_NUMBERING_SHIFTS (N11): ${JSON.stringify(SOURCE_NUMBERING_SHIFTS[id])}`);
    if (COMMUNITY_COUNT_OVERRIDES[id]) rul.push(`COMMUNITY_COUNT_OVERRIDES (N3): ${JSON.stringify(COMMUNITY_COUNT_OVERRIDES[id])}`);
    if (ANCHOR_SUPPRESSED[id]) rul.push(`ANCHOR_SUPPRESSED (A44, position-less by ruling): ${JSON.stringify(ANCHOR_SUPPRESSED[id])}`);
    for (const r of ALL_RULINGS.filter((r) => r.seriesId === id)) rul.push(`${r.ruleId} (${r.ruledBy} ${r.ruledOn}): ${JSON.stringify(r.value).slice(0, 160)} — ${r.reason.slice(0, 240)}`);
    lines.push(`Rulings in code (ALL — a verdict that contradicts one is a REPAIR with evidence, never a silent override):\n${rul.map((x) => `  - ${x}`).join('\n') || '  none'}`);
    lines.push('');
    lines.push(`## Existing anchors (ALL ${anchors.length}) — ep→END [START] {chapters_adapted} vol (source) | continue`);
    lines.push(anchors.map((a) => `ep${a.episode}→${a.chapter}${a.start_chapter != null ? ` [${a.start_chapter}]` : ''}${a.chapters_adapted ? ` {${a.chapters_adapted}}` : ''}${a.volume != null ? ` v${a.volume}` : ''} (${a.source})${a.continue_chapter != null ? ` | continue ${a.continue_chapter}${a.continue_kind ? `/${a.continue_kind}` : ''}${a.continue_note ? ` — ${String(a.continue_note).slice(0, 120)}` : ''}` : ''}${a.note && near(a.episode) ? ` — ${String(a.note).slice(0, 200)}` : ''}`).join('\n') || 'none');
    lines.push('');
    const grouped = new Map<string, number[]>();
    for (const a of ann) {
      const k = `${a.kind}${a.basis ? `{${a.basis}}` : ''}${a.chapters ? ` {${a.chapters}}` : ''}: ${(a.note ?? '').slice(0, 220)}`;
      if (!grouped.has(k)) grouped.set(k, []);
      grouped.get(k)!.push(a.episode);
    }
    lines.push(`## Existing annotations (${ann.length} rows, ${grouped.size} facts)`);
    lines.push([...grouped].map(([k, e2]) => `eps ${e2.length > 8 ? `${e2[0]}-${e2[e2.length - 1]} (${e2.length})` : e2.join(',')} ${k}`).join('\n') || 'none');
    lines.push('');
    lines.push(`## Volume boundaries (${bounds.length})`);
    lines.push(bounds.map((b) => `v${b.volume}: ${b.chapter_start}-${b.chapter_end ?? '?'}`).join(', ') || 'none');
    lines.push('');
    lines.push(`## TARGET rows — number [stored type | AFL's claim] title (air_date)   ← each needs an anchor, an anchor_hostile entry, or a stated A1 reason`);
    lines.push(eps.filter((e) => inRange(e.number)).map((e) => `${e.number} [${e.type} | AFL: ${aflClaim.get(e.number) ?? '—'}] ${e.title || '(no title)'}${e.air_date ? ` (${e.air_date})` : ''}`).join('\n') || 'no target rows');
    lines.push('');
    lines.push('## Rows near the range (orientation)');
    lines.push(eps.filter((e) => near(e.number) && !inRange(e.number)).map((e) => `${e.number} [${e.type} | AFL: ${aflClaim.get(e.number) ?? '—'}] ${e.title || '(no title)'}`).join('\n') || 'none');
    lines.push('');
    lines.push('## Open flags');
    lines.push(flags.map((f) => `#${f.id} [${f.kind}] ${JSON.stringify(f.detail).slice(0, 400)}`).join('\n') || 'none');
    const dup = TARGETS.filter((t) => t[0] === id).length > 1;
    writeFileSync(`${OUT}/${id}${dup ? `-w${wave}-${range.replace(/[^0-9a-z]+/gi, '_')}` : ''}.md`, lines.join('\n'));
    index.push(`${lane}  ${id} ${range} — anchors ${anchors.length}, rows ${eps.length}, kind ${s.source_type}`);
  }
  console.log(index.join('\n'));
}
if (process.argv[1]?.endsWith('context.ts')) main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
