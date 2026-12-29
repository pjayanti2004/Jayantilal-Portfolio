import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Experience } from './components/Experience';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { isWebGLAvailable, WebGLErrorBoundary } from './components/WebGLBoundary';

const SpatialBackdrop3D = lazy(() => import('./components/SpatialBackdrop3D'));

function scheduleIdle(cb: () => void, timeout = 300): () => void {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    const id = (
      window as Window & {
        requestIdleCallback: (fn: () => void, opts?: { timeout: number }) => number;
      }
    ).requestIdleCallback(cb, { timeout });
    return () => {
      (
        window as Window & { cancelIdleCallback: (handle: number) => void }
      ).cancelIdleCallback(id);
    };
  }
  const id = globalThis.setTimeout(cb, 0);
  return () => globalThis.clearTimeout(id);
}

export default function App() {
  // Stagger SpatialBackdrop3D behind HeroScene3D on desktop so both WebGL contexts
  // never compete on the same frame. Mobile keeps its 1150ms post-Hero deferral.
  const [enableBackdrop, setEnableBackdrop] = useState(false);
  const backdropScheduledRef = useRef(false);
  const cancelBackdropTimerRef = useRef<(() => void) | null>(null);
  const cancelIdleRef = useRef<(() => void) | null>(null);

  const scheduleBackdrop = useCallback((delayMs: number, idleTimeout: number) => {
    if (backdropScheduledRef.current) return;
    backdropScheduledRef.current = true;
    cancelBackdropTimerRef.current?.();
    cancelIdleRef.current?.();

    const timer = globalThis.setTimeout(() => {
      cancelIdleRef.current = scheduleIdle(() => {
        if (isWebGLAvailable()) {
          setEnableBackdrop(true);
        }
      }, idleTimeout);
    }, delayMs);

    cancelBackdropTimerRef.current = () => {
      globalThis.clearTimeout(timer);
      cancelIdleRef.current?.();
      cancelIdleRef.current = null;
    };
  }, []);

  // Invoked by Hero once HeroScene3D finishes its first rendered frame (or immediately
  // if Hero uses its DOM portrait fallback). ~400ms yield avoids dual-context contention.
  const handleHeroSceneReady = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      scheduleBackdrop(400, 300);
    }
  }, [scheduleBackdrop]);

  useEffect(() => {
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
    // Mobile: preserve existing 1150ms + requestIdleCallback deferral.
    // Desktop: safety fallback if HeroScene3D somehow stalls before firing onReady.
    if (!isDesktop) {
      scheduleBackdrop(1150, 600);
    } else {
      const safetyTimer = globalThis.setTimeout(() => {
        scheduleBackdrop(0, 300);
      }, 1800);
      return () => {
        globalThis.clearTimeout(safetyTimer);
        cancelBackdropTimerRef.current?.();
      };
    }

    return () => {
      cancelBackdropTimerRef.current?.();
    };
  }, [scheduleBackdrop]);

  return (
    <MotionConfig reducedMotion="never">
      <div className="relative min-h-screen text-ink">
        {enableBackdrop && (
          <WebGLErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <SpatialBackdrop3D />
            </Suspense>
          </WebGLErrorBoundary>
        )}
        <Navbar />
        <main className="relative z-10">
          <Hero onSceneReady={handleHeroSceneReady} />
          <About />
          <Skills />
          <Experience />
          <Projects />
          <Contact />
        </main>
        <div className="relative z-10">
          <Footer />
        </div>
      </div>
    </MotionConfig>
  );
}
