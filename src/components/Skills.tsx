import { useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { SITE_DATA } from '../data/portfolio';
import {
  MOTION_EASE,
  SpatialSection,
  VIEWPORT_ONCE,
} from './MotionPrimitives';
import { SectionHeader } from './SectionHeader';
import { TiltCard, TiltLayer } from './TiltCard';
import { useIsCompactViewport } from './useMobileViewport';

export function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const compact = useIsCompactViewport();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const watermarkY = useTransform(scrollYProgress, [0, 1], [-40, 58]);

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="section-rule relative overflow-x-clip py-8 sm:py-14 lg:py-16"
    >
      <motion.span
        aria-hidden="true"
        style={{ y: watermarkY }}
        className="pointer-events-none absolute -top-6 right-6 hidden select-none font-serif text-[12rem] leading-none font-medium text-navy/[0.038] lg:block"
      >
        02
      </motion.span>

      <SpatialSection className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          index="02"
          eyebrow="Skills"
          title="Core tools and engineering domains."
          description="Confirmed technologies across AI automation, programming, web development, and software testing."
        />

        <div
          style={{ perspective: 1200 }}
          className="grid grid-cols-1 gap-5 md:grid-cols-2"
        >
          {SITE_DATA.skills.map((group, idx) => (
            <motion.div
              key={group.label}
              initial={
                compact
                  ? {
                      opacity: 0.22,
                      y: 30,
                      rotateX: 15,
                      rotateY: idx % 2 === 0 ? 5 : -5,
                      scale: 0.95,
                    }
                  : {
                      opacity: 0,
                      y: 48,
                      rotateX: 22,
                      rotateY: idx % 2 === 0 ? 7 : -7,
                      scale: 0.93,
                    }
              }
              whileInView={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
              viewport={VIEWPORT_ONCE}
              transition={{
                duration: compact ? 0.68 : 1.04,
                delay: compact ? idx * 0.09 : idx * 0.18,
                ease: MOTION_EASE,
              }}
              style={{ transformOrigin: 'center bottom' }}
              className="h-full"
            >
              <TiltCard maxTilt={9.5} perspective={860} tone="light">
                <div className="group preserve-3d flex h-full flex-col rounded-2xl border border-line-strong/75 bg-surface p-6 shadow-[0_1px_0_rgba(15,31,61,0.08),0_18px_36px_-18px_rgba(15,31,61,0.16)] transition-colors duration-200 hover:border-cobalt/45 sm:p-7">
                  <TiltLayer depth={28} parallax={6}>
                    <div className="flex items-center justify-between border-b border-line pb-4">
                      <h3 className="font-serif text-xl font-medium text-navy transition-colors duration-200 group-hover:text-cobalt">
                        {group.label}
                      </h3>
                      <span className="rounded-full bg-coral-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-coral">
                        {group.index}
                      </span>
                    </div>
                  </TiltLayer>

                  <TiltLayer depth={18} parallax={4}>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {group.items.map((skill, skillIdx) => (
                        <motion.li
                          key={skill}
                          initial={
                            compact
                              ? { opacity: 0.3, y: 14, scale: 0.92 }
                              : { opacity: 0, y: 24, scale: 0.88 }
                          }
                          whileInView={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            transition: {
                              duration: compact ? 0.46 : 0.72,
                              delay: compact
                                ? 0.08 + Math.min(skillIdx * 0.05, 0.25)
                                : 0.24 + (idx % 2) * 0.16 + skillIdx * 0.13,
                              ease: MOTION_EASE,
                            },
                          }}
                          viewport={VIEWPORT_ONCE}
                          whileHover={{
                            y: -3,
                            scale: 1.06,
                            transition: {
                              type: 'spring',
                              stiffness: 420,
                              damping: 22,
                            },
                          }}
                          className="rounded-full border border-line bg-bg-alt/70 px-3 py-1 font-mono text-xs text-navy shadow-[0_2px_6px_-2px_rgba(15,31,61,0.08)] transition-colors duration-150 hover:border-cobalt/45 hover:bg-cobalt-soft hover:text-cobalt"
                        >
                          {skill}
                        </motion.li>
                      ))}
                    </ul>
                  </TiltLayer>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </SpatialSection>
    </section>
  );
}
