import React, { ErrorInfo, ReactNode } from "react";

import { ErrorPage, isChunkLoadError } from "@/widgets/ErrorPage";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Render the fallback inside the page area (sidebar stays usable). */
  embedded?: boolean;
  /** When this changes (e.g. the route), a shown error is cleared. */
  resetKey?: string;
}

interface ErrorBoundaryState {
  error: unknown;
  hasError: boolean;
}

const CHUNK_RELOAD_FLAG = "logomir:chunk-reload";

/**
 * Catches render errors below it so one broken widget shows a friendly
 * screen instead of a blank page. Page-level instances reset on navigation.
 */
class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null, hasError: false };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error, hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // A new version was deployed and this tab still references old chunks:
    // reload once to pick up the new build (guarded against reload loops).
    if (isChunkLoadError(error) && !sessionStorage.getItem(CHUNK_RELOAD_FLAG)) {
      sessionStorage.setItem(CHUNK_RELOAD_FLAG, "1");
      window.location.reload();

      return;
    }
    // eslint-disable-next-line no-console
    console.error("Unhandled UI error:", error, errorInfo);
  }

  componentDidUpdate(prev: ErrorBoundaryProps) {
    if (this.state.hasError && prev.resetKey !== this.props.resetKey) {
      this.reset();
    }
  }

  reset = () => this.setState({ error: null, hasError: false });

  render() {
    if (this.state.hasError) {
      return (
        <ErrorPage
          embedded={this.props.embedded}
          error={this.state.error}
          variant="crash"
          onRetry={this.reset}
        />
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
