// part: new — the detail page's jump to an episode, composed of StepperInput (box skin) and TypeBadge
import { useCallback, useRef, useState } from 'react';
import type { EpisodeType } from '@/types/anime';
import { StepperInput } from '@/components/StepperInput';
import { TypeBadge } from '@/components/TypeBadge';
import { parseEpisode, stepEpisode } from '@/lib/jump';

// ─────────────────────────────────────────────────────────────────────────────
// EpisodeJump — the detail page's "go to episode N" control: the box skin of
// StepperInput (DS24: one input, its steppers component-owned — keys, ▲▼ hold,
// wheel while focused) beside the TypeBadge of the episode the number points
// at. The value commits live, as every StepperInput does (Enter = click-out):
// each change hands the parsed episode to onJump, and the page scrolls.
//
// The badge follows the empty-state rule (DS20): no number, no badge; a
// number whose row has no data yet shows `—`, the universal null (DS7), never
// a guessed type (P6).
// ─────────────────────────────────────────────────────────────────────────────

interface EpisodeJumpProps {
  /** the last aired episode; the field steps inside 1..max */
  max: number;
  /** the type of the row at an episode, or null when the row has no data yet */
  typeOf: (ep: number) => EpisodeType | null;
  onJump: (ep: number) => void;
}

export const EpisodeJump = ({ max, typeOf, onJump }: EpisodeJumpProps) => {
  const [raw, setRaw] = useState('');
  // DS12: Esc undoes to the value the field held when it took focus
  const snapshot = useRef('');

  const commit = useCallback(
    (next: string) => {
      const ep = parseEpisode(next, max);
      // a number past the run reads back as the last aired episode
      setRaw(ep === null ? next : String(ep));
      if (ep !== null) onJump(ep);
    },
    [max, onJump],
  );

  const onStep = useCallback(
    (dir: number) => {
      const ep = stepEpisode(parseEpisode(raw, max), dir, max);
      if (ep !== null) commit(String(ep));
    },
    [raw, max, commit],
  );

  const ep = parseEpisode(raw, max);
  const type = ep === null ? null : typeOf(ep);

  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-muted-foreground">
        <span className="text-syntax-key">jump</span>:
      </span>
      <StepperInput
        value={raw}
        onValueChange={commit}
        onStep={onStep}
        onEscape={() => commit(snapshot.current)}
        onFocusChange={(focused) => {
          if (focused) snapshot.current = raw;
        }}
        placeholder="ep"
        aria-label={`jump to episode, 1 to ${max}`}
      />
      <span aria-live="polite" className="inline-flex items-center">
        {ep !== null &&
          (type ? <TypeBadge type={type} /> : <span className="text-muted-foreground/60">—</span>)}
      </span>
    </div>
  );
};
