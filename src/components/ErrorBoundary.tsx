// part: new — the render-failure page, composed of Button
import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorPage } from "@/components/ErrorState";

// The one React error boundary in the app, mounted around the routes in
// App.tsx (inside BrowserRouter so the recovery link works). Catches render
// and lifecycle throws from any page; data-fetch failures are NOT throws —
// those are handled where the query lives (Index, AnimeDetail) through
// `isError`. Styled like the pages' own `anime_not_found` block so a crash
// reads as one of the app's states, not a browser default.
//
// A class because React still has no hook for componentDidCatch.

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // No reporter is wired by policy (personal project; see README). The
    // component stack is the one thing the console would otherwise lose.
    console.error(error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <ErrorPage
        code="render_failed"
        call="draw_page()"
        line="This page hit a bug. Retry, or go back home."
        onRetry={this.reset}
        home
        onHome={this.reset}
      />
    );
  }
}
