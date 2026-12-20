// RM81 wave 1 (my call of 2026-12-20): Tokyo Ghoul's package, the entries of rulings-tokyo-ghoul.ts (P10): the √A
// divergence's chapters and words on rows 13-24 through lib/annotation-research-write.ts, the one write; and the three
// live map edits of the same commit read back beside what is stored: the ruled split's series (lib/rulings/ruled-splits.ts,
// read by afg-extend), ep 20's air date (lib/rulings/air-dates.ts, G53: written by filterEpisodeRows and the heal's
// assert-overrides) and the chain override's reason (lib/rulings/override-chains.ts). Built 2026-12-20 to a DRY RUN put
// to me; --apply only on my ruling of it.
//   --dry-run                     prints every plan, stored first, every refusal, one hash and the apply line
//   --apply --expect-plan H       writes the corrections only if the plan hashes to H and nothing is refused
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-tokyo-ghoul.ts --dry-run
// After it: `npm run heal` (the air date), then the census.
import { createHash } from 'node:crypto';
import { db, selectAll } from '../../lib/db';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type StoredAnnotation } from '../../lib/annotation-research-write';
import { AIR_DATE_OVERRIDES } from '../../lib/rulings/air-dates';
import { ENTRIES as CHAINS } from '../../lib/rulings/override-chains';
import { ENTRIES as SPLITS } from '../../lib/rulings/ruled-splits';
import { AIR_DATE, ANNOTATIONS, CHAIN_REASON_NAMES, S, SPLIT } from './rulings-tokyo-ghoul';

const NAME = '[rm81 apply-tokyo-ghoul]';
const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));
const say = (s = '') => console.log(s);

function readMode(argv: readonly string[]): { mode: 'dry' } | { mode: 'apply'; expectPlan: string } | { refused: string } {
  const dry = argv.includes('--dry-run'), apply = argv.includes('--apply');
  if (dry === apply) return { refused: 'exactly one of --dry-run and --apply' };
  if (dry) return { mode: 'dry' };
  const i = argv.indexOf('--expect-plan');
  const h = i >= 0 ? argv[i + 1] : undefined;
  return h ? { mode: 'apply', expectPlan: h } : { refused: '--apply needs --expect-plan H from the dry run' };
}

async function main() {
  const mode = readMode(process.argv);
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  say(`${NAME} ${mode.mode === 'dry' ? 'DRY RUN, nothing written' : 'APPLY'}`);

  // 1. the √A divergence (ask 2)
  const stored = await selectAll<StoredAnnotation>('episode_annotations', 'series_id, episode, kind, chapters, note, basis, origin', (x) => x.eq('series_id', S).order('episode'));
  const aplan = planAnnotationCorrections(stored, ANNOTATIONS);
  say('\n1. the divergence on rows 13-24 (lib/annotation-research-write.ts#planAnnotationCorrections)');
  for (const c of ANNOTATIONS) {
    const r = stored.find((x) => x.episode === c.episode && x.kind === c.kind);
    say(`  ep ${c.episode} ${c.kind} — stored: chapters ${q(r?.chapters)}, origin ${r?.origin ?? 'no row'}, note ${q(r?.note)}`);
  }
  for (const p of aplan.positions) say(`  -> ep ${p.episode}: chapters ${q(p.expect.chapters)} -> ${q(p.set.chapters)}; the note gains its clause after ' | '`);
  say(`  the clause: ${q(ANNOTATIONS[0].words)}`);
  for (const s of aplan.standing) say(`  STANDS ${s}`);
  for (const r of aplan.refused) say(`  REFUSED ${r}`);

  // 2. the live maps of the same commit
  const notEdited: string[] = [];
  say('\n2. the live maps (edited in this commit; written by their own readers)');
  const split = SPLITS.find((e) => e.seriesId === S);
  say(`  ruled split (I20, lib/rulings/ruled-splits.ts): splitOffSeries ${q(SPLIT.from)} -> ${q(split?.value.splitOffSeries)}, splitAt ${split?.value.splitAt}`);
  if (split?.value.splitOffSeries !== SPLIT.to || split.value.splitAt !== SPLIT.splitAt) notEdited.push('ruled-splits.ts');
  const re = await selectAll<{ id: string }>('series', 'id', (x) => x.eq('id', SPLIT.to));
  say(`    series ${SPLIT.to}: ${re.length ? 'stored' : 'NOT STORED'}`);
  if (!re.length) notEdited.push(`series ${SPLIT.to} is not stored`);
  const ep = await selectAll<{ number: number; air_date: string | null }>('episodes', 'number, air_date', (x) => x.eq('series_id', S).eq('number', AIR_DATE.episode));
  const ruled = AIR_DATE_OVERRIDES[S]?.[AIR_DATE.episode];
  say(`  air date (G53, lib/rulings/air-dates.ts): ep ${AIR_DATE.episode} stored ${ep[0]?.air_date ?? 'no row'} (the verdict read ${AIR_DATE.stored}) -> the map holds ${ruled ?? 'nothing'}${ruled === AIR_DATE.ruled ? '; the heal writes it' : ' (NOT EDITED)'}`);
  if (ruled !== AIR_DATE.ruled) notEdited.push('air-dates.ts');
  const chain = CHAINS.find((e) => e.seriesId === S);
  say(`  chain override (I24, lib/rulings/override-chains.ts): ids ${JSON.stringify(chain?.value)}; the reason ${chain?.reason.includes(CHAIN_REASON_NAMES) ? `names ${CHAIN_REASON_NAMES}` : `DOES NOT NAME ${CHAIN_REASON_NAMES}`}`);
  if (!chain?.reason.includes(CHAIN_REASON_NAMES)) notEdited.push('override-chains.ts');
  for (const n of notEdited) say(`  REFUSED ${n}: no apply until the map holds the ruling`);

  const refused = aplan.refused.length + notEdited.length;
  const hash = createHash('sha256').update([aplan.hash, JSON.stringify(split?.value ?? null), JSON.stringify(ruled ?? null), chain?.reason ?? ''].join('|')).digest('hex').slice(0, 12);
  say(`\n${NAME} plans: corrections ${aplan.positions.length} (${aplan.hash}); maps read back 3; ${refused} refused or held; package ${hash}`);
  if (mode.mode === 'dry') {
    say(refused ? '\nNo apply line: a refusal or a hold stands.' : `\nTo write it, on my ruling only: npx tsx --env-file=.env.ingest scripts/ingest/research/rm81/apply-tokyo-ghoul.ts --apply --expect-plan ${hash}`);
    return;
  }
  if (refused) throw new Error(`${refused} refused or held; nothing written`);
  if (hash !== mode.expectPlan) throw new Error(`the package hashes ${hash}, the run expected ${mode.expectPlan}; dry-run again. Nothing written`);
  await applyAnnotationCorrections({ client: db as unknown as AnnotationClient, plan: aplan, log: (s) => say(s) });
  say(`${NAME} written; next: npm run heal (the air date), then the census`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
