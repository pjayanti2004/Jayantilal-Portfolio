import { useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { GraduationCap } from 'lucide-react';
import { SITE_DATA } from '../data/portfolio';
import {
  MOTION_DISTANCES,
  MOTION_DURATIONS,
  MOTION_EASE,
  Reveal,
  RevealGroup,
  RevealItem,
  SpatialSection,
  VIEWPORT_ONCE,
} from './MotionPrimitives';
import { SectionHeader } from './SectionHeader';
import { TiltCard, TiltLayer } from './TiltCard';
import { useIsCompactViewport } from './useMobileViewport';

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const compact = useIsCompactViewport();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const watermarkY = useTransform(scrollYProgress, [0, 1], [-44, 62]);
  const narrativeParallaxY = useTransform(scrollYProgress, [0, 1], [20, -20]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="section-rule relative overflow-x-clip bg-bg-alt/35 py-8 sm:py-14 lg:py-16"
    >
      {/* Subtle scroll-linked editorial section numeral */}
      <motion.span
        aria-hidden="true"
        style={{ y: watermarkY }}
        className="pointer-events-none absolute -top-6 right-6 hidden select-none font-serif text-[12rem] leading-none font-medium text-navy/[0.045] lg:block"
      >
        01
      </motion.span>

      <SpatialSection className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          index="01"
          eyebrow="About"
          title="Building across automation, applied AI, and software."
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <motion.div
            style={{ y: narrativeParallaxY }}
            className="lg:col-span-7"
          >
            <RevealGroup
              stagger={0.2}
              delayChildren={0.14}
              className="space-y-5"
            >
              <RevealItem y={28} duration={0.96}>
                <p className="font-serif text-xl leading-relaxed text-navy sm:text-[1.45rem]">
                  {SITE_DATA.about.lead}
                </p>
              </RevealItem>
              <RevealItem y={26} duration={0.92}>
                <p className="text-[15px] leading-[1.78] text-ink-muted sm:text-base">
                  {SITE_DATA.about.body}
                </p>
              </RevealItem>
            </RevealGroup>
          </motion.div>

          <div
            style={{ perspective: 1200 }}
            className="space-y-4 lg:col-span-5"
          >
            <Reveal delay={0.12} y={MOTION_DISTANCES.subtle} duration={MOTION_DURATIONS.fast}>
              <div className="mb-2 flex items-center gap-2 font-mono text-xs font-medium tracking-[0.12em] text-navy uppercase">
                <GraduationCap className="h-4 w-4 text-cobalt" />
                <span>Education</span>
              </div>
            </Reveal>
            {SITE_DATA.education.map((item, idx) => (
              <motion.div
                key={item.degree}
                initial={
                  compact
                    ? { opacity: 0.22, x: 22, y: 18, rotateY: -12, scale: 0.96 }
                    : { opacity: 0, x: 42, y: 24, rotateY: -18, scale: 0.95 }
                }
                whileInView={{ opacity: 1, x: 0, y: 0, rotateY: 0, scale: 1 }}
                viewport={VIEWPORT_ONCE}
                transition={{
                  duration: compact ? 0.66 : 1.02,
                  delay: compact ? 0.08 + idx * 0.1 : 0.2 + idx * 0.22,
                  ease: MOTION_EASE,
                }}
                style={{ transformOrigin: 'right center' }}
                className="perspective-stage"
              >
                <TiltCard maxTilt={9} tone="light">
                  <article className="preserve-3d rounded-2xl border border-line-strong/80 bg-surface p-5 shadow-[0_1px_0_rgba(15,31,61,0.08),0_16px_32px_-16px_rgba(15,31,61,0.16)] transition-colors duration-200 hover:border-cobalt/45">
                    <TiltLayer depth={26}>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase ${
                            item.status === 'In Progress'
                              ? 'bg-cobalt-soft text-cobalt'
                              : 'bg-bg-alt text-ink-muted'
                          }`}
                        >
                          {item.status}
                        </span>
                        {item.period !== item.status && (
                          <span className="font-mono text-[11px] text-ink-subtle">
                            {item.period}
                          </span>
                        )}
                      </div>
                    </TiltLayer>
                    <TiltLayer depth={18}>
                      <h3 className="mt-3 text-sm font-semibold leading-snug text-navy">
                        {item.degree}
                      </h3>
                      <p className="mt-1 text-xs text-ink-muted">
                        {item.institution}
                      </p>
                    </TiltLayer>
                  </article>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </SpatialSection>
    </section>
  );
}
