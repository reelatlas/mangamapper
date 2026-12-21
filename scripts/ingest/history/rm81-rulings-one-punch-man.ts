// RM81 wave 1 (Sean, 2026-12-20, docs/FINDINGS.md ▸ Eleventh pass; the curation: research/rm81/CURATION.md ▸ One-Punch
// Man): the curated maps of the package (P10), read by apply-one-punch-man.ts. The verdict: out/one-punch-man.json; the
// verifier's report: verify/one-punch-man.md.
// - Ask 5 (I45, the S2 OVA bundle, AniList 108945): its note's 原案 clause made precise, the licensor's 2025-09-25 notice
//   quoted whole (the verifier: the cut quote read as two credits), a credit, not an adoption (T26); standing filler and
//   position 24.5 kept. The map entry is edited in place (lib/rulings/related-works.ts, the same commit); the heal's
//   sync-related-works writes it into the watch_order_entries row's note.
// Records only (the batch's close, lib/rulings/applied/rm81-w1.ts): ask 2 (ep 24's END 85, kept; its reason says the
// 84/85 split is the fandom's alone, which lives in that record, since applied/batch-5 is not a live map), asks 1, 3, 4.
// HELD, not in these maps: nothing CURATION.md holds for this series. No writer of lib/ is called: the one change is the
// map's, and its writer is the heal.
export const S = 'one-punch-man';
export const VERDICT = 'scripts/ingest/research/rm81/out/one-punch-man.json';
export const REPORT = 'scripts/ingest/research/rm81/verify/one-punch-man.md';

/** ask 5: the work, the clause it corrects, and the notice quoted whole (CURATION.md) */
export const WORK = 108945;
export const UNTRUE = "the OVAs do not.";
export const NOTICE = '「第1期・第2期OVAは、『ワンパンマン』原作・ONE原案によるオリジナルストーリー」';
export const CREDIT = 'a credit, not an adoption (T26)';
