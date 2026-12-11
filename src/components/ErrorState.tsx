// part: new — the one failure and empty part (RM54, RM57 rounds 2 and 3); replaces FetchError, the boundary's block
// and the 404's card
import { Component, type ReactNode } from 'react';
import { Header } from '@/components/Header';
import { Link } from 'react-router-dom';

interface ErrorStateProps {
  /** The call that failed, as the screen names it: fetch_series, draw_list. */
  call: string;
  /** What failed, snake_case, inside the call's parentheses: fetch_series(catalog_unavailable). */
  code: string;
  /** A first line other than call(code), where the failure needs its own (the 404 takes, RM57 round 3). */
  head?: ReactNode;
  /** One lowercase sentence: what happened. */
  line: ReactNode;
  onRetry?: () => void;
  /** A way home; onHome runs first (a boundary resets itself). */
  home?: boolean;
  onHome?: () => void;
}

export const ErrorState = ({ call, code, head, line, onRetry, home, onHome }: ErrorStateProps) => (
  <div className="border border-dashed border-border bg-card max-w-md mx-auto" role="alert">
    <div className="p-6 space-y-3 font-mono text-sm wrap-break-word">
      <p>
        {head ?? (
          <>
            <span className="text-syntax-key">{call}</span>
            <span className="text-muted-foreground">(</span>
            <wbr />
            <span className="text-syntax-string">{code}</span>
            <span className="text-muted-foreground">)</span>
          </>
        )}
      </p>
      <p className="text-muted-foreground">{line}</p>
      <div className="flex flex-wrap gap-x-6 -mb-2">
        {onRetry && (
          <button className="h-11 text-primary hover:text-accent transition-colors" onClick={onRetry}>
            {'> retry()'}
          </button>
        )}
        {home && (
          <Link to="/" onClick={onHome} className="inline-flex h-11 items-center text-primary hover:text-accent transition-colors">
            {'> return_home()'}
          </Link>
        )}
      </div>
    </div>
  </div>
);

// A header that itself threw would throw again in the fallback, so the page's error draws it inside a guard that
// gives it up and keeps the error.
class HeaderGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** A whole page's failure: the header stands, the error under it where the page's content starts. */
export const ErrorPage = (props: ErrorStateProps) => (
  <div className="min-h-screen bg-background font-mono">
    <HeaderGuard>
      <Header />
    </HeaderGuard>
    <main className="container py-16">
      <ErrorState {...props} />
    </main>
  </div>
);

/** Nothing to show, which is not a failure: the word as a comment, and one quiet line. */
export const EmptyState = ({ code, line }: { code: string; line: ReactNode }) => (
  <div className="text-center text-sm">
    <p className="text-muted-foreground">// {code}</p>
    <p className="mt-2 text-xs text-muted-foreground/70">{line}</p>
  </div>
);
