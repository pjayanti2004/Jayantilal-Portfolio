import { memo } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import {
  MOTION_EASE,
  VIEWPORT_ONCE,
} from './MotionPrimitives';
import { FLIP_EASE, TiltCard, TiltLayer } from './TiltCard';
import { useIsCompactViewport } from './useMobileViewport';

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  isSelected?: boolean;
  isSiblingDimmed?: boolean;
  onPrefetch?: () => void;
  onSelect: (project: ProjectItem, slotElement: HTMLElement) => void;
}

export const ProjectCard = memo(function ProjectCard({
  project,
  index,
  isSelected = false,
  isSiblingDimmed = false,
  onPrefetch,
  onSelect,
}: ProjectCardProps) {
  const compact = useIsCompactViewport();

  return (
    <motion.article
      data-card-slot={project.id}
      initial={
        compact
          ? {
              opacity: 0.2,
              y: 34,
              rotateX: 14,
              rotateY: index % 2 === 0 ? 7 : -7,
              scale: 0.94,
            }
          : {
              opacity: 0,
              y: 52,
              rotateX: 18,
              rotateY: index % 3 === 0 ? 10 : index % 3 === 2 ? -10 : 0,
              scale: 0.93,
            }
      }
      whileInView={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
      viewport={VIEWPORT_ONCE}
      exit={{ opacity: 0, y: -12 }}
      transition={{
        duration: compact ? 0.68 : 1.02,
        delay: compact ? (index % 2) * 0.09 : (index % 3) * 0.2,
        ease: MOTION_EASE,
      }}
      style={{ transformOrigin: 'center bottom' }}
      className="perspective-stage relative h-full"
    >
      {/* Decoupled inner wrapper for sibling recession so scroll-reveal and 180° flip never conflict */}
      <motion.div
        animate={{
          opacity: isSiblingDimmed ? 0.55 : 1,
          scale: isSiblingDimmed ? 0.98 : 1,
        }}
        transition={{ duration: 0.45, ease: FLIP_EASE }}
        className="relative h-full"
      >
      {/* Recessed empty socket shown while this exact card is lifted out into the modal */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-2xl border-2 border-dashed border-cobalt/30 bg-bg-alt/70 shadow-[inset_0_4px_18px_rgba(15,31,61,0.08)] ${
          isSelected ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Real card surface hides instantaneously when lifted out to its fixed morph clone (zero double-vision) */}
      <div
        className={`h-full ${isSelected ? 'pointer-events-none invisible' : ''}`}
      >
        <TiltCard
          maxTilt={13}
          perspective={760}
          tone="light"
          pressable
          disabled={isSelected || isSiblingDimmed}
        >
          <button
            type="button"
            data-project-card={project.id}
            onPointerEnter={onPrefetch}
            onFocus={onPrefetch}
            onClick={(e) => {
              const slot =
                e.currentTarget.closest<HTMLElement>('[data-card-slot]') ??
                e.currentTarget;
              onSelect(project, slot);
            }}
            className="group preserve-3d relative flex h-full w-full cursor-pointer flex-col rounded-2xl border border-line-strong/95 bg-surface text-left shadow-[0_2px_0_#d8cfbe,0_5px_0_#cbc0aa,0_20px_38px_-14px_rgba(15,31,61,0.24)] transition-colors duration-200 hover:border-cobalt/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
            aria-label={`Open case study details for ${project.title}`}
          >
            {/* Layer 0: Machined architectural chassis backplate providing unmistakable physical thickness */}
            <TiltLayer
              depth={-32}
              parallax={-12}
              className="pointer-events-none absolute inset-0 -z-10 rounded-2xl border border-navy/20 bg-[linear-gradient(145deg,#dce6fa_0%,#ede5d5_55%,#d9d0be_100%)] opacity-85 shadow-[0_26px_46px_-18px_rgba(15,31,61,0.42)] transition-opacity duration-300 group-hover:opacity-100"
            >
              <span className="sr-only" />
            </TiltLayer>

            {/* Editorial foreground metadata planes — clean typographic hierarchy without schematic preview */}
            <div className="preserve-3d flex flex-1 flex-col p-2.5 pb-2 sm:px-5.5 sm:pt-5.5 sm:pb-4">
              <TiltLayer depth={30} hoverLiftZ={24} parallax={11}>
                <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                  <span className="inline-flex min-w-0 items-center gap-1 font-mono text-[8.5px] tracking-[0.04em] uppercase sm:gap-1.5 sm:text-[10px] sm:tracking-[0.06em]">
                    <span className="shrink-0 rounded bg-coral-soft px-1 py-0.5 font-semibold text-coral shadow-xs sm:px-1.5">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="shrink-0 text-line-strong" aria-hidden="true">
                      /
                    </span>
                    <span className="truncate text-ink-subtle">
                      {project.domain}
                    </span>
                  </span>
                </div>
              </TiltLayer>

              <TiltLayer depth={24} hoverLiftZ={20} parallax={9}>
                <h3
                  data-card-title
                  className="mt-1.5 font-serif text-[0.96rem] leading-[1.2] font-medium tracking-tight text-navy transition-colors duration-200 group-hover:text-cobalt sm:mt-3 sm:text-[1.28rem] sm:leading-[1.24]"
                >
                  {project.title}
                </h3>
              </TiltLayer>

              {project.origin && (
                <TiltLayer
                  depth={12}
                  hoverLiftZ={12}
                  parallax={4.5}
                  className="mt-1 max-w-full sm:mt-2"
                >
                  <span className="inline-flex max-w-full truncate rounded-full border border-cobalt/20 bg-cobalt-soft px-1.5 py-0.5 font-mono text-[8px] font-medium text-cobalt sm:px-2 sm:text-[9.5px]">
                    {project.origin}
                  </span>
                </TiltLayer>
              )}

              <TiltLayer depth={6} parallax={2}>
                <p className="mt-1 line-clamp-2 text-[11px] leading-[1.42] text-ink-muted sm:mt-2.5 sm:line-clamp-3 sm:text-[13px] sm:leading-[1.58]">
                  {project.summary}
                </p>
              </TiltLayer>

              <div className="preserve-3d mt-auto pt-2 sm:pt-4">
                <TiltLayer depth={10} hoverLiftZ={10} parallax={3.5}>
                  {(() => {
                    const showThreeOnMobile = project.id === 'inspect-ai';
                    return (
                      <ul
                        className={`mb-1.5 flex items-center gap-1 sm:mb-3 sm:flex-wrap ${
                          showThreeOnMobile
                            ? 'flex-wrap'
                            : 'flex-nowrap overflow-hidden'
                        }`}
                      >
                        {project.tags.slice(0, 3).map((tag, tagIdx) => (
                          <li
                            key={tag}
                            className={`min-w-0 truncate rounded border border-line bg-bg-alt/80 px-1.5 py-0.5 font-mono text-[8.5px] text-ink-muted transition-colors duration-200 group-hover:border-cobalt/30 group-hover:bg-cobalt-soft/60 sm:max-w-full sm:text-[9.5px] ${
                              !showThreeOnMobile && tagIdx >= 1
                                ? 'hidden sm:inline-block'
                                : ''
                            }`}
                          >
                            {tag}
                          </li>
                        ))}
                        {!showThreeOnMobile && project.tags.length > 1 && (
                          <li className="shrink-0 rounded border border-line bg-bg-alt/80 px-1.5 py-0.5 font-mono text-[8.5px] text-ink-subtle sm:hidden">
                            +{project.tags.length - 1}
                          </li>
                        )}
                        {project.tags.length > 3 && (
                          <li
                            className={`${
                              showThreeOnMobile ? '' : 'hidden sm:inline-block'
                            } shrink-0 rounded border border-line bg-bg-alt/80 px-1.5 py-0.5 font-mono text-[8.5px] text-ink-subtle sm:text-[9.5px]`}
                          >
                            +{project.tags.length - 3}
                          </li>
                        )}
                      </ul>
                    );
                  })()}
                </TiltLayer>

                <TiltLayer depth={16} hoverLiftZ={14} parallax={6}>
                  <div className="flex items-center justify-between gap-1.5 border-t border-line pt-1.5 sm:pt-3">
                    <span className="truncate text-[10px] font-semibold text-navy transition-colors duration-200 group-hover:text-cobalt sm:text-[11.5px]">
                      Open Case Study
                    </span>
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy text-white shadow-[0_8px_16px_-6px_rgba(15,31,61,0.5)] transition-colors duration-200 group-hover:bg-cobalt sm:h-6 sm:w-6">
                      <ArrowUpRight className="h-2.5 w-2.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-3 sm:w-3" />
                    </span>
                  </div>
                </TiltLayer>
              </div>
            </div>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 bottom-0 h-[2.5px] origin-left scale-x-0 rounded-full bg-gradient-to-r from-cobalt to-coral transition-transform duration-300 group-hover:scale-x-100"
            />
          </button>
        </TiltCard>
      </div>
      </motion.div>
    </motion.article>
  );
});
