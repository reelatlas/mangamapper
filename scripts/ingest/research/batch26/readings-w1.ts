// Batch 26 wave 1 (RM89's first pass): the readings of the ten ruled lists (rulings-w1.ts, my rulings of 2026-12-16), or
// with --map saint-seiya of Saint Seiya's four (rulings-w1-saint-seiya.ts, a dry run until I rule on it), or with
// --map w2 of the four lists of waves 2 to 4 (rulings-w2.ts, my call 44 of 2026-12-16), or with --map w5 of the ten
// lists of wave 5 (rulings-w5.ts, my call 51 of 2026-12-16), or with --map w6 of the five lists of wave 6, the
// fan-scan trial (rulings-w6.ts, a dry run until I rule on it),
// exported from the verdict files in the reading contract's shape for the one path a reading takes to episode_chapters
// (apply-episode-chapter-readings.ts). Read-only on the database: it reads files and writes files.
// A packet file holds every list of its series that waits for a reading, and the check holds a reading to answer each
// of them (lib/episode-chapter-readings.ts#checkReading); these readings answer only the ten. So beside the readings it
// writes the packet files scoped to the ten lists, each list copied from the packets unchanged, as hold.py scopes them:
// the apply holds those to chapter_anchors as it holds any packet (staleLists), and no other list of the series is read.
// Each reading file is named as the packet file that holds its lists (<series>.json, or <series>.part-<n>.json).
// Refused, nothing written: a ruled list the packets do not hold, or one whose packet sentence is not the verdict's
// sentence_after (the sentence apply has not landed, or the packets are older than it).
//   --map main|saint-seiya|w2|w5|w6|w6-rok  which map's lists (required): apply-w1.ts's ten, apply-w1-saint-seiya.ts's four,
//                               apply-w2.ts's four, or apply-w5.ts's ten
//   --packets <folder>          episode-chapter-packets.ts's output, made AFTER that map's apply
//   --readings <folder>         where the readings go: the kept folder, a repo path (rows name it as their verdict)
//   --scoped-packets <folder>   where the scoped packet files go (the session's scratch folder: they hold stored state)
//   npx tsx scripts/ingest/research/batch26/readings-w1.ts --map main --packets <p> --readings scripts/ingest/research/batch26/readings-w1 --scoped-packets <s>
// The sequence after the sentence apply:
//   1. npx tsx --env-file=.env.ingest scripts/ingest/episode-chapter-packets.ts --out <p> --series attack-on-titan,black-lagoon,golden-kamuy,kamisama-kiss,ranking-of-kings
//   2. this script, as above (for Saint Seiya: --map saint-seiya, --series saint-seiya-knights-of-the-zodiac in step 1,
//      and the readings in scripts/ingest/research/batch26/readings-w1-saint-seiya; for waves 2 to 4: --map w2,
//      --series ajin-demi-human,inuyasha,reborn,world-trigger in step 1, and the readings in
//      scripts/ingest/research/batch26/readings-w2; for wave 5: --map w5, --series a-certain-scientific-railgun,beastars,
//      fairy-tail,gantz,hajime-no-ippo-the-fighting,kingdom,naruto-shippuden,to-love-ru,vampire-knight in step 1, and the
//      readings in scripts/ingest/research/batch26/readings-w5; for wave 6: --map w6, --series btooom,
//      fist-of-the-blue-sky-regenesis,heavens-lost-property,orange,we-never-learn-bokuben in step 1, and the readings in
//      scripts/ingest/research/batch26/readings-w6)
//   3. npx tsx scripts/ingest/check-episode-chapter-readings.ts --packets <s> --readings scripts/ingest/research/batch26/readings-w1
//   4. npx tsx --env-file=.env.ingest scripts/ingest/apply-episode-chapter-readings.ts --packets <s> --readings scripts/ingest/research/batch26/readings-w1 --verdict scripts/ingest/research/batch26/readings-w1 --dry-run --out <f> --research-out <g>
//   5. the apply line step 4 prints (--replace added by hand only where it names positions to replace, after reading them)
// RM96 piece 3 (my ruling of 2026-12-17, call 79): each reading list carries `sources`, the verdict list's own sources
// as read-from entries (lib/read-from/from-verdict.ts#readFromOfVerdict, the back-fill's same rule), less `written_by`
// and `verdict`, which the apply sets as it sets its rows'. A list whose verdict has no sources exports none, and an
// entry no row can be made of is left out; this script says both. Nothing else it exports changes.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { readPacketFolder, type Packet, type PacketFile, type ReadingReadFrom } from '../../lib/episode-chapter-readings';
import { readFromOfVerdict } from '../../lib/read-from/from-verdict';
import { OUT, RULED_LISTS } from './rulings-w1';
import { SS_RULED_LISTS } from './rulings-w1-saint-seiya';
import { W2_RULED_LISTS } from './rulings-w2';
import { W5_RULED_LISTS } from './rulings-w5';
import { W6_RULED_LISTS } from './rulings-w6';
import { W6_ROK_RULED_LISTS } from './rulings-w6-rok';
import { W6_KINGDOM_RULED_LISTS } from './rulings-w6-kingdom';
import { W6_ARMS_RULED_LISTS } from './rulings-w6-arms';
import { W6_RELIFE_RULED_LISTS } from './rulings-w6-relife';

const NAME = '[batch26 readings-w1]';
/** each --map's ruled lists */
const MAPS = { main: RULED_LISTS, 'saint-seiya': SS_RULED_LISTS, w2: W2_RULED_LISTS, w5: W5_RULED_LISTS, w6: W6_RULED_LISTS, 'w6-rok': W6_ROK_RULED_LISTS, 'w6-kingdom': W6_KINGDOM_RULED_LISTS, 'w6-arms': W6_ARMS_RULED_LISTS, 'w6-relife': W6_RELIFE_RULED_LISTS } as const;
const flag = (name: string) => { const i = process.argv.indexOf(name); const v = i < 0 ? null : process.argv[i + 1]; return v && !v.startsWith('--') ? v : null; };
const refuse = (why: string) => { console.error(`${NAME} refused: ${why}`); process.exitCode = 2; };

type VerdictList = { episode: number; answer: string; sentence_after: string | null; reading: { episode: number; sentence: string } | null; sources?: unknown[] };

/** a verdict list's sources as a reading's `sources` (RM96): the rows readFromOfVerdict makes, less the two columns the
 * apply sets (written_by, verdict); with what it said of them */
function readingSources(l: VerdictList, here: string, say: (s: string) => void): ReadingReadFrom[] | undefined {
  if (!l.sources?.length) { say(`  ${here}: the verdict's list has no sources; the reading carries none`); return undefined; }
  const r = readFromOfVerdict(l.sources, { writtenBy: 'manual', verdict: null });
  for (const u of r.unplaced) say(`  ${here}: source ${u.index} left out: ${u.reason}`);
  if (r.folded) say(`  ${here}: ${r.folded} of ${l.sources.length} source entries cite a page already cited, folded into it`);
  if (!r.entries.length) { say(`  ${here}: no source could be made a row; the reading carries none`); return undefined; }
  return r.entries.map(({ written_by: _w, verdict: _v, ...rest }) => rest);
}

function main() {
  const map = flag('--map');
  if (!map || !Object.hasOwn(MAPS, map)) return refuse(`--map ${Object.keys(MAPS).join('|')} is required`);
  const lists = MAPS[map as keyof typeof MAPS];
  const packets = flag('--packets'), readings = flag('--readings'), scoped = flag('--scoped-packets');
  if (!packets || !existsSync(packets)) return refuse('--packets <folder> is required and must exist');
  for (const [k, v] of [['--readings', readings], ['--scoped-packets', scoped]] as const) {
    if (!v) return refuse(`${k} <folder> is required`);
    if (existsSync(v) && readdirSync(v).length) return refuse(`${k} ${v} already holds files; give an empty or new folder`);
  }
  const files: PacketFile[] = readPacketFolder({ files: (d) => readdirSync(d), text: (p) => readFileSync(p, 'utf8') }, packets);
  const faults: string[] = [], said: string[] = [];
  // by packet file: its scoped packet and its reading
  const out = new Map<string, { packet: Packet; reading: { series_id: string; lists: unknown[] } }>();
  for (const r of lists) {
    const v = JSON.parse(readFileSync(`${OUT}/${r.file}`, 'utf8')) as { series_id: string; lists: VerdictList[] };
    const l = v.lists.find((x) => x.episode === r.list);
    if (!l || l.answer !== 'settled' || !l.reading || l.reading.sentence !== l.sentence_after) { faults.push(`${r.series} ep ${r.episode}: the verdict's list is not a settled reading of its sentence_after`); continue; }
    const holding = files.filter((f) => f.packet.series_id === r.series && f.packet.lists.some((x) => x.episode === r.episode));
    if (holding.length !== 1) { faults.push(`${r.series} ep ${r.episode}: ${holding.length} packet files hold the list; one expected (does the new sentence still wait for a reading?)`); continue; }
    const f = holding[0], pl = f.packet.lists.find((x) => x.episode === r.episode)!;
    if (pl.sentence !== l.sentence_after) { faults.push(`${r.series} ep ${r.episode}: the packet holds ${JSON.stringify(pl.sentence)}, the verdict's sentence_after is ${JSON.stringify(l.sentence_after)}; apply the sentences, then make the packets again`); continue; }
    const got = out.get(f.name) ?? { packet: { ...f.packet, lists: [] }, reading: { series_id: f.packet.series_id, lists: [] } };
    got.packet.lists.push(pl);
    const sources = readingSources(l, `${r.series} ep ${r.episode}`, (x) => said.push(x));
    got.reading.lists.push(sources ? { ...l.reading, sources } : l.reading);
    out.set(f.name, got);
  }
  if (faults.length) { for (const x of faults) console.error(`  ${x}`); return refuse(`${faults.length} ruled lists cannot be exported; nothing written`); }
  mkdirSync(readings!, { recursive: true }); mkdirSync(scoped!, { recursive: true });
  for (const [name, { packet, reading }] of out) {
    writeFileSync(`${scoped}/${name}.json`, `${JSON.stringify(packet, null, 2)}\n`);
    writeFileSync(`${readings}/${name}.json`, `${JSON.stringify(reading, null, 2)}\n`);
  }
  console.log(`${NAME} ${lists.length} lists in ${out.size} files: readings to ${readings}, scoped packets to ${scoped}`);
  for (const x of said) console.log(x);
}
main();
