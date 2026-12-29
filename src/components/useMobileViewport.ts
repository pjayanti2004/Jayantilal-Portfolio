import { useEffect, useState } from 'react';

/**
 * Lightweight viewport check matching Tailwind's `md` breakpoint (768px).
 * Initializes synchronously so mobile renders its fast path on frame 1 without layout shift.
 */
export function useIsCompactViewport(maxWidth = 767): boolean {
  const [isCompact, setIsCompact] = useState<boolean>(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return false;
    }
    return window.matchMedia(`(max-width: ${maxWidth}px)`).matches;
  });

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const query = window.matchMedia(`(max-width: ${maxWidth}px)`);
    const update = () => setIsCompact(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, [maxWidth]);

  return isCompact;
}
