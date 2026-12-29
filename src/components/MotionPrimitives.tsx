import { useRef, type ReactNode } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
  type Variants,
} from 'framer-motion';
import { useIsCompactViewport } from './useMobileViewport';

/**
 * Shared editorial motion language across initial page load and scroll reveals.
 * Graceful S-deceleration curve so motion stays clearly perceptible through
 * the middle of every transition instead of settling in the first 200ms.
 */
export const MOTION_EASE = [0.32, 0.02, 0.18, 1] as const;

/**
 * Trigger once as elements enter the viewport without a negative bottom margin
 * so elements near viewport edges or fast scroll stops never remain hidden.
 */
export const VIEWPORT_ONCE = {
  once: true,
  amount: 'some',
} as const;

/** Safe viewport trigger for elements pinned near the document bottom (e.g. Footer). */
export const VIEWPORT_BOTTOM = {
  once: true,
  amount: 'some',
} as const;

export const MOTION_DISTANCES = {
  subtle: 22,
  base: 30,
  heading: 42,
  card: 44,
} as const;

export const MOTION_DURATIONS = {
  fast: 0.82,
  base: 0.96,
  slow: 1.08,
} as const;

interface RevealVariantOptions {
  y?: number;
  scale?: number;
  duration?: number;
  delay?: number;
}

export function createRevealVariants({
  y = MOTION_DISTANCES.base,
  scale = 1,
  duration = MOTION_DURATIONS.base,
  delay = 0,
  compact = false,
}: RevealVariantOptions & { compact?: boolean } = {}): Variants {
  if (compact) {
    return {
      hidden: {
        opacity: 0.18,
        y: Math.min(y, 26),
        ...(scale !== 1 ? { scale: Math.max(scale, 0.95) } : {}),
      },
      visible: {
        opacity: 1,
        y: 0,
        ...(scale !== 1 ? { scale: 1 } : {}),
        transition: {
          duration: 0.62,
          delay: Math.min(delay * 0.45, 0.16),
          ease: MOTION_EASE,
        },
      },
    };
  }

  return {
    hidden: {
      opacity: 0,
      y,
      ...(scale !== 1 ? { scale } : {}),
    },
    visible: {
      opacity: 1,
      y: 0,
      ...(scale !== 1 ? { scale: 1 } : {}),
      transition: {
        duration,
        delay,
        ease: MOTION_EASE,
      },
    },
  };
}

export function createStaggerContainerVariants(
  stagger = 0.06,
  delayChildren = 0.04,
  compact = false,
): Variants {
  return {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: compact ? Math.min(stagger * 0.55, 0.09) : stagger,
        delayChildren: compact ? Math.min(delayChildren * 0.5, 0.06) : delayChildren,
      },
    },
  };
}

interface RevealProps extends Omit<HTMLMotionProps<'div'>, 'initial' | 'whileInView' | 'viewport' | 'variants'> {
  children: ReactNode;
  delay?: number;
  y?: number;
  scale?: number;
  duration?: number;
  bottom?: boolean;
  /** Use 'mount' for above-the-fold Hero/Navbar entrances independent of scrolling. */
  trigger?: 'view' | 'mount';
  className?: string;
}

/**
 * Reusable compositor-friendly entrance wrapper (opacity + translateY + optional subtle scale).
 * Never touches TiltCard or modal transforms; wrap interactive 3D cards with this component.
 */
export function Reveal({
  children,
  delay = 0,
  y = MOTION_DISTANCES.base,
  scale = 1,
  duration = MOTION_DURATIONS.base,
  bottom = false,
  trigger = 'view',
  className = '',
  ...rest
}: RevealProps) {
  const compact = useIsCompactViewport();
  const variants = createRevealVariants({
    y,
    scale,
    duration,
    delay,
    compact,
  });

  if (trigger === 'mount') {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={variants}
        className={className}
        {...rest}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={bottom ? VIEWPORT_BOTTOM : VIEWPORT_ONCE}
      variants={variants}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface RevealGroupProps extends Omit<HTMLMotionProps<'div'>, 'initial' | 'whileInView' | 'viewport' | 'variants'> {
  children: ReactNode;
  stagger?: number;
  delayChildren?: number;
  bottom?: boolean;
  trigger?: 'view' | 'mount';
  className?: string;
}

/** Coordinated parent stagger container for lists, cards, skill chips, and metadata rows. */
export function RevealGroup({
  children,
  stagger = 0.06,
  delayChildren = 0.04,
  bottom = false,
  trigger = 'view',
  className = '',
  ...rest
}: RevealGroupProps) {
  const compact = useIsCompactViewport();
  const variants = createStaggerContainerVariants(
    stagger,
    delayChildren,
    compact,
  );

  if (trigger === 'mount') {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={variants}
        className={className}
        {...rest}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={bottom ? VIEWPORT_BOTTOM : VIEWPORT_ONCE}
      variants={variants}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface RevealItemProps extends Omit<HTMLMotionProps<'div'>, 'variants'> {
  children: ReactNode;
  y?: number;
  scale?: number;
  duration?: number;
  className?: string;
}

/** Child item synchronized automatically to its enclosing <RevealGroup /> stagger cadence. */
export function RevealItem({
  children,
  y = MOTION_DISTANCES.subtle,
  scale = 1,
  duration = MOTION_DURATIONS.base,
  className = '',
  ...rest
}: RevealItemProps) {
  const compact = useIsCompactViewport();
  const variants = createRevealVariants({
    y,
    scale,
    duration,
    compact,
  });

  return (
    <motion.div variants={variants} className={className} {...rest}>
      {children}
    </motion.div>
  );
}

interface SpatialSectionProps {
  children: ReactNode;
  className?: string;
  /** Subtle maximum 3D pitch angle as section enters/exits viewport. */
  tiltRange?: number;
}

/**
 * Continuous scroll-linked 3D perspective stage for section interiors across
 * both desktop and mobile. On mobile, uses a smooth S-curve with zero flat
 * deadzone so every scroll tick produces uninterrupted spatial movement.
 */
export function SpatialSection({
  children,
  className = '',
  tiltRange = 6.5,
}: SpatialSectionProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const compact = useIsCompactViewport();
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: compact ? 200 : 120,
    damping: compact ? 30 : 26,
    restDelta: 0.001,
  });

  const effectiveTilt = compact ? tiltRange * 0.72 : tiltRange;
  const rotateX = useTransform(
    smooth,
    compact ? [0, 0.42, 0.58, 1] : [0, 0.3, 0.72, 1],
    compact
      ? [effectiveTilt, 0, 0, -effectiveTilt * 0.7]
      : [effectiveTilt, 0, 0, -effectiveTilt * 0.65],
  );
  const y = useTransform(
    smooth,
    compact ? [0, 0.42, 0.58, 1] : [0, 0.32, 0.72, 1],
    compact ? [28, 0, 0, -24] : [36, 0, 0, -28],
  );
  const scale = useTransform(
    smooth,
    compact ? [0, 0.42, 0.58, 1] : [0, 0.3, 0.72, 1],
    compact ? [0.96, 1, 1, 0.975] : [0.96, 1, 1, 0.975],
  );

  return (
    <div
      ref={wrapperRef}
      style={{ perspective: compact ? 1100 : 1450 }}
      className={className}
    >
      <motion.div
        style={{
          rotateX,
          y,
          scale,
          transformOrigin: 'center center',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
