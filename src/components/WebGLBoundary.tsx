import { Component, type ErrorInfo, type ReactNode } from 'react';

let cachedWebGLSupport: boolean | null = null;

/**
 * Zero-cost WebGL capability check cached once per session.
 * Avoids creating and destroying a throwaway GPU context during initial React
 * render (which previously stalled D3D11/ANGLE startup for 230–570ms before
 * First Paint). Runtime context-creation failures are caught by WebGLErrorBoundary.
 */
export function isWebGLAvailable(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof window === 'undefined') {
    cachedWebGLSupport = false;
    return false;
  }

  cachedWebGLSupport =
    'WebGL2RenderingContext' in window || 'WebGLRenderingContext' in window;
  return cachedWebGLSupport;
}

interface WebGLErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

/**
 * Graceful fallback boundary so any WebGL context loss or GPU driver failure
 * seamlessly drops back to the crisp CSS 3D editorial presentation.
 */
export class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  state: WebGLErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('[WebGLErrorBoundary] Fallback triggered:', error, info.componentStack);
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
