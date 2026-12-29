import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { SITE_DATA } from '../data/portfolio';
import {
  MOTION_DISTANCES,
  MOTION_EASE,
  Reveal,
} from './MotionPrimitives';
import {
  TiltCard,
  TiltLayer,
  useFinePointerHover,
} from './TiltCard';
import { useIsCompactViewport } from './useMobileViewport';
import { isWebGLAvailable, WebGLErrorBoundary } from './WebGLBoundary';

const HeroScene3D = lazy(() => import('./HeroScene3D'));

interface HeroProps {
  /** Fired once HeroScene3D renders its first usable frame (or DOM fallback mounts). */
  onSceneReady?: () => void;
}

export function Hero({ onSceneReady }: HeroProps = {}) {
  const heroRef = useRef<HTMLElement>(null);
  const canHover = useFinePointerHover();
  const compact = useIsCompactViewport();
  const isMobileRef = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 639px)').matches,
  );
  const [webglReady, setWebglReady] = useState<boolean>(false);
  const [webglChecked, setWebglChecked] = useState<boolean>(false);
  const heroScrollRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => {
      isMobileRef.current = mq.matches;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Let Hero HTML/CSS/fonts commit and paint cleanly on frame 0 before mounting
  // the lazy R3F HeroScene3D canvas (zero throwaway probe, zero artificial delay).
  useEffect(() => {
    if (!canHover) {
      setWebglReady(false);
      setWebglChecked(true);
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      setWebglReady(isWebGLAvailable());
      setWebglChecked(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [canHover]);

  // Always display the integrated 3D portrait stage on WebGL-capable desktop viewports.
  const showHeroWebGL = webglReady && canHover;
  const awaitingHeroWebGL = canHover && !webglChecked;
  const hasPortrait = Boolean(SITE_DATA.portrait.src);

  // If Hero truly uses the DOM portrait fallback (touch tablet or no WebGL),
  // signal readiness immediately so SpatialBackdrop3D still initializes on schedule.
  useEffect(() => {
    if (!canHover || (webglChecked && !webglReady)) {
      onSceneReady?.();
    }
  }, [canHover, webglChecked, webglReady, onSceneReady]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothScroll, 'change', (latest) => {
    heroScrollRef.current = latest;
  });

  // Multi-plane diverging scroll choreography
  const textY = useTransform(smoothScroll, [0, 1], [0, -24]);
  const textOpacity = useTransform(smoothScroll, [0, 0.92], [1, 0.72]);

  // Below 640px the portrait sits directly above the Current Degree divider,
  // so cap downward travel while keeping perceptible layered scroll parallax.
  const portraitY = useTransform(smoothScroll, (v) =>
    isMobileRef.current ? v * -10 : v * 42,
  );
  const backSheetY = useTransform(smoothScroll, (v) =>
    isMobileRef.current ? v * 3 : v * 84,
  );
  const backSheetRotate = useTransform(smoothScroll, (v) =>
    isMobileRef.current ? -4 - v * 2.5 : -4 - v * 5,
  );
  const cobaltPlateY = useTransform(smoothScroll, (v) =>
    isMobileRef.current ? v * -2 : v * 62,
  );
  const cobaltPlateRotate = useTransform(smoothScroll, (v) =>
    isMobileRef.current ? 3 + v * 2.5 : 3 + v * 4,
  );
  const gridDriftY = useTransform(smoothScroll, [0, 1], [0, 110]);

  return (
    <section
      ref={heroRef}
      id="top"
      className="relative overflow-x-clip pt-20 pb-6 sm:pt-24 sm:pb-10 lg:pt-22 lg:pb-9"
    >
      {/* Subtle architectural drafting backdrop + lightweight zero-blur radial glows across all viewports */}
      <motion.div
        aria-hidden="true"
        initial={compact ? { opacity: 0.35, scale: 1.04 } : { opacity: 0.25, scale: 1.06 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: compact ? 0.72 : 0.95, ease: MOTION_EASE }}
        style={{ y: gridDriftY }}
        className="editorial-grid-lines pointer-events-none absolute inset-x-0 top-0 h-[580px] origin-center [mask-image:radial-gradient(ellipse_75%_68%_at_68%_32%,black_16%,transparent_80%)]"
      />
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.2, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: compact ? 0.8 : 1.05, ease: MOTION_EASE }}
        className="pointer-events-none absolute top-14 right-0 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(30,78,216,0.11)_0%,rgba(30,78,216,0)_70%)] md:right-4 md:h-[420px] md:w-[420px] md:bg-[radial-gradient(circle,rgba(30,78,216,0.1)_0%,rgba(30,78,216,0.035)_44%,rgba(30,78,216,0)_72%)]"
      />
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.2, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: compact ? 0.85 : 1.1, delay: 0.08, ease: MOTION_EASE }}
        className="pointer-events-none absolute bottom-6 left-0 h-[260px] w-[300px] rounded-full bg-[radial-gradient(circle,rgba(224,90,71,0.085)_0%,rgba(224,90,71,0)_70%)] md:h-[280px] md:w-[340px] md:bg-[radial-gradient(circle,rgba(224,90,71,0.075)_0%,rgba(224,90,71,0.025)_44%,rgba(224,90,71,0)_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-7 sm:gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Editorial intro & identity column */}
          <motion.div
            style={{ y: textY, opacity: textOpacity }}
            className="lg:col-span-7"
          >
            <motion.div
              initial={compact ? { opacity: 0.25, y: 18 } : { opacity: 0.25, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: compact ? 0.52 : 0.62,
                delay: 0.04,
                ease: MOTION_EASE,
              }}
              className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-line-strong bg-surface/95 px-4 py-1.5 shadow-[0_2px_10px_-4px_rgba(15,31,61,0.12)]"
            >
              <span
                className="h-2 w-2 rounded-full bg-coral"
                aria-hidden="true"
              />
              <span className="font-mono text-[11px] font-medium tracking-wide text-navy uppercase">
                {SITE_DATA.role}
              </span>
            </motion.div>

            <h1
              style={{ perspective: compact ? 950 : 1100 }}
              className="font-serif text-[2.15rem] leading-[1.05] font-medium tracking-[-0.025em] text-navy min-[375px]:text-[2.4rem] sm:text-[3.35rem] lg:text-[3.4rem] xl:text-[4.1rem]"
            >
              <motion.span
                initial={
                  compact
                    ? { opacity: 0.28, y: 26, rotateX: 18 }
                    : { opacity: 0.28, y: 30, rotateX: 22 }
                }
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{
                  duration: compact ? 0.62 : 0.72,
                  delay: compact ? 0.08 : 0.06,
                  ease: MOTION_EASE,
                }}
                style={{ transformOrigin: 'center bottom' }}
                className="inline-block"
              >
                {SITE_DATA.name}{' '}
                <span className="font-serif font-normal text-coral italic">
                  —
                </span>{' '}
                AI
              </motion.span>{' '}
              <motion.span
                initial={
                  compact
                    ? { opacity: 0.28, y: 26, rotateX: 18 }
                    : { opacity: 0.28, y: 30, rotateX: 22 }
                }
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{
                  duration: compact ? 0.62 : 0.72,
                  delay: 0.16,
                  ease: MOTION_EASE,
                }}
                style={{ transformOrigin: 'center bottom' }}
                className="inline-block"
              >
                automation,{' '}
                <span className="text-cobalt italic">ML &amp;</span>
              </motion.span>{' '}
              <motion.span
                initial={
                  compact
                    ? { opacity: 0.28, y: 26, rotateX: 18 }
                    : { opacity: 0.28, y: 30, rotateX: 22 }
                }
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{
                  duration: compact ? 0.62 : 0.72,
                  delay: compact ? 0.24 : 0.26,
                  ease: MOTION_EASE,
                }}
                style={{ transformOrigin: 'center bottom' }}
                className="inline-block"
              >
                <span className="text-cobalt italic">software</span>{' '}
                engineering.
              </motion.span>
            </h1>

            <motion.p
              initial={compact ? { opacity: 0.28, y: 20 } : { opacity: 0.26, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: compact ? 0.58 : 0.68,
                delay: compact ? 0.3 : 0.36,
                ease: MOTION_EASE,
              }}
              className="mt-5 max-w-[38rem] text-balance text-[15px] leading-relaxed text-ink-muted sm:text-[17px]"
            >
              {SITE_DATA.heroSubtitle}
            </motion.p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3.5">
              <motion.a
                href="#projects"
                initial={compact ? { opacity: 0.28, y: 18 } : { opacity: 0.25, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: compact ? 0.54 : 0.64,
                  delay: compact ? 0.38 : 0.48,
                  ease: MOTION_EASE,
                }}
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-1.5 rounded-full bg-navy px-4.5 py-2.5 text-[13.5px] font-medium text-bg shadow-[0_8px_22px_-8px_rgba(15,31,61,0.45)] transition-colors duration-200 hover:bg-cobalt sm:gap-2 sm:px-6 sm:text-sm"
              >
                <span>Explore Projects</span>
                <ArrowDownRight className="h-4 w-4" />
              </motion.a>
              <motion.a
                href="#contact"
                initial={compact ? { opacity: 0.28, y: 18 } : { opacity: 0.25, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: compact ? 0.54 : 0.64,
                  delay: compact ? 0.45 : 0.58,
                  ease: MOTION_EASE,
                }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4.5 py-2.5 text-[13.5px] font-medium text-navy shadow-[0_2px_10px_-4px_rgba(15,31,61,0.08)] transition-colors duration-200 hover:border-cobalt hover:text-cobalt sm:gap-2 sm:px-6 sm:text-sm"
              >
                <span>Contact Me</span>
                <ArrowUpRight className="h-4 w-4" />
              </motion.a>
              {SITE_DATA.contact.resumeUrl && (
                <a
                  href={SITE_DATA.contact.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-navy"
                >
                  Resume
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </motion.div>

          {/* Integrated Spatial 3D Portrait Stage (desktop WebGL) with crisp DOM fallback */}
          {awaitingHeroWebGL ? (
            <div
              aria-hidden="true"
              className="relative mx-auto h-[470px] w-full max-w-[336px] sm:h-[500px] lg:col-span-5 lg:h-[520px] lg:max-w-none"
            />
          ) : showHeroWebGL ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.65, ease: MOTION_EASE }}
              className="relative mx-auto w-full max-w-[440px] lg:col-span-5 lg:max-w-none"
            >
              <WebGLErrorBoundary
                fallback={
                  <div className="mx-auto aspect-[4/5] w-full max-w-[330px] overflow-hidden rounded-2xl border border-line-strong bg-bg-alt shadow-[0_20px_38px_-14px_rgba(15,31,61,0.3)]">
                    {hasPortrait ? (
                      <img
                        src={SITE_DATA.portrait.src}
                        alt={SITE_DATA.portrait.alt}
                        width={800}
                        height={1000}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-serif text-4xl text-navy">
                        J<span className="text-coral">.</span>
                      </div>
                    )}
                  </div>
                }
              >
                <Suspense
                  fallback={
                    <div
                      aria-hidden="true"
                      className="mx-auto flex h-[470px] w-full max-w-[336px] items-center justify-center rounded-2xl border border-line-strong/45 bg-bg-alt/35 sm:h-[500px] lg:h-[520px]"
                    />
                  }
                >
                  <HeroScene3D
                    scrollProgressRef={heroScrollRef}
                    name={SITE_DATA.name}
                    slotLabel={SITE_DATA.portrait.slotLabel}
                    caption={SITE_DATA.portrait.caption}
                    portraitSrc={SITE_DATA.portrait.src}
                    onReady={onSceneReady}
                  />
                </Suspense>
              </WebGLErrorBoundary>
            </motion.div>
          ) : (
            <motion.figure
            style={{ perspective: compact ? 980 : 1100 }}
            className="relative mx-auto w-full max-w-[218px] pt-2 pb-4 min-[410px]:max-w-[240px] sm:max-w-[264px] sm:pt-3 sm:pb-5 lg:col-span-5 lg:ml-auto lg:mr-4 lg:max-w-[336px] lg:pt-2 lg:pb-2"
          >
            {/* Subtle concentric orbital rings matching desktop HeroScene3D framing */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: compact ? 0.9 : 1.2,
                delay: compact ? 0.22 : 0.4,
                ease: MOTION_EASE,
              }}
              style={{ y: gridDriftY }}
              className="pointer-events-none absolute top-1/2 left-1/2 h-[292px] w-[292px] -translate-x-1/2 -translate-y-1/2 min-[410px]:h-[324px] min-[410px]:w-[324px] sm:h-[360px] sm:w-[360px] lg:h-[430px] lg:w-[430px]"
            >
              <span className="absolute inset-0 rounded-full border border-cobalt/22" />
              <span className="absolute inset-[11%] -rotate-12 rounded-full border border-coral/26" />
              <span className="absolute top-[18%] -right-0.5 h-1.5 w-1.5 rotate-45 bg-coral/80" />
              <span className="absolute bottom-[16%] left-[12%] h-1.5 w-1.5 rotate-45 bg-cobalt/80" />
            </motion.div>

            {/* Grounded soft contact shadow under the monolith assembly */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scaleX: 0.8 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{
                duration: compact ? 0.78 : 1.05,
                delay: compact ? 0.2 : 0.35,
                ease: MOTION_EASE,
              }}
              className="pointer-events-none absolute -bottom-1 left-1/2 h-5 w-[108%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(15,31,61,0.2)_0%,rgba(15,31,61,0.06)_48%,rgba(15,31,61,0)_76%)] sm:-bottom-1.5 sm:h-6"
            />

            {/* Plane 0: Angled warm-linen drafting sheet with live scroll-linked parallax */}
            <motion.div
              aria-hidden="true"
              initial={
                compact
                  ? { opacity: 0.25, x: -20, rotateY: -16, scale: 0.92 }
                  : { opacity: 0, x: -34, rotateY: -24, scale: 0.9 }
              }
              animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
              transition={{
                duration: compact ? 0.72 : 1.05,
                delay: compact ? 0.18 : 0.35,
                ease: MOTION_EASE,
              }}
              style={{ y: backSheetY, rotate: backSheetRotate }}
              className="pointer-events-none absolute -top-1.5 -left-3.5 right-4 bottom-2.5 rounded-2xl border border-line-strong bg-bg-alt shadow-[0_12px_26px_-14px_rgba(15,31,61,0.2)] sm:-top-2 sm:-left-5 sm:right-6 sm:bottom-3.5"
            >
              <span className="absolute top-2 left-2.5 font-mono text-[8.5px] text-ink-subtle sm:top-2.5 sm:left-3 sm:text-[10px]">
                +
              </span>
              <span className="absolute top-2 right-2.5 font-mono text-[7.5px] tracking-[0.14em] text-ink-subtle uppercase sm:top-2.5 sm:right-3.5 sm:text-[8.5px]">
                Folio · 01
              </span>
              <span className="absolute bottom-2 left-2.5 font-mono text-[7px] tracking-[0.12em] text-ink-subtle/80 uppercase sm:bottom-2.5 sm:left-3.5 sm:text-[8px]">
                Ratio 4:5
              </span>
            </motion.div>

            {/* Plane 1: Offset cobalt architectural plate with live scroll-linked parallax */}
            <motion.div
              aria-hidden="true"
              initial={
                compact
                  ? { opacity: 0.25, x: 20, rotateY: 16, scale: 0.92 }
                  : { opacity: 0, x: 34, rotateY: 24, scale: 0.9 }
              }
              animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
              transition={{
                duration: compact ? 0.72 : 1.05,
                delay: compact ? 0.26 : 0.48,
                ease: MOTION_EASE,
              }}
              style={{ y: cobaltPlateY, rotate: cobaltPlateRotate }}
              className="pointer-events-none absolute top-3.5 -right-3 bottom-0.5 left-5 rounded-2xl border border-cobalt/45 bg-[linear-gradient(155deg,rgba(79,118,238,0.24)_0%,rgba(30,78,216,0.3)_100%)] shadow-[0_14px_30px_-14px_rgba(30,78,216,0.28)] sm:top-5 sm:-right-4 sm:bottom-1 sm:left-7"
            >
              <span className="absolute right-2.5 bottom-2 font-mono text-[8px] text-white/80 sm:right-3 sm:bottom-2.5 sm:text-[9px]">
                +
              </span>
            </motion.div>

            {/* Plane 2: Interactive 3D Navy Monolith Portrait Frame (touch & mouse responsive) */}
            <motion.div
              initial={
                compact
                  ? { opacity: 0.3, y: 26, rotateX: 14, rotateY: -10, scale: 0.92 }
                  : { opacity: 0, y: 44, rotateX: 16, rotateY: -12, scale: 0.9 }
              }
              animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
              transition={{
                duration: compact ? 0.78 : 1.12,
                delay: compact ? 0.14 : 0.28,
                ease: MOTION_EASE,
              }}
              style={{ y: portraitY }}
              className="relative z-10"
            >
              <TiltCard maxTilt={9} perspective={900} tone="light">
                <div className="preserve-3d relative rounded-[16px] bg-navy p-[4.5px] shadow-[0_20px_38px_-14px_rgba(15,31,61,0.38),0_4px_12px_-3px_rgba(15,31,61,0.2)] ring-1 ring-white/15 sm:rounded-[18px] sm:p-[5.5px]">
                  {/* Brushed coral right spine trim matching desktop monolith */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-5 -right-[1px] bottom-5 w-[2.5px] rounded-r-full bg-coral/90"
                  />
                  <div className="preserve-3d rounded-[12px] bg-surface p-1.5 sm:rounded-[13px] sm:p-2">
                    <TiltLayer depth={18}>
                      {/* Drop-in 4:5 portrait area — swap SITE_DATA.portrait.src later with zero layout change */}
                      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[8px] border border-line bg-bg-alt sm:rounded-[9px]">
                        {hasPortrait ? (
                          <>
                            <img
                              src={SITE_DATA.portrait.src}
                              alt={SITE_DATA.portrait.alt}
                              width={800}
                              height={1000}
                              className="h-full w-full object-cover object-center"
                              loading="eager"
                              decoding="async"
                              fetchPriority="high"
                            />
                            {/* Subtle recessed archival window-mat shadow & hairline bevel */}
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 rounded-[8px] shadow-[inset_0_5px_14px_rgba(12,20,36,0.28),inset_0_0_0_1px_rgba(15,31,61,0.16),inset_0_-2px_8px_rgba(12,20,36,0.12)] sm:rounded-[9px]"
                            />
                          </>
                        ) : (
                          <div className="relative flex h-full w-full flex-col items-center justify-between bg-[radial-gradient(ellipse_90%_75%_at_50%_22%,#ffffff_0%,#f3ede2_58%,#e7dfd0_100%)] p-3 sm:p-4">
                            {/* Subtle archival registration hairlines */}
                            <span
                              aria-hidden="true"
                              className="editorial-grid-lines pointer-events-none absolute inset-0 opacity-65"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-2 rounded-md border border-dashed border-navy/15 sm:inset-2.5 sm:rounded-lg"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute top-1/2 left-2.5 right-2.5 h-px bg-navy/[0.06]"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute top-2.5 bottom-2.5 left-1/2 w-px bg-navy/[0.06]"
                            />

                            {/* Corner markers */}
                            <div className="relative z-10 flex w-full items-center justify-between">
                              <span className="rounded-full border border-line-strong bg-surface/90 px-2 py-0.5 font-mono text-[7.5px] font-medium tracking-[0.11em] text-navy uppercase sm:px-2.5 sm:text-[8.5px]">
                                {SITE_DATA.portrait.slotLabel}
                              </span>
                              <span
                                className="h-1.5 w-1.5 rounded-full bg-coral sm:h-2 sm:w-2"
                                aria-hidden="true"
                              />
                            </div>

                            {/* Designed neutral monogram centerpiece (no fake face/stock photo) */}
                            <div className="relative z-10 flex flex-col items-center text-center">
                              <div className="relative flex h-[4.15rem] w-[4.15rem] items-center justify-center rounded-full border border-navy/15 bg-surface/85 shadow-[0_10px_24px_-10px_rgba(15,31,61,0.22)] sm:h-20 sm:w-20">
                                <span
                                  className="absolute -inset-1.5 rounded-full border border-dashed border-cobalt/30 sm:-inset-2"
                                  aria-hidden="true"
                                />
                                <span className="font-serif text-[2.1rem] font-medium tracking-tight text-navy sm:text-[2.65rem]">
                                  J<span className="text-coral">.</span>
                                </span>
                              </div>
                              <p className="mt-2.5 font-serif text-[16px] font-medium tracking-tight text-navy sm:mt-3.5 sm:text-[18.5px]">
                                {SITE_DATA.name}
                              </p>
                              <p className="mt-0.5 font-mono text-[7.5px] tracking-[0.13em] text-cobalt uppercase sm:mt-1 sm:text-[8.5px]">
                                Portrait Reserved
                              </p>
                            </div>

                            {/* Bottom neutral spec note */}
                            <div className="relative z-10 w-full rounded-md border border-line-strong/80 bg-surface/85 px-2 py-1 text-center sm:rounded-lg sm:px-2.5 sm:py-1.5">
                              <p className="text-balance font-mono text-[7px] leading-snug text-ink-muted sm:text-[8.5px]">
                                Personal photograph will be placed here
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </TiltLayer>

                    <TiltLayer depth={28}>
                      <figcaption className="flex items-center justify-between gap-1.5 px-1 pt-1.5 pb-0.5 sm:px-1.5 sm:pt-2">
                        <span className="truncate font-mono text-[7.2px] tracking-[0.06em] text-ink-subtle uppercase sm:text-[8.5px]">
                          {SITE_DATA.portrait.caption}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[7.2px] font-medium text-navy sm:gap-1.5 sm:text-[8.5px]">
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-cobalt"
                            aria-hidden="true"
                          />
                          Open to Roles
                        </span>
                      </figcaption>
                    </TiltLayer>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          </motion.figure>
          )}
        </div>

        {/* Compact above-the-fold metadata strip */}
        <div className="mt-7 grid grid-cols-1 gap-5 border-t border-line-strong pt-4 sm:mt-6 sm:grid-cols-3 sm:pt-5 lg:mt-5">
          <Reveal
            trigger={compact ? 'view' : 'mount'}
            delay={compact ? 0.04 : 0.66}
            y={MOTION_DISTANCES.base}
            duration={0.66}
          >
            <p className="font-mono text-[10.5px] tracking-[0.12em] text-ink-subtle uppercase">
              Current Degree
            </p>
            <p className="mt-1 text-sm font-semibold text-navy">
              MCA in AI &amp; Data Science
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              Poornima University · 2025–2027
            </p>
          </Reveal>
          <Reveal
            trigger={compact ? 'view' : 'mount'}
            delay={compact ? 0.14 : 0.76}
            y={MOTION_DISTANCES.base}
            duration={0.66}
            className="sm:border-l sm:border-line sm:pl-6"
          >
            <p className="font-mono text-[10.5px] tracking-[0.12em] text-ink-subtle uppercase">
              Internship
            </p>
            <p className="mt-1 text-sm font-semibold text-navy">
              Voice &amp; Agentic AI Intern
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              SpeedTech.ai, Pune · May–Aug 2026
            </p>
          </Reveal>
          <Reveal
            trigger={compact ? 'view' : 'mount'}
            delay={compact ? 0.24 : 0.86}
            y={MOTION_DISTANCES.base}
            duration={0.66}
            className="sm:border-l sm:border-line sm:pl-6"
          >
            <p className="font-mono text-[10.5px] tracking-[0.12em] text-ink-subtle uppercase">
              Target Focus
            </p>
            <p className="mt-1 text-sm font-semibold text-navy">
              AI, ML &amp; Software
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              Automation, Python pipelines &amp; web platforms
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
