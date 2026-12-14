// gen-labels — generate docs/labels.md from the label records (RM58 wave 4b stage 1).
// By block, then a question with its one-line question and its values. Never edit
// the output by hand; the records under scripts/ingest/lib/labels/ are the truth.
//   npx tsx scripts/restructure/gen-labels.ts

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LABELS_BASELINE, LABEL_QUESTIONS, OUTSIDE, question } from '../ingest/lib/labels';
import type { StoredOutside, StoredWord } from '../ingest/lib/labels';

const esc = (s: string) => String(s).replace(/\|/g, '\\|').replace(/\n+/g, ' ');
const word = (k: string | null | undefined) => (k === null || k === undefined ? 'nothing set' : `\`${k}\``);
const storedAs = (s: StoredWord) => `\`${s.table}.${s.column}\` ${word(s.key)}${s.who !== 'rule' ? ` [${s.who}]` : ''}${s.how ? ` (${s.how})` : ''}`;
const outsideAs = (o: StoredOutside) => (o.joinedBy ? `several joined by \`${o.joinedBy}\`` : word(o.key));

function main() {
  const L: string[] = [];
  const values = LABEL_QUESTIONS.flatMap((q) => q.values);
  const count = (s: string) => values.filter((v) => v.status === s).length;
  L.push('# Labels — the words that classify an episode, a series and a related work', '');
  L.push(`> GENERATED from \`scripts/ingest/lib/labels/*.ts\` by \`scripts/restructure/gen-labels.ts\` — do not edit by hand. A word is added, renamed or retired in its record; \`labels.test.ts\` holds the records to the baseline of ${LABELS_BASELINE} (RM58).`, '');
  L.push(`- questions: ${LABEL_QUESTIONS.length} · values: ${values.length} (in use ${count('in_use')} · agreed ${count('agreed')} · retired ${count('retired')}) · stored words on a value: ${values.reduce((n, v) => n + v.stored.length, 0)} · stored words on no value: ${OUTSIDE.length}`, '');
  const blocks = [...new Set(LABEL_QUESTIONS.map((q) => q.block))];
  for (const block of blocks) {
    L.push(`## ${block}`, '');
    for (const q of LABEL_QUESTIONS.filter((x) => x.block === block)) {
      L.push(`### ${q.name}`, '', `${esc(q.asks)} · \`${q.id}\` · ${esc(q.many)}`, '');
      if (q.said) L.push(`> ${esc(q.said)}`, '');
      L.push('| label | stored key | what it means | status | stored today as |', '|---|---|---|---|---|');
      for (const v of q.values) {
        const status = v.status === 'retired' && v.successor ? `retired → ${question(v.successor.question)?.name}: ${question(v.successor.question)?.values.find((x) => x.key === v.successor!.key)?.label}` : v.status.replace('_', ' ');
        const today = [...v.stored.map(storedAs), ...(v.ruled ?? []).map((r) => `my rulings: “${r.word}”`)].join('; ');
        const means = [v.means, v.note].filter(Boolean).join(' — ');
        L.push(`| ${esc(v.label)} | \`${v.key}\` | ${esc(means)} | ${esc(status)} (${v.agreedAt}) | ${esc(today)} |`);
      }
      L.push('');
    }
  }
  L.push('## Stored words that land on no label', '', 'A column left empty on purpose, and AniList\'s own relation words, kept as AniList gives them.', '');
  L.push('| stored in | word | kept as | how |', '|---|---|---|---|');
  for (const o of OUTSIDE) L.push(`| \`${o.table}.${o.column}\` | ${outsideAs(o)} | ${o.kind === 'left_empty' ? 'left empty' : 'kept'} | ${esc(o.how ?? '')} |`);
  L.push('');
  writeFileSync(join(process.cwd(), 'docs/labels.md'), L.join('\n'));
  console.log(`docs/labels.md: ${LABEL_QUESTIONS.length} questions, ${values.length} values`);
}

main();
