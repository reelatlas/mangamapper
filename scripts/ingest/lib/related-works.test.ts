// I45 — the related-works derivation, pure
import { describe, expect, it } from 'vitest';
import { relatedWorkRuling } from './rulings/related-works';
import { adaptedNodes, adoptedRulingFacts, adoptedRulingPatch, clusterDisorder, retiredByOwnership, deriveWatchPosition, ledgerBaseProblems, planRuledMoves, PROMO, extraBucket, extraKind, extraStanding, freePosition, ledgerWorthy, matchRelatedTitle, ownerInstrumentIds, pickAdoption, relatedWorkOwners, relatedWorkStanding, titleMatch, type ExtraMedia } from './related-works';

const media = (o: Partial<ExtraMedia> & { id: number }): ExtraMedia => ({ title: { romaji: 'x', english: null }, format: 'MOVIE', status: 'FINISHED', source: 'MANGA', relations: { edges: [] }, ...o });
const manga = (id: number) => ({ relationType: 'ADAPTATION', node: { id, type: 'MANGA', format: 'MANGA', popularity: 100, title: { romaji: `m${id}` } } });
const novel = (id: number) => ({ relationType: 'ADAPTATION', node: { id, type: 'MANGA', format: 'NOVEL', popularity: 50, title: { romaji: `n${id}` } } });
const oneShot = (id: number) => ({ relationType: 'ADAPTATION', node: { id, type: 'MANGA', format: 'ONE_SHOT', popularity: 10, title: { romaji: `o${id}` } } });

describe('extraBucket (I45)', () => {
  const owner = { mangaId: 30011, chainWorkIds: [87178] };
  it('SUMMARY / COMPILATION relations are recaps, whatever the media says; a recap title too', () => {
    expect(extraBucket(['SUMMARY'], null, owner)).toBe('recap');
    expect(extraBucket(['SIDE_STORY'], media({ id: 1, title: { romaji: 'Naruto: Recap Special' } }), owner)).toBe('recap');
  });
  it('a CHARACTER-only edge is a crossover; an unstaged story extra is unstaged', () => {
    expect(extraBucket(['CHARACTER'], null, owner)).toBe('crossover');
    expect(extraBucket(['SIDE_STORY'], null, owner)).toBe('unstaged');
  });
  it('source ORIGINAL is original; the owner\'s own manga or a chain work is same_instrument; another manga is other_instrument', () => {
    expect(extraBucket(['SIDE_STORY'], media({ id: 2, source: 'ORIGINAL' }), owner)).toBe('original');
    expect(extraBucket(['SIDE_STORY'], media({ id: 3, relations: { edges: [manga(30011)] } }), owner)).toBe('same_instrument');
    expect(extraBucket(['SIDE_STORY'], media({ id: 4, relations: { edges: [manga(87178)] } }), owner)).toBe('same_instrument');
    expect(extraBucket(['SIDE_STORY'], media({ id: 5, relations: { edges: [manga(99999)] } }), owner)).toBe('other_instrument');
  });
  it('any non-original source with no manga edge is unknown (held for Sean): a novel film, a visual-novel or game film', () => {
    expect(extraBucket(['SIDE_STORY'], media({ id: 6, source: 'LIGHT_NOVEL' }), owner)).toBe('unknown');
    expect(extraBucket(['SIDE_STORY'], media({ id: 7, source: 'VISUAL_NOVEL' }), owner)).toBe('unknown');
  });
  it('T25 instrument sets: a novel owner registers no manga id — its NOVEL node comes from its own anime (KonoSuba: Legend of Crimson is same_instrument; SAO Progressive is another novel)', () => {
    const ids = ownerInstrumentIds({ sourceType: 'light_novel', mangaId: null, ownedMedia: [media({ id: 21202, relations: { edges: [novel(86238)] } })] });
    expect([...ids]).toEqual([86238]);
    const konosuba = { mangaId: null, instrumentIds: ids };
    expect(extraBucket(['SEQUEL'], media({ id: 102976, source: 'LIGHT_NOVEL', relations: { edges: [novel(86238)] } }), konosuba)).toBe('same_instrument');
    expect(extraBucket(['SIDE_STORY'], media({ id: 8, source: 'LIGHT_NOVEL', relations: { edges: [novel(73921)] } }), konosuba)).toBe('other_instrument');
  });
  it('a novelization is not a source: a manga-sourced film whose only edge is a NOVEL node is held (MHA: Two Heroes); a one-shot tie-in under a manga source is other_instrument (Road to Ninja)', () => {
    expect(extraBucket(['SIDE_STORY'], media({ id: 100723, source: 'MANGA', relations: { edges: [novel(141517)] } }), owner)).toBe('unknown');
    const road = media({ id: 9, source: 'MANGA', relations: { edges: [oneShot(70549), novel(132777)] } });
    expect(extraBucket(['SIDE_STORY'], road, owner)).toBe('other_instrument');
    expect(adaptedNodes(road).map((n) => n.id)).toEqual([70549]);
    expect(adaptedNodes(media({ id: 10, source: 'ORIGINAL', relations: { edges: [manga(30011)] } }))).toEqual([]);
  });
  it('I45 amended (e): a trailer / PV / teaser / commercial is promo — never a row, whatever its edges; an unfetched CHARACTER-only PV is promo by its edge title', () => {
    expect(extraBucket(['SIDE_STORY'], media({ id: 182561, title: { romaji: 'BLEACH 20th Anime Anniversary Official Trailer' }, relations: { edges: [manga(30011)] } }), owner)).toBe('promo');
    expect(extraBucket(['CHARACTER'], null, owner, 'Jongtama PV')).toBe('promo');
    expect(extraBucket(['SIDE_STORY'], media({ id: 125785, title: { romaji: 'Evangelion x KATE CM' } }), owner)).toBe('promo');
    expect(extraBucket(['CHARACTER'], null, owner, 'Some Crossover Special')).toBe('crossover');
    expect(extraKind('SPECIAL', 'promo')).toBeNull();
    expect(ledgerWorthy('promo')).toBe(false); expect(ledgerWorthy('unstaged')).toBe(false); expect(ledgerWorthy('unknown')).toBe(true);
  });
  it('I46: a stored row of another origin names the same work — equal cores after the trailing parenthetical, or containment of a name-length core', () => {
    expect(matchRelatedTitle("My Hero Academia: World Heroes' Mission", "My Hero Academia: World Heroes' Mission (film, 2021-08-06)")).toBe(true);
    expect(matchRelatedTitle('To LOVE-Ru Darkness OVA', 'To LOVE-Ru Darkness OVA (2012)')).toBe(true);
    expect(matchRelatedTitle('Cardcaptor Sakura: The Movie', 'Cardcaptor Sakura the Movie')).toBe(true);
    expect(matchRelatedTitle('Naruto OVA', 'OVA')).toBe(false); // a three-letter core matches nothing
    expect(matchRelatedTitle('One Piece Film: Red', 'One Piece Film: Gold')).toBe(false);
    expect(matchRelatedTitle('More', 'My Hero Academia: More Stories')).toBe(false); // MHA 171 "More" must not swallow a longer title
  });
  it('I46 pickAdoption fails closed and separates by exactness, then by year', () => {
    const ccs = { position: 35.1, title: 'Cardcaptor Sakura: The Movie (1999)', air_date: '1999-08-21' };
    const movie1 = { title: 'Cardcaptor Sakura: The Movie', year: 1999 }, movie2 = { title: 'Cardcaptor Sakura the Movie 2: The Sealed Card', year: 2000 };
    expect(titleMatch(movie1.title, ccs.title)).toBe('equal'); expect(titleMatch(movie2.title, ccs.title)).toBe('contains');
    expect(pickAdoption(movie1, [ccs], [movie2])).toMatchObject({ row: ccs, reason: expect.stringContaining('exact title') });
    expect(pickAdoption(movie2, [ccs], [movie1])).toBeNull(); // the exact one adopts on its turn
    // two containing fits: the row's year decides, else ambiguous
    const row = { position: 5.5, title: 'Kuroko Basketball OVA', air_date: '2013-08-09' }; // two works only CONTAIN the row's core
    const a = { title: 'Kuroko Basketball OVA: Tip Off', year: 2013 }, b = { title: 'Kuroko Basketball OVA 2: Once More', year: 2014 };
    expect(titleMatch(a.title, row.title)).toBe('contains'); expect(titleMatch(b.title, row.title)).toBe('contains');
    expect(pickAdoption(a, [row], [b])).toMatchObject({ reason: expect.stringContaining('2013') });
    expect(pickAdoption(b, [row], [a])).toBeNull();
    expect(pickAdoption(a, [{ ...row, air_date: null }], [b])).toMatchObject({ ambiguous: expect.stringContaining('no date') });
    // dates a year apart or more never adopt; two rows fitting one work is ambiguous
    expect(pickAdoption({ title: 'X OVA Special', year: 2001 }, [{ position: 1.5, title: 'X OVA Special (2011)', air_date: '2011-01-01' }], [])).toMatchObject({ ambiguous: expect.stringContaining('dates disagree') });
    expect(pickAdoption(movie1, [ccs, { ...ccs, position: 36.1 }], [])).toMatchObject({ ambiguous: expect.stringContaining('2 stored rows') });
    expect(pickAdoption({ title: 'Nothing Like It', year: null }, [ccs], [])).toBeNull();
  });
  it('relatedWorkOwners: strong in-run owners win (Sailor Moon Eternal continues Crystal despite the 1990s ALTERNATIVE); PARENT never claims; the base\'s ALTERNATIVE alone makes an alternative adaptation (GitS 1995); OTHER alone owns (Shippuden\'s own specials); a member\'s ALTERNATIVE with no base claim stays its row (UBW\'s special)', () => {
    const m = (o: Record<string, string[]>) => new Map(Object.entries(o).map(([k, v]) => [k, new Set(v)]));
    const smBase = (o: string) => (o.startsWith('sailor-moon') ? 'sailor-moon' : o);
    expect(relatedWorkOwners(m({ 'sailor-moon': ['ALTERNATIVE'], 'sailor-moon-crystal': ['SEQUEL'] }), smBase)).toEqual({ owners: new Set(['sailor-moon-crystal']), alternative: false });
    expect(relatedWorkOwners(m({ 'fate-stay-night': ['ALTERNATIVE'], 'fate-kaleid-liner-prisma-illya': ['PARENT'] }), (o) => (o.startsWith('fate') ? 'fate-stay-night' : o))).toEqual({ owners: new Set(['fate-stay-night']), alternative: true });
    expect(relatedWorkOwners(m({ 'gits-sac': ['ALTERNATIVE'], 'gits-arise': ['ALTERNATIVE'] }), (o) => (o === 'gits-arise' ? 'gits-sac' : o))).toEqual({ owners: new Set(['gits-sac']), alternative: true });
    expect(relatedWorkOwners(m({ 'naruto-shippuden': ['OTHER'] }))).toEqual({ owners: new Set(['naruto-shippuden']), alternative: false });
    expect(relatedWorkOwners(m({ 'fate-stay-night-unlimited-blade-works': ['ALTERNATIVE'] }), (o) => (o.startsWith('fate') ? 'fate-stay-night' : o))).toEqual({ owners: new Set(['fate-stay-night-unlimited-blade-works']), alternative: false });
  });
  it('the ruling layer beats the rule: a researched standing lands; without one the rule (or pending) stands', () => {
    expect(relatedWorkStanding('same_instrument', { standing: 'canon' })).toBe('canon');
    expect(relatedWorkStanding('original', { standing: 'mixed' })).toBe('mixed');
    expect(relatedWorkStanding('same_instrument', null)).toBeNull();
    expect(relatedWorkStanding('recap', undefined)).toBe('filler');
  });
  it('a manga owner ignores its own novel edges — the registered manga and the chain works are its instrument', () => {
    const ids = ownerInstrumentIds({ sourceType: 'manga', mangaId: 30011, chainWorkIds: [87178], ownedMedia: [media({ id: 20, relations: { edges: [novel(87232), manga(30011)] } })] });
    expect([...ids].sort((a, b) => a - b)).toEqual([30011, 87178]);
  });
});

describe('extraStanding / extraKind', () => {
  it('recaps, originals and crossovers are filler BY RULE; same- and other-instrument extras are pending', () => {
    expect(extraStanding('recap')).toBe('filler');
    expect(extraStanding('original')).toBe('filler');
    expect(extraStanding('crossover')).toBe('filler');
    expect(extraStanding('same_instrument')).toBeNull();
    expect(extraStanding('unknown')).toBeNull();
  });
  it('kind follows the format, except a recap is always kind recap', () => {
    expect(extraKind('MOVIE', 'original')).toBe('movie');
    expect(extraKind('OVA', 'same_instrument')).toBe('ova');
    expect(extraKind('SPECIAL', 'recap')).toBe('recap');
    expect(extraKind('TV', 'recap')).toBe('recap');
  });
});

describe('deriveWatchPosition / freePosition', () => {
  const eps = [{ number: 1, air_date: '2020-01-05' }, { number: 2, air_date: '2020-01-12' }, { number: 3, air_date: '2020-01-19' }];
  it('after the last episode aired on or before the date; 0.5 before the first; null without a date', () => {
    expect(deriveWatchPosition('2020-01-15', eps)).toBe(2.5);
    expect(deriveWatchPosition('2020-01-12', eps)).toBe(2.5);
    expect(deriveWatchPosition('2019-12-01', eps)).toBe(0.5);
    expect(deriveWatchPosition('2021-01-01', eps)).toBe(3.5);
    expect(deriveWatchPosition(null, eps)).toBeNull();
  });
  it('a taken position steps by 0.01 so same-day works keep their order', () => {
    expect(freePosition(2.5, new Set([2.5, 2.51]))).toBe(2.52);
    expect(freePosition(2.5, new Set())).toBe(2.5);
  });
});

describe('planRuledMoves (I45 — the pre-pass plans before any row is touched)', () => {
  const rows = [
    { seriesId: 'k', anilistId: 3276, position: 100.5 },
    { seriesId: 'k', anilistId: 147810, position: 119.5 },
    { seriesId: 'k', anilistId: 3277, position: 117.5 },
    { seriesId: 'm', anilistId: 1, position: 13.5 },
    { seriesId: 'm', anilistId: 2, position: 13.51 },
    { seriesId: 'w', anilistId: null, position: 24.1 },
  ];
  it('a mover onto a FREE slot moves', () => {
    const p = planRuledMoves(rows, (s, id) => (s === 'k' && id === 3276 ? 121.5 : null));
    expect(p.moves).toEqual([{ seriesId: 'k', anilistId: 3276, from: 100.5, to: 121.5 }]); expect(p.refused).toEqual([]);
  });
  it('a mover onto a slot held by a NON-moving row is REFUSED with the holder named — kinnikuman 3276 → 119.5 (the PSA); the row is kept', () => {
    const p = planRuledMoves(rows, (s, id) => (s === 'k' && id === 3276 ? 119.5 : null));
    expect(p.moves).toEqual([]); expect(p.refused).toEqual([{ seriesId: 'k', anilistId: 3276, from: 100.5, to: 119.5, heldBy: 147810 }]);
  });
  it('two movers may SWAP (Made in Abyss: the recap films ahead of the feature)', () => {
    const p = planRuledMoves(rows, (s, id) => (s === 'm' ? ({ 1: 13.51, 2: 13.5 } as Record<number, number>)[id] : null));
    expect(p.moves.map((m) => m.anilistId).sort()).toEqual([1, 2]); expect(p.refused).toEqual([]);
  });
  it('a mover may take a slot another mover is LEAVING (a chain) — the ruling that vacates it lands in the same run', () => {
    const p = planRuledMoves(rows, (s, id) => (s === 'k' ? ({ 3276: 119.5, 147810: 119.51 } as Record<number, number>)[id] : null));
    expect(p.moves.map((m) => m.anilistId).sort((a, b) => a - b)).toEqual([3276, 147810]); expect(p.refused).toEqual([]);
  });
  it('a slot held by a row WITHOUT identity (a wiki row) refuses too (heldBy null); another series\' slot is not this series\' slot', () => {
    const p = planRuledMoves(rows, (s, id) => (s === 'k' && id === 3277 ? 24.1 : null));
    expect(p.moves).toEqual([{ seriesId: 'k', anilistId: 3277, from: 117.5, to: 24.1 }]);
    const q = planRuledMoves([...rows, { seriesId: 'w', anilistId: 9, position: 30.5 }], (s, id) => (s === 'w' && id === 9 ? 24.1 : null));
    expect(q.refused).toEqual([{ seriesId: 'w', anilistId: 9, from: 30.5, to: 24.1, heldBy: null }]);
  });
});

describe('PROMO (I45 e — the title test, a table)', () => {
  it.each([
    ['BLEACH 20th Anime Anniversary Official Trailer', true], ['Jongtama PV', true], ['Evangelion x KATE CM', true], ['One Piece Teaser', true],
    ['Ranma ½ Music Video', true], ['らんま1/2 歌合戦', true], ['ミュージックビデオ集', true], ['Promo Special', true], ['Promotional Video', true],
    ['Kinnikuman: Ooabare! Seigi Choujin', false], ['Tennis no Ouji-sama: Zenkoku Taikai-hen', false], ['Kcmax Special', false], ['The Disappearance of Haruhi Suzumiya', false],
  ])('%s → promo %s', (title, promo) => { expect(PROMO.test(title)).toBe(promo); });
});

describe('ledgerBaseProblems (E2 — a positioned row whose base episode has no row)', () => {
  const eps = (sid: string) => (sid === 'k' ? new Set([1, 2, 3, 47, 65, 119]) : new Set<number>());
  it('a base that exists passes; 0.x (before ep 1) is allowed; a missing base lists', () => {
    expect(ledgerBaseProblems([{ seriesId: 'k', position: 65.51 }, { seriesId: 'k', position: 0.5 }], eps)).toEqual([]);
    expect(ledgerBaseProblems([{ seriesId: 'k', position: 76.5, title: 'x' }], eps)).toHaveLength(1);
    expect(ledgerBaseProblems([{ seriesId: 'z', position: 1.5 }], eps)).toHaveLength(1);
  });
  it('a RULED position past the grid is a fixed point (my-hero-academia 171 = 170+1, Sean): never stranded', () => {
    expect(ledgerBaseProblems([{ seriesId: 'k', position: 171 }, { seriesId: 'k', position: 171.5 }], eps, (sid, pos) => sid === 'k' && (pos === 171 || pos === 171.5))).toEqual([]);
    expect(ledgerBaseProblems([{ seriesId: 'k', position: 172 }], eps, (sid, pos) => pos === 171)).toHaveLength(1);
  });
});

describe('clusterDisorder (E13 — unruled rows inside a slot in air-date order among themselves)', () => {
  it('the ranma shape before its ruling: the film (1994-08) stored behind the Special (1994-12) lists once per cluster', () => {
    const rows = [
      { seriesId: 'r', position: 161.5, airDate: '1993-10-21', ruled: false },
      { seriesId: 'r', position: 161.51, airDate: '1994-12-16', ruled: false },
      { seriesId: 'r', position: 161.52, airDate: '1994-08-20', ruled: false },
      { seriesId: 'r', position: 161.53, airDate: '1995-03-03', ruled: false },
    ];
    expect(clusterDisorder(rows)).toHaveLength(1);
    expect(clusterDisorder(rows.map((r) => ({ ...r, ruled: true })))).toEqual([]); // the ruling makes it a fixed cluster
  });
  it('ruled rows are fixed points and are skipped; unruled rows around them are compared among themselves; null dates are skipped', () => {
    const rows = [
      { seriesId: 'k', position: 119.5, airDate: '1985-07-13', ruled: true },
      { seriesId: 'k', position: 119.51, airDate: '1986-01-01', ruled: true },
      { seriesId: 'k', position: 119.52, airDate: '1990-01-01', ruled: false },
      { seriesId: 'k', position: 119.53, airDate: null, ruled: false },
      { seriesId: 'k', position: 119.54, airDate: '1991-01-01', ruled: false },
    ];
    expect(clusterDisorder(rows)).toEqual([]);
    expect(clusterDisorder([...rows, { seriesId: 'k', position: 119.55, airDate: '1989-01-01', ruled: false }])).toHaveLength(1);
  });
});

describe('I47 (E15) — the source tag ROUTES; an ADAPTATION edge to the owner\'s own instrument counts whatever the tag says', () => {
  const owner = { mangaId: 30049, chainWorkIds: [] as number[] };
  it('the-prince-of-tennis 995: source null + ADAPTATION → the owner\'s manga = same_instrument (was unknown, held)', () => {
    expect(extraBucket(['SEQUEL'], media({ id: 995, source: null, relations: { edges: [manga(30049)] } }), owner)).toBe('same_instrument');
    expect(adaptedNodes(media({ id: 995, source: null, relations: { edges: [manga(30049)] } }), [30049]).map((n) => n.id)).toEqual([30049]);
  });
  it('the tag still gates edges to OTHER nodes: source null + ADAPTATION → another manga stays unknown (held), never other_instrument', () => {
    expect(extraBucket(['SIDE_STORY'], media({ id: 1, source: null, relations: { edges: [manga(99999)] } }), owner)).toBe('unknown');
    expect(adaptedNodes(media({ id: 1, source: null, relations: { edges: [manga(99999)] } }), [30049])).toEqual([]);
  });
  it('a tagged work is unchanged: source MANGA + ADAPTATION → another manga = other_instrument; → the owner\'s = same_instrument', () => {
    expect(extraBucket(['SIDE_STORY'], media({ id: 2, source: 'MANGA', relations: { edges: [manga(99999)] } }), owner)).toBe('other_instrument');
    expect(extraBucket(['SIDE_STORY'], media({ id: 3, source: 'MANGA', relations: { edges: [manga(30049)] } }), owner)).toBe('same_instrument');
  });
});

describe('retiredByOwnership (E9 — a component mint retires the row; a series mint elsewhere never does)', () => {
  const rows = [
    { seriesId: 'the-prince-of-tennis', anilistId: 995, origin: 'halo' },
    { seriesId: 'jujutsu-kaisen', anilistId: 131573, origin: 'halo' },
    { seriesId: 'gto-great-teacher-onizuka', anilistId: 1913, origin: 'halo' },
    { seriesId: 'x', anilistId: null, origin: 'wiki' },
  ];
  const ownerOf = (id: number) => ({ 995: 'the-prince-of-tennis', 131573: 'jujutsu-kaisen-0', 1913: 'shounan-junai-gumi' } as Record<number, string>)[id];
  it('a row whose work became a component of ITS OWN series retires; a work that became its own one-row series elsewhere stays', () => {
    expect(retiredByOwnership(rows, ownerOf).map((r) => r.anilistId)).toEqual([995]);
  });
  it("an entry of another MULTI-ENTRY run retires (the Oshii films: SAC's 1995 row); a one-row series elsewhere stays (JJK 0 on JJK)", () => {
    const rows2 = [...rows, { seriesId: 'ghost-in-the-shell-stand-alone-complex', anilistId: 43, origin: 'halo' }];
    const own = (id: number) => ({ 995: 'the-prince-of-tennis', 131573: 'jujutsu-kaisen-0', 1913: 'shounan-junai-gumi', 43: 'ghost-in-the-shell-1995' } as Record<number, string>)[id];
    const entries = (sid: string) => ({ 'ghost-in-the-shell-1995': 2, 'jujutsu-kaisen-0': 1, 'shounan-junai-gumi': 1, 'the-prince-of-tennis': 30 } as Record<string, number>)[sid] ?? 0;
    expect(retiredByOwnership(rows2, own, entries).map((r) => r.anilistId).sort((a, b) => Number(a) - Number(b))).toEqual([43, 995]);
  });
  it('a wiki row (no identity) is never retired by ownership', () => {
    expect(retiredByOwnership(rows.filter((r) => r.origin === 'wiki'), ownerOf)).toEqual([]);
  });
});

describe('adoptedRulingFacts / adoptedRulingPatch (I45 on an adopted row: one derivation for its two writers, P2)', () => {
  it('names only the fields the ruling holds, in the columns they land in; a field left out is not a fact', () => {
    expect(adoptedRulingFacts({ standing: 'canon', chapter: 40, volume: 10, chaptersAdapted: '40 (vol 10)', note: 'CANON' })).toEqual({ standing: 'canon', chapter: 40, volume: 10, chapters_adapted: '40 (vol 10)', note: 'CANON' });
    expect(adoptedRulingFacts({})).toEqual({});
    expect(adoptedRulingFacts({ note: '', title: '' })).toEqual({}); // an empty note or title is no repair
  });
  it('a ruled null is a fact (the ruling says the row holds none); an absent field is not', () => {
    expect(adoptedRulingFacts({ chapter: null, airDate: null })).toEqual({ chapter: null, air_date: null });
    expect(adoptedRulingPatch({ chapter: 12, air_date: '2017-08-04' }, { chapter: null, airDate: null })).toEqual({ chapter: null, air_date: null });
    expect(adoptedRulingPatch({ chapter: null }, { chapter: null })).toEqual({});
  });
  it('the patch is what the stored row lacks, and empty on a level row', () => {
    const ruling = { standing: 'canon' as const, chapter: 40, volume: 10, note: 'CANON' };
    expect(adoptedRulingPatch({ standing: null, chapter: null, volume: 10, note: 'old' }, ruling)).toEqual({ standing: 'canon', chapter: 40, note: 'CANON' });
    expect(adoptedRulingPatch({ standing: 'canon', chapter: 40, volume: 10, note: 'CANON' }, ruling)).toEqual({});
  });
  it("the witness: bungo-stray-dogs 24.5 (AniList 21791): the wiki writer's row with the facts on top leaves the second writer nothing", () => {
    const ruling = relatedWorkRuling('bungo-stray-dogs', 21791)!;
    expect(ruling).toBeTruthy();
    // the row sync-watch-order builds from the fractional: its own note, no chapters
    const fromFractional = { title: 'Hitori Ayumu (Walking Alone)', air_date: null, note: 'OVA aired 2017-08-04 between S2 and S3; adapts ~ch 40 side material', kind: 'ova', chapter: null, volume: null, chapters_adapted: null };
    expect(Object.keys(adoptedRulingPatch(fromFractional, ruling)).sort()).toEqual(['chapter', 'chapters_adapted', 'note', 'standing', 'volume']); // before the fix: rewritten every heal
    const written = { ...fromFractional, ...adoptedRulingFacts(ruling) };
    expect(adoptedRulingPatch(written, ruling)).toEqual({});
    expect(written.title).toBe('Hitori Ayumu (Walking Alone)'); // the ruling repairs no title: the row's own stands
  });
});
