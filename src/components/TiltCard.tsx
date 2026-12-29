import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;
export const FLIP_EASE = [0.16, 1, 0.3, 1] as const;
export const MODAL_OPEN_DURATION = 0.76;
export const MODAL_CLOSE_DURATION = 0.54;

export const TILT_SPRING = {
  stiffness: 260,
  damping: 22,
  mass: 0.52,
} as const;

const REST_SHADOW_LIGHT =
  '0 1px 2px rgba(15, 31, 61, 0.05), 0 12px 30px -14px rgba(15, 31, 61, 0.10)';
const REST_SHADOW_DARK =
  '0 2px 6px rgba(15, 31, 61, 0.14), 0 18px 40px -16px rgba(15, 31, 61, 0.32)';

interface TiltContextValue {
  isInteractive: boolean;
  smoothX: MotionValue<number> | null;
  smoothY: MotionValue<number> | null;
  smoothActive: MotionValue<number> | null;
}

const TiltInteractiveContext = createContext<TiltContextValue>({
  isInteractive: false,
  smoothX: null,
  smoothY: null,
  smoothActive: null,
});

export function useFinePointerHover(): boolean {
  const [canHover, setCanHover] = useState<boolean>(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return false;
    }
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }

    const query = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(query.matches);
    update();

    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return canHover;
}

export interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Maximum rotation angle in degrees along each axis (default: 8). */
  maxTilt?: number;
  /** CSS perspective distance in pixels (default: 900). */
  perspective?: number;
  /** Peak opacity for the directional sheen overlay. */
  sheenOpacity?: number;
  /** Shift layered shadow opposite the tilt direction (default: true). */
  shadowElevation?: boolean;
  /** Tune specular sheen and ground shadow for light paper vs. dark navy cards. */
  tone?: 'light' | 'dark';
  /** Enable subtle spring press compression on click/tap. */
  pressable?: boolean;
  /** Explicitly disable tilt interactions. */
  disabled?: boolean;
  /** CSS touch-action applied to the tilt surface (default: 'pan-y'). Use 'pan-x pan-y' inside horizontal carousels. */
  touchAction?: 'pan-y' | 'pan-x pan-y' | 'auto';
}

/**
 * Tactile layered CSS 3D tilt engine built with Framer Motion.
 * - Uses preserve-3d so child <TiltLayer depth={...}> elements float in real Z-space
 *   on BOTH desktop fine-pointer devices AND mobile touch screens.
 * - Responds to mouse hover on desktop and touch/drag/press on mobile (with pan-y
 *   so natural vertical scrolling is never blocked).
 * - Exposes spring-smoothed coordinates for independent inner media parallax.
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 8,
  perspective = 900,
  sheenOpacity,
  shadowElevation = true,
  tone = 'light',
  pressable = false,
  disabled = false,
  touchAction = 'pan-y',
}: TiltCardProps) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const canHover = useFinePointerHover();
  const isInteractive = !disabled;
  // Slightly calmer peak tilt angle on touch screens for ergonomic readability.
  const effectiveMaxTilt = canHover ? maxTilt : Math.min(maxTilt, 8.5);
  const effectivePerspective = canHover ? perspective : Math.max(perspective, 820);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const activeState = useMotionValue(0);
  const pressState = useMotionValue(0);

  const springCfg = canHover
    ? TILT_SPRING
    : { stiffness: 210, damping: 24, mass: 0.6 };
  const smoothX = useSpring(pointerX, springCfg);
  const smoothY = useSpring(pointerY, springCfg);
  const smoothActive = useSpring(activeState, {
    stiffness: canHover ? 240 : 210,
    damping: canHover ? 26 : 24,
  });
  const smoothPress = useSpring(pressState, {
    stiffness: 380,
    damping: 26,
  });

  // Full 3D tilt, lift, and unified scale response (prevents whileTap vs liftScale fighting)
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-effectiveMaxTilt, effectiveMaxTilt]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [effectiveMaxTilt, -effectiveMaxTilt]);
  const liftY = useTransform(smoothActive, [0, 1], [0, canHover ? -6 : -4]);
  const liftScale = useTransform(
    [smoothActive, smoothPress],
    ([a, p]) => 1 + (a as number) * (canHover ? 0.015 : 0.012) - (p as number) * (pressable ? 0.02 : 0),
  );

  // Offset layered ground shadow opposing tilt angle
  const shadowOffsetX = useTransform(smoothX, [-0.5, 0.5], [16, -16]);
  const shadowOffsetY = useTransform(smoothY, [-0.5, 0.5], [22, 6]);
  const shadowBlur = useTransform(smoothActive, [0, 1], [30, 50]);
  const shadowAlpha = useTransform(
    smoothActive,
    [0, 1],
    tone === 'dark' ? [0.28, 0.44] : [0.1, 0.2],
  );
  const rimAlpha = useTransform(smoothActive, [0, 1], [0, 0.32]);

  const lightDynamicShadow = useMotionTemplate`0 2px 6px rgba(15, 31, 61, 0.05), ${shadowOffsetX}px ${shadowOffsetY}px ${shadowBlur}px -14px rgba(15, 31, 61, ${shadowAlpha}), 0 0 0 1px rgba(30, 78, 216, ${rimAlpha})`;
  const darkDynamicShadow = useMotionTemplate`0 4px 12px rgba(15, 31, 61, 0.18), ${shadowOffsetX}px ${shadowOffsetY}px ${shadowBlur}px -12px rgba(15, 31, 61, ${shadowAlpha})`;
  const dynamicShadow =
    tone === 'dark' ? darkDynamicShadow : lightDynamicShadow;

  // Visible directional specular lighting tuned per surface tone
  const lightX = useTransform(smoothX, [-0.5, 0.5], [10, 90]);
  const lightY = useTransform(smoothY, [-0.5, 0.5], [10, 90]);
  const peak = sheenOpacity ?? (tone === 'dark' ? 0.22 : 0.11);

  const sheenBackground = useMotionTemplate`radial-gradient(420px circle at ${lightX}% ${lightY}%, ${
    tone === 'dark'
      ? `rgba(255, 252, 245, ${peak})`
      : `rgba(30, 78, 216, ${peak})`
  } 0%, ${
    tone === 'dark'
      ? `rgba(96, 165, 250, ${peak * 0.45})`
      : `rgba(224, 90, 71, ${peak * 0.38})`
  } 38%, rgba(255, 255, 255, 0) 72%)`;

  useEffect(() => {
    if (!isInteractive) {
      pointerX.set(0);
      pointerY.set(0);
      activeState.set(0);
      pressState.set(0);
    }
  }, [isInteractive, pointerX, pointerY, activeState, pressState]);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchScrollingRef = useRef(false);

  const updateFromClientPoint = (clientX: number, clientY: number) => {
    const node = surfaceRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const relX = (clientX - rect.left) / rect.width - 0.5;
    const relY = (clientY - rect.top) / rect.height - 0.5;
    pointerX.set(Math.max(-0.5, Math.min(0.5, relX)));
    pointerY.set(Math.max(-0.5, Math.min(0.5, relY)));
    activeState.set(1);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!isInteractive || event.pointerType === 'mouse') return;
    touchStartRef.current = { x: event.clientX, y: event.clientY };
    touchScrollingRef.current = false;
    pressState.set(1);
    updateFromClientPoint(event.clientX, event.clientY);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isInteractive) return;
    if (event.pointerType === 'mouse') {
      if (!canHover) return;
      updateFromClientPoint(event.clientX, event.clientY);
      return;
    }
    // Release tilt smoothly whenever touch movement becomes a scroll/swipe gesture
    // (vertical always; horizontal too when the card sits inside a pan-x carousel).
    const start = touchStartRef.current;
    if (!start || touchScrollingRef.current) return;
    const dx = Math.abs(event.clientX - start.x);
    const dy = Math.abs(event.clientY - start.y);
    const allowHorizontalScroll = touchAction !== 'pan-y';
    if (
      (dy > 10 && dy > dx * 1.15) ||
      (allowHorizontalScroll && dx > 10 && dx > dy * 1.15)
    ) {
      touchScrollingRef.current = true;
      resetTilt();
      return;
    }
    updateFromClientPoint(event.clientX, event.clientY);
  };

  const resetTilt = () => {
    touchStartRef.current = null;
    pointerX.set(0);
    pointerY.set(0);
    activeState.set(0);
    pressState.set(0);
  };

  return (
    <TiltInteractiveContext.Provider
      value={{ isInteractive, smoothX, smoothY, smoothActive }}
    >
      <div style={{ perspective: effectivePerspective }} className="h-full">
        <motion.div
          ref={surfaceRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={canHover ? undefined : resetTilt}
          onPointerLeave={resetTilt}
          onPointerCancel={resetTilt}
          style={
            isInteractive
              ? {
                  rotateX,
                  rotateY,
                  y: liftY,
                  scale: liftScale,
                  boxShadow: shadowElevation ? dynamicShadow : undefined,
                  transformStyle: 'preserve-3d',
                  touchAction,
                }
              : {
                  boxShadow: shadowElevation
                    ? tone === 'dark'
                      ? REST_SHADOW_DARK
                      : REST_SHADOW_LIGHT
                    : undefined,
                }
          }
          className={`relative h-full rounded-2xl ${className}`}
        >
          {children}

          {isInteractive && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
              style={{
                backgroundImage: sheenBackground,
                opacity: smoothActive,
              }}
            />
          )}
        </motion.div>
      </div>
    </TiltInteractiveContext.Provider>
  );
}

interface TiltLayerProps {
  children: ReactNode;
  /** Z-axis elevation in pixels inside a preserve-3d TiltCard. */
  depth?: number;
  /** Independent X/Y pointer parallax drift in pixels (e.g., 6–14). */
  parallax?: number;
  /** Extra rotational tilt amplitude in degrees for floating screen planes. */
  extraTilt?: number;
  /** Push layer further out/in only while card is hovered (0 → 1). */
  hoverLiftZ?: number;
  className?: string;
}

/**
 * Elevates child elements along the Z-axis inside a TiltCard so inner UI
 * visibly shifts with real perspective separation relative to the card surface.
 */
export function TiltLayer({
  children,
  depth = 20,
  parallax = 0,
  extraTilt = 0,
  hoverLiftZ = 0,
  className = '',
}: TiltLayerProps) {
  const { isInteractive, smoothX, smoothY, smoothActive } = useContext(
    TiltInteractiveContext,
  );
  const fallback = useMotionValue(0);
  const driftX = useTransform(
    smoothX ?? fallback,
    [-0.5, 0.5],
    parallax ? [-parallax, parallax] : [0, 0],
  );
  const driftY = useTransform(
    smoothY ?? fallback,
    [-0.5, 0.5],
    parallax ? [-parallax * 0.72, parallax * 0.72] : [0, 0],
  );
  const subRotateY = useTransform(
    smoothX ?? fallback,
    [-0.5, 0.5],
    extraTilt ? [-extraTilt, extraTilt] : [0, 0],
  );
  const subRotateX = useTransform(
    smoothY ?? fallback,
    [-0.5, 0.5],
    extraTilt ? [extraTilt, -extraTilt] : [0, 0],
  );
  const dynamicZ = useTransform(
    smoothActive ?? fallback,
    [0, 1],
    [depth, depth + hoverLiftZ],
  );

  if (!isInteractive) {
    // Negative-depth backplates only belong behind a live preserve-3d card;
    // omitting them on non-3D touch layouts prevents painting over the card face.
    if (depth < 0) return null;
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      style={{
        x: parallax ? driftX : 0,
        y: parallax ? driftY : 0,
        z: hoverLiftZ ? dynamicZ : depth,
        rotateX: extraTilt ? subRotateX : 0,
        rotateY: extraTilt ? subRotateY : 0,
        transformStyle: 'preserve-3d',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
