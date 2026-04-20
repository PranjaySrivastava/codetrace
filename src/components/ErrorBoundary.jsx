// src/components/ErrorBoundary.jsx
// Class component required by React's error boundary API.
// Catches runtime errors in the subtree and shows a friendly fallback.

import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // In production, send to an error tracking service (e.g., Sentry)
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface-900 flex items-center justify-center p-6">
          <div className="glass-card p-8 max-w-md text-center space-y-4">
            <div className="text-5xl">⚠️</div>
            <h2 className="font-display text-xl font-bold text-white">Something went wrong</h2>
            <p className="text-gray-400 text-sm font-body">
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <button
              className="btn-primary mt-2"
              onClick={() => this.setState({ hasError: false, error: null })}
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
