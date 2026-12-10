Part of [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md), the index; holds §2: motion and animation, the motion vocabulary №1 to №15. Read for anything that moves.

## 2. Motion & animation

- New animation goes through **motion** (`motion/react`) and must pass the motion skill's logic checks (the global `~/.claude/skills/motion` audit) before it ships. Terminal vibe rules the aesthetic: motion should feel like a terminal rendering output — quick, precise, no bouncy overshoot.

Durations in use: 150 / 200 / 300 / 500ms. Keep micro-interactions ≤200ms, reveals ≤500ms.

The motion vocabulary (numbers are how the contracts cite them):

1. **Per-letter stagger** — a `transitionDelay` per letter over `transition-colors`: the logo colorizes left→right on hover (Header), "← re_wind" right→left (Auth). *Signature effect.*
2. **Hover-reveal** — `opacity-0 group-hover:opacity-100` overlays.
3. **Max-width slide-in hints** — revealed on group hover (About).
4. **Radix enter/exit** — the animate classes inside ui primitives.
5. **List entrance stagger** — rows fade + rise, delay capped by index. Superseded on the homepage by the decode-in (№12); valid for other lists.
6. **Strip reveal** — MappingStrip scales X from origin-left on scroll-into-view, once.
7. **Terminal loading pulse** — `> fetch_series() ...` opacity mirror loop. Stays for reduced-motion users: a meaningful activity signal, opacity-only.
8. `MotionConfig reducedMotion="user"` wraps the app ([src/App.tsx](../src/App.tsx)) — transforms drop, opacity stays, for reduced-motion users.
9. **Disclosure chevron rotate-in-place** — a transform on a fixed square flex-centered box. Rule: a disclosure marker must rotate/swap inside a square centered box, never a tall inline text box (rotating the text box swings the glyph off its own center).
10. **Row pulse** — `animate-row-pulse` (§1.6): fade **opacity**, never animate background-color for this.
11. **The field ramp** — one rAF pass writes opacity/tracking/weight per visible row from distance-to-focus; the highlight *chases* the focus. The loop sleeps when idle; direct DOM writes, never React state per frame.
12. **Decode-in** — on filter change and first load, titles scramble through terminal glyphs. Event-scoped, never continuous (the taste line). Off under reduced motion.
13. **Glyph push** — the watermark letter re-enters via `animate-glyph-push` on letter change.
14. **Takeover choreography** — glide (never opens mid-motion) → settle → grow-from-row-line; closing re-centers the opened title.
15. **Card print entrance** — inside the growing takeover the card's regions PRINT like terminal output: `card-print [data-line]` pops (opacity steps, NO easing/slide), path bar first, episode list last — program output, not webpage animation. Off under reduced motion.

№11 to №14 are the catalog field's: [catalog-field.md](../docs/components/catalog-field.md) is their contract.

**Accepted below S-tier, each with its named escape hatch** (motion audit, 2026-08-21, passed; its record is in the log): the field ramp's letter-spacing/weight writes (the contract's own "first dials to sacrifice"; the device pass drops them on coarse-pointer/mobile); the takeover grow animating top/height (one element, geometry pre-solved, one-shot; an S-tier rewrite is recorded); About's max-width hints. Elsewhere a transition names its properties: `all` silently animates layout props.

---
