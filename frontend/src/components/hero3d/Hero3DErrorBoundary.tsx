import React from 'react';

interface Hero3DErrorBoundaryProps {
  fallback: React.ReactNode;
  onError?: () => void;
  children: React.ReactNode;
}

interface Hero3DErrorBoundaryState {
  hasError: boolean;
}

/**
 * Isolates WebGL / React Three Fiber runtime errors so the hero
 * cleanly degrades to Hero3DFallback without breaking the page.
 */
export class Hero3DErrorBoundary extends React.Component<
  Hero3DErrorBoundaryProps,
  Hero3DErrorBoundaryState
> {
  constructor(props: Hero3DErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): Hero3DErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.warn('[Hero3D] WebGL scene fallback triggered:', error.message);
    this.props.onError?.();
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
