import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Stops one broken screen from taking the whole app down with it. Without this
 * a render error leaves the family staring at a blank page.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Stashfam hit an error while rendering:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="crash">
        <div className="card crash__card">
          <div className="eyebrow">Something broke</div>
          <h1 className="page-title" style={{ marginTop: 10 }}>
            That screen didn't load
          </h1>
          <p className="page-subtitle">
            Your data is safe — nothing was changed. Reload the page and you'll be back where you were.
          </p>
          <pre className="crash__detail">{this.state.error.message}</pre>
          <div className="crash__actions">
            <button type="button" className="btn btn--secondary btn--md" onClick={() => this.setState({ error: null })}>
              Try again
            </button>
            <button type="button" className="btn btn--primary btn--md" onClick={() => window.location.reload()}>
              Reload Stashfam
            </button>
          </div>
        </div>
      </div>
    );
  }
}
