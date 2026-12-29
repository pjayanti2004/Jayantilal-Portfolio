import { motion } from 'framer-motion';
import {
  MOTION_DISTANCES,
  MOTION_DURATIONS,
  MOTION_EASE,
  VIEWPORT_ONCE,
} from './MotionPrimitives';
import { useIsCompactViewport } from './useMobileViewport';

interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
}: SectionHeaderProps) {
  const compact = useIsCompactViewport();

  return (
    <div className="mb-6 max-w-3xl sm:mb-8 lg:mb-9">
      <motion.div
        initial={
          compact
            ? { opacity: 0.25, y: 16 }
            : { opacity: 0, y: MOTION_DISTANCES.subtle }
        }
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{
          duration: compact ? 0.52 : MOTION_DURATIONS.fast,
          ease: MOTION_EASE,
        }}
        className="mb-2.5 flex items-center gap-3 font-mono text-xs tracking-[0.14em] text-ink-subtle uppercase sm:mb-3"
      >
        <span className="font-medium text-coral">{index}</span>
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={VIEWPORT_ONCE}
          transition={{
            duration: compact ? 0.58 : 0.85,
            delay: compact ? 0.08 : 0.14,
            ease: MOTION_EASE,
          }}
          className="h-px w-8 origin-left bg-line-strong"
          aria-hidden="true"
        />
        <span>{eyebrow}</span>
      </motion.div>
      <motion.h2
        initial={
          compact
            ? { opacity: 0.22, y: 26, rotateX: 15 }
            : { opacity: 0, y: 42, rotateX: 20 }
        }
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{
          duration: compact ? 0.66 : 1.04,
          delay: compact ? 0.08 : 0.16,
          ease: MOTION_EASE,
        }}
        style={{ transformOrigin: 'center bottom', perspective: 900 }}
        className="font-serif text-3xl font-medium tracking-[-0.02em] text-balance text-navy sm:text-[2.5rem] sm:leading-[1.12]"
      >
        {title}
      </motion.h2>
      {description && (
        <motion.p
          initial={compact ? { opacity: 0.24, y: 18 } : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{
            duration: compact ? 0.58 : 0.94,
            delay: compact ? 0.16 : 0.36,
            ease: MOTION_EASE,
          }}
          className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-ink-muted sm:mt-3 sm:text-base"
        >
          {description}
        </motion.p>
      )}
    </div>
  );
}
