import { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Calendar, MapPin } from 'lucide-react';
import { SITE_DATA } from '../data/portfolio';
import {
  MOTION_DISTANCES,
  MOTION_EASE,
  Reveal,
  SpatialSection,
  VIEWPORT_ONCE,
} from './MotionPrimitives';
import { SectionHeader } from './SectionHeader';
import { TiltCard, TiltLayer } from './TiltCard';
import { useIsCompactViewport } from './useMobileViewport';

export function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const compact = useIsCompactViewport();

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const watermarkY = useTransform(sectionProgress, [0, 1], [-36, 52]);

  const { scrollYProgress: railProgress } = useScroll({
    target: timelineRef,
    offset: ['start 80%', 'end 55%'],
  });
  const railScaleY = useSpring(railProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const experienceContent = (
    <>
      <SectionHeader
        index="03"
        eyebrow="Experience"
        title="Industry internship experience."
      />

      <div ref={timelineRef} className="relative pl-4 sm:pl-10">
        {/* Resting subtle timeline track */}
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-0 w-[2px] rounded-full bg-line-strong"
        />
        {/* Scroll-linked cobalt drawing rail */}
        <motion.span
          aria-hidden="true"
          style={{ scaleY: railScaleY }}
          className="absolute top-0 bottom-0 left-0 w-[2px] origin-top rounded-full bg-gradient-to-b from-cobalt via-cobalt to-coral"
        />

        {SITE_DATA.experience.map((item) => {
          const headerBlock = (
            <div className="flex flex-col gap-2.5 border-b border-line pb-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:pb-6">
              <div>
                <span className="inline-flex rounded-full bg-cobalt-soft px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-cobalt sm:px-3 sm:py-1 sm:text-[11px]">
                  {item.type}
                </span>
                <h3 className="mt-2 font-serif text-2xl font-medium tracking-tight text-navy sm:mt-3 sm:text-[1.75rem]">
                  {item.role}
                </h3>
                <p className="mt-0.5 text-sm font-semibold text-coral sm:mt-1">
                  {item.organization}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-xs text-ink-muted sm:flex-col sm:items-end sm:gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-alt px-2.5 py-1 text-[11px] sm:gap-2 sm:px-3 sm:text-xs">
                  <Calendar className="h-3.5 w-3.5 text-cobalt" />
                  {item.period}
                </span>
                <span className="inline-flex items-center gap-1 px-0.5 text-[11.5px] sm:gap-1.5 sm:px-1 sm:text-xs">
                  <MapPin className="h-3.5 w-3.5 text-ink-subtle" />
                  {item.location}
                </span>
              </div>
            </div>
          );

          const cardInner = (
            <>
              {compact ? headerBlock : <TiltLayer depth={18}>{headerBlock}</TiltLayer>}

              <Reveal
                delay={compact ? 0.14 : 0.22}
                y={compact ? 16 : 26}
                duration={compact ? 0.6 : 0.92}
              >
                <p className="mt-3.5 max-w-3xl text-[14px] leading-relaxed text-navy sm:mt-5 sm:text-base">
                  {item.summary}
                </p>
              </Reveal>

              {item.highlights.length > 0 && (
                <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:mt-6 sm:gap-3.5 md:grid-cols-2 md:gap-x-8">
                  {item.highlights.map((bullet, idx) => (
                    <motion.li
                      key={bullet.title}
                      initial={
                        compact
                          ? { opacity: 0.3, y: 12 }
                          : { opacity: 0, y: MOTION_DISTANCES.subtle }
                      }
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={VIEWPORT_ONCE}
                      transition={{
                        duration: compact ? 0.48 : 0.82,
                        delay: compact
                          ? 0.08 + Math.min(idx * 0.05, 0.2)
                          : 0.34 + idx * 0.14,
                        ease: MOTION_EASE,
                      }}
                      className="text-[13px] leading-[1.45] text-ink-muted sm:text-sm sm:leading-relaxed"
                    >
                      <p className="font-semibold text-navy">
                        <span className="font-mono text-[10.5px] font-semibold text-coral sm:text-[11px]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="mx-1.5 font-normal text-line-strong" aria-hidden="true">
                          —
                        </span>
                        {bullet.title}
                      </p>
                      <p className="mt-0.5">{bullet.detail}</p>
                    </motion.li>
                  ))}
                </ul>
              )}
            </>
          );

          return (
            <motion.div
              key={`${item.organization}-${item.period}`}
              initial={
                compact
                  ? { opacity: 0.25, y: 18 }
                  : { opacity: 0, x: 38, y: 28, rotateY: -12, scale: 0.96 }
              }
              whileInView={{ opacity: 1, x: 0, y: 0, rotateY: 0, scale: 1 }}
              viewport={VIEWPORT_ONCE}
              transition={{
                duration: compact ? 0.62 : 1.06,
                ease: MOTION_EASE,
              }}
              style={
                compact
                  ? undefined
                  : { transformOrigin: 'left center', perspective: 1300 }
              }
              className="relative"
            >
              <motion.span
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={VIEWPORT_ONCE}
                transition={{
                  type: 'spring',
                  stiffness: 380,
                  damping: 22,
                  delay: 0.1,
                }}
                className="absolute -left-[calc(1rem+6px)] top-6 h-3.5 w-3.5 rounded-full border-2 border-surface bg-cobalt shadow-[0_0_0_4px_rgba(30,78,216,0.16)] sm:-left-[calc(2.5rem+6px)] sm:top-9"
                aria-hidden="true"
              />

              {/* Mobile renders on a completely flat 2D plane (no perspective/preserve-3d/translateZ) so text stays pixel-crisp */}
              {compact ? (
                <div className="rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(15,31,61,0.05),0_12px_30px_-14px_rgba(15,31,61,0.10)] transition-colors duration-200 sm:p-9">
                  {cardInner}
                </div>
              ) : (
                <TiltCard maxTilt={3.5} tone="light" sheenOpacity={0.07}>
                  <div className="preserve-3d rounded-2xl border border-line bg-surface p-4 transition-colors duration-200 hover:border-cobalt/35 sm:p-9">
                    {cardInner}
                  </div>
                </TiltCard>
              )}
            </motion.div>
          );
        })}
      </div>
    </>
  );

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="section-rule relative overflow-x-clip bg-bg-alt/35 py-8 sm:py-14 lg:py-16"
    >
      <motion.span
        aria-hidden="true"
        style={{ y: watermarkY }}
        className="pointer-events-none absolute -top-6 right-6 hidden select-none font-serif text-[12rem] leading-none font-medium text-navy/[0.045] lg:block"
      >
        03
      </motion.span>

      {/* Bypass SpatialSection's scroll-linked rotateX/scale warp on mobile so Experience text stays crisp at every scroll position */}
      {compact ? (
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          {experienceContent}
        </div>
      ) : (
        <SpatialSection className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          {experienceContent}
        </SpatialSection>
      )}
    </section>
  );
}
