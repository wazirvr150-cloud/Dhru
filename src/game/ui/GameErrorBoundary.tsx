import React from 'react';

interface GameErrorBoundaryProps {
  children: React.ReactNode;
}

interface GameErrorBoundaryState {
  error: Error | null;
}

/**
 * Prevents a recoverable React / R3F render error from taking down the
 * surrounding game UI. The player can retry the renderer or reload the page.
 */
export class GameErrorBoundary extends React.Component<
  GameErrorBoundaryProps,
  GameErrorBoundaryState
> {
  state: GameErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): GameErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[Dhruvendra] Game renderer failed:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <main
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#06080f] p-6 text-[#f3efe6]"
          role="alert"
          aria-live="assertive"
        >
          <section className="w-full max-w-lg rounded-xl border border-[#d9b25f]/30 bg-[#10141e] p-6 shadow-2xl">
            <p className="text-xs uppercase tracking-[0.25em] text-[#d9b25f]">
              Renderer recovery
            </p>
            <h1 className="mt-3 font-display text-2xl">The game view encountered an error</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#bdb8ad]">
              Your saved journey is kept in this browser. You can retry the game view or reload
              the page to restore the renderer.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => this.setState({ error: null })}
                className="rounded bg-[#d9b25f] px-4 py-2 text-sm font-semibold text-[#090b10] hover:bg-[#e7c578]"
              >
                Retry game view
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded border border-white/15 px-4 py-2 text-sm text-[#e6dfd1] hover:border-[#d9b25f]/60"
              >
                Reload page
              </button>
            </div>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
