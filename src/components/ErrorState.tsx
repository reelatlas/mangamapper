// part: new — the one failure and empty part (RM54, RM57 round 2), composed of Button; replaces FetchError, the
// boundary's block and the 404's card
import { Component, type ReactNode } from 'react';
import { Header } from '@/components/Header';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

// TRY BRANCH ONLY: two looks for one frame, picked by ?take=block|terminal, so both can be shot for my eye.
const take = () => (new URLSearchParams(window.location.search).get('take') === 'terminal' ? 'terminal' : 'block');

interface ErrorStateProps {
  /** The on-screen word, snake_case: what failed. */
  code: string;
  /** One plain sentence: what happened and what to try. */
  line: ReactNode;
  /** The call that failed, for the terminal look's header line. */
  call: string;
  onRetry?: () => void;
  /** A way home; onHome runs first (a boundary resets itself). */
  home?: boolean;
  onHome?: () => void;
}

export const ErrorState = ({ code, line, call, onRetry, home, onHome }: ErrorStateProps) => {
  if (take() === 'terminal')
    return (
      <div className="border border-dashed border-border bg-card max-w-md mx-auto" role="alert">
        <div className="terminal-header">
          <span className="text-syntax-key">&gt; {call}</span>
        </div>
        <div className="p-6 space-y-3 font-mono text-sm">
          <p>
            <span className="text-syntax-key">error:</span> <span className="text-syntax-string">{code}</span>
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
  return (
    <div className="border border-dashed p-8 max-w-md mx-auto text-center" role="alert">
      <p className="text-sm mb-4">
        <span className="text-primary">error</span>
        <span className="text-muted-foreground">: </span>
        <span className="text-syntax-string">{code}</span>
      </p>
      <p className="text-muted-foreground text-xs mb-6">{line}</p>
      <div className="flex items-center justify-center gap-3">
        {onRetry && (
          <Button className="border-dashed text-xs" onClick={onRetry}>
            retry
          </Button>
        )}
        {home && (
          <Button asChild className="border-dashed text-xs">
            <Link to="/" onClick={onHome}>
              return_home
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
};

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
