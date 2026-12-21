// The labels registry held to the frozen baseline LABELS_BASELINE names (labels/index.ts). Each move of the baseline
// is a script of its own (scripts/restructure/labels-baseline-*.ts).
// The words are Sean's, so a record that drifts from the baseline fails here until the baseline itself is moved on his word.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LABELS_BASELINE, LABEL_QUESTIONS, OUTSIDE, columns, isKnown, question, resolveStored, strongestWho, valueOf } from './index';
import { EPISODE_CHAPTER_CERTAINTIES, EPISODE_CHAPTER_EXTENTS, EPISODE_CHAPTER_PLACEMENTS, EPISODE_CHAPTER_SOURCE_KINDS, EPISODE_CHAPTER_WRITERS } from '../episode-chapters';

// vitest runs from the repo root (vite.config.ts); the test environment's import.meta.url is not a file URL
const BASE = resolve(process.cwd(), 'scripts/ingest/lib/labels/baseline', LABELS_BASELINE);
type SeedQuestion = { block: string; name: string; many: string; answers: string; said?: string; values: [string, string, string][] };
type Seed = { retired_since: [string, string, string][]; questions: SeedQuestion[] };
type MapTarget = { question: string; value: string; n: number; who: string; how: string };
type MapLine = { word: string; stored: string | null; n: number; targets: MapTarget[]; who: string };
const SEED: Seed = JSON.parse(readFileSync(resolve(BASE, 'structure.json'), 'utf8'));
const MAP: MapLine[] = readFileSync(resolve(BASE, 'map.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));

const TABLES: Record<string, string> = { episodes: 'episodes', annotations: 'episode_annotations', anchors: 'chapter_anchors', series: 'series', components: 'series_components', works: 'watch_order_entries', relations: 'series_relations', correspondence: 'episode_correspondence', arcs: 'series_arcs', boundaries: 'volume_boundaries', episode_chapters: 'episode_chapters', episode_chapters_read_from: 'episode_chapters_read_from' };
const snake = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
const SAMPLE_JOINED = 'SIDE_STORY/SEQUEL';
const where = (line: MapLine) => {
  const [short, column] = line.stored!.split('.');
  const key = line.word === 'nothing set' ? null : line.word === 'several joined' ? SAMPLE_JOINED : line.word;
  return { table: TABLES[short], column, key };
};
const RETIRED_IN_MAP = MAP.filter((l) => l.targets.some((t) => t.question === 'Retired'));
const sortT = (ts: { question: string; value: string }[]) => [...ts].sort((a, b) => `${a.question}/${a.value}`.localeCompare(`${b.question}/${b.value}`));

describe('the registry against structure.json', () => {
  it('has every question, with its name, question, block, many and said', () => {
    // the registry is by block; the seed adds call 8's question at its end
    expect(LABEL_QUESTIONS.map((q) => q.name).sort()).toEqual(SEED.questions.map((q) => q.name).sort());
    for (const s of SEED.questions) {
      const q = question(snake(s.name));
      expect(q, s.name).toBeDefined();
      expect([q!.name, q!.asks, q!.block, q!.many, q!.said]).toEqual([s.name, s.answers, s.block, s.many, s.said]);
    }
  });

  it('has every value, with its label, meaning and where it was agreed, character for character', () => {
    for (const s of SEED.questions) {
      const live = question(snake(s.name))!.values.filter((v) => v.status !== 'retired');
      expect(live.map((v) => [v.label, v.means, v.agreedAt]), s.name).toEqual(s.values);
      for (const v of live) expect(v.key).toBe(snake(v.label));
    }
  });

  it('has no record the baseline lacks: every retired value is in retired_since or a Retired row of the map', () => {
    const allowed = new Set([...SEED.retired_since.map(([q, w]) => `${snake(q)}/${snake(w)}`)]);
    for (const l of RETIRED_IN_MAP) {
      const { table, column } = where(l);
      const home = LABEL_QUESTIONS.find((q) => q.values.some((v) => v.status !== 'retired' && v.stored.some((s) => s.table === table && s.column === column)))!;
      allowed.add(`${home.id}/${snake(l.word)}`);
    }
    const retired = LABEL_QUESTIONS.flatMap((q) => q.values.filter((v) => v.status === 'retired').map((v) => `${q.id}/${v.key}`));
    expect(retired.sort()).toEqual([...allowed].sort());
  });

  it('keeps the words of retired_since retired, with their reason', () => {
    for (const [q, w, reason] of SEED.retired_since) {
      const v = valueOf(snake(q), snake(w))!;
      expect(v.label).toBe(w);
      expect(v.status).toBe('retired');
      expect(`${v.agreedAt}: ${v.note}`).toBe(reason);
    }
  });

  it('names a successor that is a value of the registry', () => {
    const withSuccessor = LABEL_QUESTIONS.flatMap((q) => q.values.filter((v) => v.successor));
    expect(withSuccessor.map((v) => v.key)).toEqual(['manga_only']);
    for (const v of withSuccessor) expect(valueOf(v.successor!.question, v.successor!.key)?.status).not.toBe('retired');
    expect(valueOf('a_parallel_telling_an_episode', 'manga_only')!.successor).toEqual({ question: 'a_parallel_telling_an_arc', key: 'manga_alone' });
  });
});

describe('the registry against map.jsonl', () => {
  it.each(MAP.map((l, i) => [i + 1, l] as const).filter(([, l]) => l.stored))('line %i resolves to what the map says', (_n, line) => {
    const { table, column, key } = where(line);
    const r = resolveStored(table, column, key);
    const qs = new Set(line.targets.map((t) => t.question));
    if (qs.has('Left empty')) return expect(r).toEqual({ kind: 'left_empty' });
    if (qs.has("AniList's own words")) return expect(r).toEqual({ kind: 'kept' });
    if (qs.has('Retired')) return expect(r).toEqual({ kind: 'retired' });
    const targets = line.targets.flatMap((t) => t.value.split(' or ').map((label) => ({ question: snake(t.question), value: snake(label) })));
    expect(r.kind).toBe('lands');
    if (r.kind !== 'lands') return;
    expect(sortT(r.targets)).toEqual(sortT(targets));
    expect(r.who).toBe(line.who);
  });

  it('records every word used only in rulings on the value the map names', () => {
    for (const line of MAP.filter((l) => !l.stored)) {
      for (const t of line.targets) {
        const v = valueOf(snake(t.question), snake(t.value))!;
        expect(v.ruled?.find((r) => r.word === line.word), line.word).toMatchObject({ who: t.who });
      }
    }
  });

  it('holds no stored word the map does not have', () => {
    const inMap = new Set(MAP.filter((l) => l.stored).map((l) => { const w = where(l); return `${w.table}.${w.column}=${l.word === 'several joined' ? '/' : w.key}`; }));
    for (const q of LABEL_QUESTIONS) for (const v of q.values) for (const s of v.stored) expect(inMap.has(`${s.table}.${s.column}=${s.key}`), `${q.id}/${v.key}: ${s.table}.${s.column}=${s.key}`).toBe(true);
    for (const o of OUTSIDE) expect(inMap.has(`${o.table}.${o.column}=${o.joinedBy ?? o.key}`)).toBe(true);
  });

  it("adds each line's targets up to the line's rows", () => {
    for (const [i, l] of MAP.entries()) expect(l.targets.reduce((n, t) => n + t.n, 0), `line ${i + 1}: ${l.word} in ${l.stored}`).toBe(l.n);
  });

  it('covers exactly the columns the map names', () => {
    expect(columns()).toEqual([...new Set(MAP.filter((l) => l.stored).map((l) => { const w = where(l); return `${w.table}.${w.column}`; }))].sort());
  });
});

describe('the records themselves', () => {
  it('keeps keys unique within a question and ids across questions', () => {
    const ids = LABEL_QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of LABEL_QUESTIONS) {
      expect(q.id).toBe(snake(q.name));
      const keys = q.values.map((v) => v.key);
      expect(new Set(keys).size, q.id).toBe(keys.length);
    }
  });

  it('asks every question as a question', () => {
    for (const q of LABEL_QUESTIONS) expect(q.asks.endsWith('?'), q.id).toBe(true);
  });

  it('calls a value in use exactly when a stored word lands on it today', () => {
    for (const q of LABEL_QUESTIONS) for (const v of q.values) if (v.status !== 'retired') expect(v.status, `${q.id}/${v.key}`).toBe(v.stored.length ? 'in_use' : 'agreed');
  });

  it('derives a key from its label', () => {
    expect(valueOf('accepted_as_canon', 'accepted_by_the_author')?.label).toBe('Accepted, by the author');
    expect(valueOf('series_relation', 'spin_off')?.label).toBe('Spin-off');
    expect(valueOf('format', 'tv_short')?.label).toBe('TV short');
    expect(question('the_anime_s_run')?.name).toBe("The anime's run");
  });
});

describe('resolveStored', () => {
  it('reads one stored word by its column', () => {
    expect(resolveStored('episodes', 'format', 'recap')).toEqual({ kind: 'lands', targets: [{ question: 'format', value: 'recap' }], who: 'rule' });
    expect(resolveStored('episode_annotations', 'kind', 'recap')).toEqual({ kind: 'lands', targets: [{ question: 'from', value: 'recap_of_earlier_episodes' }], who: 'rule' });
    // since W15 (2026-12-14) every manual chapter position is Researched; Ruled is written from here on
    expect(resolveStored('chapter_anchors', 'source', 'manual')).toEqual({ kind: 'lands', targets: [{ question: 'certainty', value: 'researched' }], who: 'rule' });
    expect(resolveStored('chapter_anchors', 'continue_source', 'manual')).toEqual({ kind: 'lands', targets: [{ question: 'certainty', value: 'researched' }, { question: 'certainty', value: 'ruled' }], who: 'rule' });
    expect(resolveStored('episodes', 'minted_by', 'manual')).toEqual({ kind: 'lands', targets: [{ question: 'certainty', value: 'ruled' }], who: 'rule' });
  });

  it('reads a null as nothing set, by its column', () => {
    expect(resolveStored('episodes', 'format', null)).toEqual({ kind: 'lands', targets: [{ question: 'format', value: 'not_known_yet' }], who: 'rule' });
    expect(resolveStored('series', 'source_relation', undefined)).toEqual({ kind: 'lands', targets: [{ question: 'relation_to_its_source', value: 'anime_first' }], who: 'rule' });
    expect(resolveStored('chapter_anchors', 'continue_kind', null)).toEqual({ kind: 'left_empty' });
    expect(resolveStored('episodes', 'type', null)).toEqual({ kind: 'unknown' });
  });

  it('reads the retired words, the kept words and several joined', () => {
    expect(resolveStored('chapter_anchors', 'continue_kind', 'parity')).toEqual({ kind: 'retired' });
    expect(resolveStored('episode_correspondence', 'alignment', 'manga_only')).toEqual({ kind: 'retired' });
    expect(resolveStored('watch_order_entries', 'relation', 'SEQUEL')).toEqual({ kind: 'kept' });
    expect(resolveStored('watch_order_entries', 'relation', 'SEQUEL/PREQUEL')).toEqual({ kind: 'kept' });
  });

  it('carries the strongest who of a split word', () => {
    // since W7 (2026-12-14) no stored word lands by a fix (none's 57 are Not read yet, Outlaw Star keeps Publishing),
    // so the ranking is held on its own data and the records on what they now say
    expect(strongestWho(['rule', 'fix', 'look'])).toBe('fix');
    expect(strongestWho(['rule', 'look', 'rule'])).toBe('look');
    expect(strongestWho(['rule', 'rule'])).toBe('rule');
    expect(strongestWho([])).toBe('rule');
    expect(resolveStored('series', 'manga_status', 'discontinued')).toEqual({ kind: 'lands', targets: [{ question: 'source_status', value: 'discontinued' }], who: 'rule' }); // RM79
    expect(valueOf('source_status', 'discontinued')).toMatchObject({ label: 'Discontinued', means: 'Stopped without an ending', agreedAt: 'RM79' });
    expect(resolveStored('series', 'manga_status', 'publishing')).toEqual({ kind: 'lands', targets: [{ question: 'source_status', value: 'publishing' }], who: 'rule' });
    expect(resolveStored('series', 'manga_status', 'none')).toEqual({ kind: 'lands', targets: [{ question: 'source_status', value: 'none' }, { question: 'source_status', value: 'not_read_yet' }], who: 'rule' });
    expect(resolveStored('episode_annotations', 'kind', 'divergence')).toMatchObject({ kind: 'lands', who: 'look' });
  });

  // the continue point in the words of 2026-12-15 (RM58 L1 to L9); the keys renamed with the labels, since nothing
  // outside the registry read the old ones
  it('reads open as Partially adapted (RM58 L1)', () => {
    expect(resolveStored('chapter_anchors', 'continue_kind', 'open')).toEqual({ kind: 'lands', targets: [{ question: 'continue_point', value: 'partially_adapted' }], who: 'rule' });
    expect(valueOf('continue_point', 'partially_adapted')?.label).toBe('Partially adapted');
    expect(valueOf('continue_point', 'mid_chapter')).toBeUndefined();
  });

  it('reads post_series as Last episode (RM58 L2)', () => {
    expect(resolveStored('chapter_anchors', 'continue_kind', 'post_series')).toEqual({ kind: 'lands', targets: [{ question: 'continue_point', value: 'last_episode' }], who: 'rule' });
    expect(valueOf('continue_point', 'last_episode')).toMatchObject({ label: 'Last episode', means: 'The source goes on past the anime' });
    expect(valueOf('continue_point', 'after_the_finale')).toBeUndefined();
  });

  it('reads hole as retired, the way parity is (RM58 L3)', () => {
    expect(resolveStored('chapter_anchors', 'continue_kind', 'hole')).toEqual({ kind: 'retired' });
    expect(valueOf('continue_point', 'hole')).toMatchObject({ label: 'Skipped chapter', status: 'retired' });
  });

  it('has Manga fully adapted, agreed and stored nowhere (RM58 L5)', () => {
    expect(valueOf('continue_point', 'manga_fully_adapted')).toMatchObject({ label: 'Manga fully adapted', status: 'agreed', agreedAt: 'RM58', stored: [] });
  });

  it('reads walk as three values, told apart by the two chapter numbers (RM58 L8, L9)', () => {
    expect(resolveStored('chapter_anchors', 'continue_kind', 'walk')).toEqual({ kind: 'lands', targets: [
      { question: 'continue_point', value: 'partially_adapted' }, { question: 'continue_point', value: 'next_chapter' }, { question: 'continue_point', value: 'next_new_chapter' },
    ], who: 'rule' });
    expect(valueOf('continue_point', 'next_new_chapter')).toMatchObject({ label: 'Next new chapter', status: 'in_use', agreedAt: 'RM58' });
    expect(question('continue_point')!.values.filter((v) => v.status !== 'retired').map((v) => v.key)).toEqual(['partially_adapted', 'next_chapter', 'next_new_chapter', 'last_episode', 'manga_fully_adapted']);
  });

  it("reads a series' chapters with Out of order, agreed and stored nowhere (RM58 L6)", () => {
    expect(valueOf('chapters', 'out_of_order')).toMatchObject({ label: 'Out of order', status: 'agreed', agreedAt: 'RM58', stored: [] });
    expect(question('chapters')!.values.map((v) => v.key)).toEqual(['mapped', 'out_of_order', 'loosely_mapped', 'nothing_to_map', 'not_mapped_yet']);
    expect(resolveStored('series', 'mapping_mode', 'loose')).toEqual({ kind: 'lands', targets: [{ question: 'chapters', value: 'loosely_mapped' }], who: 'rule' });
  });

  it('calls a stored word the map does not have unknown', () => {
    expect(resolveStored('episodes', 'format', 'ona')).toEqual({ kind: 'unknown' });
    expect(resolveStored('episode_annotations', 'kind', 'tv')).toEqual({ kind: 'unknown' });
    expect(resolveStored('watch_order_entries', 'relation', 'ADAPTATION')).toEqual({ kind: 'unknown' });
    expect(resolveStored('series', 'source_type', 'other')).toEqual({ kind: 'unknown' });
    expect(resolveStored('series', 'no_such_column', 'manga')).toEqual({ kind: 'unknown' });
    expect(resolveStored('episodes', 'type', 'Canon')).toEqual({ kind: 'unknown' });
  });

  it('isKnown follows it', () => {
    expect(isKnown('episodes', 'type', 'canon')).toBe(true);
    expect(isKnown('series_arcs', 'kind', 'side_source')).toBe(true);
    expect(isKnown('series_arcs', 'kind', 'divergent')).toBe(false);
  });

  // RM78 (2026-12-15): the stored words of episode_chapters, one move of the baseline to 2026-12-15-rows
  it("reads episode_chapters' extent as Treated's own values, whole as Whole chapter (RM78 call 1)", () => {
    expect(resolveStored('episode_chapters', 'extent', 'whole')).toEqual({ kind: 'lands', targets: [{ question: 'treated', value: 'whole_chapter' }], who: 'rule' });
    expect(valueOf('treated', 'whole_chapter')).toMatchObject({ label: 'Whole chapter', means: 'The episode adapts the whole chapter: shown as the bare number, never as a tag', status: 'in_use', agreedAt: 'RM78' });
    // few_pages retired 2026-12-20 (RM101): its word reads retired, as hole's does
    expect(resolveStored('episode_chapters', 'extent', 'few_pages')).toEqual({ kind: 'retired' });
  });

  // RM101 (2026-12-20): episode_chapters.story_weight, glimpse on Story weight's Glimpse, its empty case left empty
  it("reads episode_chapters' story_weight: glimpse as Glimpse, nothing set as left empty", () => {
    expect(resolveStored('episode_chapters', 'story_weight', 'glimpse')).toEqual({ kind: 'lands', targets: [{ question: 'story_weight', value: 'glimpse' }], who: 'rule' });
    expect(valueOf('story_weight', 'glimpse')).toMatchObject({ label: 'Glimpse', status: 'in_use', agreedAt: 'RM101' });
  });

  // RM78 step 4 (my ruling of 2026-12-20, RULES.md line 23): episode_chapters.placement, apart from the extent
  it("reads episode_chapters' placement: out_of_order where rearranged lands, in_order as In order after it, nothing set as left empty", () => {
    expect(resolveStored('episode_chapters', 'placement', 'out_of_order')).toEqual(resolveStored('episode_annotations', 'kind', 'rearranged'));
    expect(resolveStored('episode_chapters', 'placement', 'out_of_order')).toEqual({ kind: 'lands', targets: [{ question: 'treated', value: 'out_of_order' }], who: 'rule' });
    expect(resolveStored('episode_chapters', 'placement', 'in_order')).toEqual({ kind: 'lands', targets: [{ question: 'treated', value: 'in_order' }], who: 'rule' });
    expect(resolveStored('episode_chapters', 'placement', null)).toEqual({ kind: 'left_empty' });
    expect(isKnown('episode_chapters', 'placement', 'out_of_place')).toBe(false);
    const treated = question('treated')!.values.map((v) => v.key);
    expect(treated.indexOf('in_order')).toBe(treated.indexOf('out_of_order') + 1);
    expect(valueOf('treated', 'in_order')).toMatchObject({ label: 'In order', means: "The source's events in the order the source tells them", status: 'in_use', agreedAt: 'RM78' });
    expect(valueOf('treated', 'out_of_order')).toMatchObject({ label: 'Out of order', means: "The source's events in another order", agreedAt: 'labels page' });
  });

  it('lands partially_adapted where the note partial lands: one idea, one name', () => {
    expect(resolveStored('episode_chapters', 'extent', 'partially_adapted')).toEqual(resolveStored('episode_annotations', 'kind', 'partial'));
    expect(resolveStored('episode_chapters', 'extent', 'shortened')).toEqual(resolveStored('episode_annotations', 'kind', 'abridged'));
    expect(resolveStored('episode_chapters', 'extent', 'moved_scene')).toEqual(resolveStored('episode_annotations', 'kind', 'graft'));
  });

  it('lands each writer where chapter_anchors.source lands the same word', () => {
    expect(resolveStored('episode_chapters', 'written_by', 'afg')).toEqual(resolveStored('chapter_anchors', 'source', 'afg'));
    for (const w of EPISODE_CHAPTER_WRITERS) expect(resolveStored('episode_chapters', 'written_by', w), w).toEqual(resolveStored('chapter_anchors', 'source', w));
  });

  it('knows scan_reader as a Read from value, and an empty source_kind as left empty', () => {
    expect(resolveStored('episode_chapters', 'source_kind', 'scan_reader')).toEqual({ kind: 'lands', targets: [{ question: 'read_from', value: 'scan_reader' }], who: 'rule' });
    expect(valueOf('read_from', 'scan_reader')).toMatchObject({ label: 'Scan reader', means: 'A scanned copy of the source, read to check a page', agreedAt: 'RM78' });
    expect(resolveStored('episode_chapters', 'source_kind', null)).toEqual({ kind: 'left_empty' });
    expect(OUTSIDE.find((o) => o.table === 'episode_chapters' && o.column === 'source_kind')?.how).toBe('Where the row was read is not stored yet');
  });

  // RM80 row 6 (Sean's yes of 2026-12-16): "Source" is only the work an anime adapts; where a fact was read is Read from
  it('names the question "Where was it read?" Read from, its stored words unchanged, and Source type kept (RM80 row 6)', () => {
    expect(question('read_from')).toMatchObject({ name: 'Read from', asks: 'Where was it read?', block: 'Any stored value' });
    expect(question('source')).toBeUndefined();
    expect(LABEL_QUESTIONS.filter((q) => q.name === 'Source')).toEqual([]);
    expect(question('source_type')?.name).toBe('Source type');
    expect(resolveStored('chapter_anchors', 'source', 'afg')).toEqual({ kind: 'lands', targets: [{ question: 'read_from', value: 'anime_filler_guide' }], who: 'rule' });
    expect(resolveStored('episode_chapters', 'source_kind', 'anime_filler_list')).toEqual({ kind: 'lands', targets: [{ question: 'read_from', value: 'anime_filler_list' }], who: 'rule' });
  });

  it('reads the boolean reshown as its value: true is Re-shown, false says nothing (RM78 call 3)', () => {
    expect(resolveStored('episode_chapters', 'reshown', true)).toEqual({ kind: 'lands', targets: [{ question: 'treated', value: 're_shown' }], who: 'rule' });
    expect(resolveStored('episode_chapters', 'reshown', 'true')).toEqual(resolveStored('episode_chapters', 'reshown', true));
    expect(resolveStored('episode_chapters', 'reshown', false)).toEqual({ kind: 'left_empty' });
    expect(valueOf('treated', 're_shown')).toMatchObject({ label: 'Re-shown', means: 'Shown before, and shown again here: first adapted in an earlier episode', agreedAt: 'RM78' });
    expect(resolveStored('episode_chapters', 'reshown', null)).toEqual({ kind: 'unknown' }); // not null in the table
  });

  it("knows every word lib/episode-chapters.ts allows, for its column: a word added without a label fails here", () => {
    const lists = { extent: EPISODE_CHAPTER_EXTENTS, placement: EPISODE_CHAPTER_PLACEMENTS, written_by: EPISODE_CHAPTER_WRITERS, source_kind: EPISODE_CHAPTER_SOURCE_KINDS, certainty: EPISODE_CHAPTER_CERTAINTIES };
    for (const [column, words] of Object.entries(lists)) {
      for (const w of words) expect(resolveStored('episode_chapters', column, w).kind, `${column}=${w}`).toBe('lands');
    }
    expect(resolveStored('episode_chapters', 'certainty', 'derived')).toEqual({ kind: 'lands', targets: [{ question: 'certainty', value: 'derived' }], who: 'rule' });
    expect(isKnown('episode_chapters', 'extent', 'sliver')).toBe(false);
    expect(isKnown('episode_chapters', 'certainty', null)).toBe(false);
  });

  // RM96 (my rulings of 2026-12-17, calls 76, 77 and 80): five more places a fact is read, and the table of a position's
  // sources, one move of the baseline to 2026-12-17-rm96
  it('has the five values of RM96 after Scan reader, each stored as the word I ruled', () => {
    expect(question('read_from')!.values.slice(-6).map((v) => [v.key, v.label, v.means, v.agreedAt])).toEqual([
      ['scan_reader', 'Scan reader', 'A scanned copy of the source, read to check a page', 'RM78'],
      ['licensor', 'Licensor', "The maker's, a broadcaster's, a publisher's or a streaming service's own page", 'RM96'],
      ['episode_writeup', 'Episode writeup', 'A review or a recap of an episode', 'RM96'],
      ['subtitle_track', 'Subtitle track', 'A timed subtitle track', 'RM96'],
      ['my_viewing', 'My viewing', 'My own viewing of the episode', 'RM96'],
      ['stills', 'Stills', 'Stills of a named window of an episode', 'RM96'],
    ]);
    for (const w of ['licensor', 'episode_writeup', 'subtitle_track', 'my_viewing', 'stills']) expect(resolveStored('episode_chapters', 'source_kind', w), w).toEqual({ kind: 'lands', targets: [{ question: 'read_from', value: w }], who: 'rule' });
    expect(isKnown('episode_chapters', 'source_kind', 'archive')).toBe(false); // an archive's copy is not a kind
  });

  it("knows episode_chapters_read_from's kind and writer where episode_chapters lands the same words; tells and archived land on no question yet", () => {
    for (const w of EPISODE_CHAPTER_SOURCE_KINDS) expect(resolveStored('episode_chapters_read_from', 'kind', w), w).toEqual(resolveStored('episode_chapters', 'source_kind', w));
    for (const w of EPISODE_CHAPTER_WRITERS) expect(resolveStored('episode_chapters_read_from', 'written_by', w), w).toEqual(resolveStored('episode_chapters', 'written_by', w));
    expect(resolveStored('episode_chapters_read_from', 'kind', null)).toEqual({ kind: 'unknown' }); // not null in the table
    expect(columns().filter((c) => c.startsWith('episode_chapters_read_from.'))).toEqual(['episode_chapters_read_from.kind', 'episode_chapters_read_from.written_by']);
    expect(isKnown('episode_chapters_read_from', 'tells', 'mapping')).toBe(false);
  });

  it('question and valueOf return nothing for a name no record has', () => {
    expect(question('nope')).toBeUndefined();
    expect(valueOf('format', 'nope')).toBeUndefined();
    expect(valueOf('nope', 'tv')).toBeUndefined();
  });
});
