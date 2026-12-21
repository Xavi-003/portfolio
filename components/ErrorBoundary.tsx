/**
 * Enhanced Error Boundary with Full Error Handling
 * Catches and displays component errors gracefully
 */

import React, { Component, ReactNode, ErrorInfo } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ((error: Error, retry: () => void) => ReactNode);
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  resetKeys?: Array<string | number>;
  level?: 'page' | 'component' | 'section';
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error Boundary caught an error:', error, errorInfo);
    }

    // Call external error handler
    this.props.onError?.(error, errorInfo);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    const { resetKeys } = this.props;
    const { hasError } = this.state;

    // Reset error boundary when reset keys change
    const hasResetKeyChanged = resetKeys?.some(
      (key, index) => key !== prevProps.resetKeys?.[index]
    );

    if (hasResetKeyChanged && hasError) {
      this.setState({
        hasError: false,
        error: null,
        errorInfo: null,
      });
    }
  }

  retry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    const { hasError, error, errorInfo } = this.state;
    const { children, fallback, level = 'component' } = this.props;

    if (hasError) {
      // Use custom fallback if provided
      if (typeof fallback === 'function') {
        return fallback(error || new Error('Unknown error'), this.retry);
      }

      if (fallback) {
        return fallback;
      }

      // Default error UI (no framer-motion coupling on entry bundle)
      return (
        <div
          role="alert"
          className={`
            flex items-center justify-center p-4 rounded-2xl border border-red-500/30 bg-[#0a0015] text-white
            ${level === 'page' ? 'min-h-dvh' : level === 'section' ? 'min-h-[400px]' : 'min-h-[200px]'}
          `}
        >
          <div className="max-w-lg text-center">
            <div className="flex justify-center mb-4">
              <AlertTriangle className="w-12 h-12 text-red-400" aria-hidden="true" />
            </div>

            <h2 className="text-2xl font-bold mb-2 text-red-400">Something went wrong</h2>

            <p className="text-gray-300 mb-4">
              An unexpected error occurred while rendering this section.
            </p>

            {process.env.NODE_ENV === 'development' && error && (
              <details className="mb-4 p-3 bg-black/50 border border-white/10 rounded text-left text-xs">
                <summary className="cursor-pointer font-mono font-bold mb-2 text-white">Error Details</summary>
                <div className="font-mono text-red-300 whitespace-pre-wrap break-words">
                  <p className="mb-2"><strong>Error:</strong> {error.toString()}</p>
                  {errorInfo && (
                    <p className="text-gray-300">
                      <strong>Component Stack:</strong>
                      <br />
                      {errorInfo.componentStack}
                    </p>
                  )}
                </div>
              </details>
            )}

            <button
              type="button"
              onClick={this.retry}
              className="inline-flex items-center gap-2 min-h-11 px-6 py-2 bg-neon-violet hover:bg-neon-purple text-white rounded-full font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return children;
  }
}

// Functional component wrapper for easier usage
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>
) => {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;

  return WrappedComponent;
};

export default ErrorBoundary;