import React from 'react';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(
      '[AppErrorBoundary] Uncaught render error:',
      error,
      errorInfo.componentStack
    );
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen w-full flex items-center justify-center p-6 spatial-grid"
          style={{
            backgroundColor: 'var(--bg)',
            color: 'var(--fg)',
          }}
        >
          <div
            className="max-w-md w-full rounded-3xl border p-8 shadow-2xl space-y-5"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="space-y-2">
              <span
                className="font-mono text-[11px] tracking-[0.16em] uppercase block"
                style={{ color: 'var(--accent)' }}
              >
                Application Recovery
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight">
                Something went wrong
              </h1>
              <p
                className="text-sm leading-relaxed"
                style={{ color: 'var(--muted)' }}
              >
                An unexpected error interrupted rendering. Reload the page to
                restore the portfolio experience.
              </p>
            </div>

            {this.state.error?.message && (
              <p
                className="font-mono text-xs rounded-xl border px-3.5 py-2.5 break-words"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--muted)',
                }}
              >
                {this.state.error.message}
              </p>
            )}

            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#18B8D8] to-[#8B5CF6] shadow-lg shadow-[#18B8D8]/25 hover:opacity-95 transition-opacity"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default AppErrorBoundary;
