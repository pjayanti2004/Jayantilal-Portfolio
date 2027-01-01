import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FolderGit2,
  Globe,
  Image as ImageIcon,
  Layers,
  Maximize2,
  Play,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { ProjectPreview } from './ProjectPreview';
import {
  EDITORIAL_EASE,
  FLIP_EASE,
  TiltCard,
  TiltLayer,
} from './TiltCard';
import { isWebGLAvailable, WebGLErrorBoundary } from './WebGLBoundary';

const CaseStudyStage3D = lazy(() => import('./CaseStudyStage3D'));

export interface CardOrigin {
  left: number;
  top: number;
  width: number;
  height: number;
  previewHeight: number;
}

interface ModalRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface ProjectModalProps {
  project: ProjectItem | null;
  projectIndex?: number;
  isOpen: boolean;
  origin: CardOrigin | null;
  onRequestClose: () => void;
  onCloseComplete: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  canNavigate: boolean;
  prevProjectTitle?: string;
  nextProjectTitle?: string;
}

type StageMode = 'schematic' | 'gallery' | 'video';
const STAGE_ORDER: StageMode[] = ['schematic', 'gallery', 'video'];

interface SafeAreaInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

const ZERO_INSETS: SafeAreaInsets = { top: 0, right: 0, bottom: 0, left: 0 };

function readSafeAreaInsets(): SafeAreaInsets {
  if (typeof document === 'undefined' || !document.body) return ZERO_INSETS;
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;inset:0;visibility:hidden;pointer-events:none;' +
    'padding-top:env(safe-area-inset-top,0px);' +
    'padding-right:env(safe-area-inset-right,0px);' +
    'padding-bottom:env(safe-area-inset-bottom,0px);' +
    'padding-left:env(safe-area-inset-left,0px);';
  document.body.appendChild(probe);
  const cs = window.getComputedStyle(probe);
  const insets: SafeAreaInsets = {
    top: parseFloat(cs.paddingTop) || 0,
    right: parseFloat(cs.paddingRight) || 0,
    bottom: parseFloat(cs.paddingBottom) || 0,
    left: parseFloat(cs.paddingLeft) || 0,
  };
  document.body.removeChild(probe);
  return insets;
}

function getViewportSize() {
  if (typeof window === 'undefined') return { vw: 1280, vh: 800 };
  const vv = window.visualViewport;
  return {
    vw: Math.round(vv?.width ?? window.innerWidth),
    vh: Math.round(vv?.height ?? window.innerHeight),
  };
}

function computeTargetModalRect(
  vw: number,
  vh: number,
  insets: SafeAreaInsets = ZERO_INSETS,
): ModalRect {
  if (vw < 640) {
    const sidePad = 14;
    const vertPad = 24;
    const availW = Math.max(260, vw - insets.left - insets.right - sidePad * 2);
    const availH = Math.max(360, vh - insets.top - insets.bottom - vertPad * 2);
    const width = Math.min(availW, 480);
    const height = Math.min(availH, Math.round(vh * 0.85));
    return {
      left: Math.round(insets.left + (vw - insets.left - insets.right - width) / 2),
      top: Math.round(insets.top + (vh - insets.top - insets.bottom - height) / 2),
      width,
      height,
    };
  }
  const width = Math.min(vw - 48, 1024);
  const height = Math.min(Math.round(vh * 0.92), 820);
  return {
    left: Math.round((vw - width) / 2),
    top: Math.round((vh - height) / 2),
    width,
    height,
  };
}

export function ProjectModal({
  project,
  projectIndex = 0,
  isOpen,
  origin,
  onRequestClose,
  onCloseComplete,
  onNavigate,
  canNavigate,
  prevProjectTitle,
  nextProjectTitle,
}: ProjectModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement>(null);
  const videoCloseRef = useRef<HTMLButtonElement>(null);
  const lastGalleryTriggerRef = useRef<HTMLButtonElement | null>(null);
  const videoTriggerRef = useRef<HTMLButtonElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [stageMode, setStageMode] = useState<StageMode>('schematic');
  const [stageDir, setStageDir] = useState<1 | -1>(1);
  const [stageSlide, setStageSlide] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [videoOpen, setVideoOpen] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [stageReady, setStageReady] = useState(false);
  const [sceneRendered, setSceneRendered] = useState(false);
  const [viewport, setViewport] = useState(getViewportSize);
  const [safeInsets, setSafeInsets] = useState<SafeAreaInsets>(ZERO_INSETS);

  useEffect(() => {
    setWebglReady(isWebGLAvailable());
  }, []);

  useEffect(() => {
    const update = () => {
      setViewport(getViewportSize());
      setSafeInsets(readSafeAreaInsets());
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    window.visualViewport?.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  const isMobileViewport = viewport.vw < 640;

  // Keep WebGL mount deferred until right after the 180° flip finishes landing,
  // and keep it alive (paused + hidden) throughout closing to avoid GPU teardown stalls.
  useEffect(() => {
    if (!project) {
      setStageReady(false);
      setSceneRendered(false);
      return;
    }
    if (!isOpen) return;
    // Extra settle margin on mobile so WebGL init never overlaps the last flip frames.
    const ms = isMobileViewport ? 720 : 800;
    const timer = window.setTimeout(() => {
      setStageReady(true);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [project !== null, isOpen, isMobileViewport]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleStageSceneReady = useCallback(() => {
    setSceneRendered(true);
  }, []);

  // Keep <Canvas> alive (paused + visibility:hidden) during the closing flip so closing
  // NEVER triggers a synchronous WebGL context teardown stall on the GPU thread!
  const showWebGL = stageReady;
  const stageCrossfadeIn = showWebGL && sceneRendered && isOpen;

  // Keep reference to onCloseComplete fresh + guard against stale completion callbacks
  const closeCompleteRef = useRef(onCloseComplete);
  closeCompleteRef.current = onCloseComplete;
  const closeCompletedForOpenRef = useRef(true);

  const openDuration = isMobileViewport ? 0.62 : 0.78;
  const closeDuration = isMobileViewport ? 0.52 : 0.64;

  const finishCloseOnce = useCallback(() => {
    if (closeCompletedForOpenRef.current) return;
    closeCompletedForOpenRef.current = true;
    // Yield one paint frame so the landed closing card renders cleanly BEFORE
    // React unmounts CaseStudyStage3D and tears down its WebGL context.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        closeCompleteRef.current();
      });
    });
  }, []);

  useEffect(() => {
    if (isOpen) {
      closeCompletedForOpenRef.current = false;
      return;
    }
    if (!project) return;
    // Generous safety net ONLY if an interrupted animation never fires onAnimationComplete
    const ms = Math.round(closeDuration * 1000 + 320);
    const timer = window.setTimeout(finishCloseOnce, ms);
    return () => window.clearTimeout(timer);
  }, [isOpen, project, closeDuration, finishCloseOnce]);

  // Enable the WebGL 3D exhibition room on every WebGL-capable device including mobile;
  // it mounts lazily right after the 180° flip finishes so flip pacing stays instant.
  const use3DStage = webglReady;

  const { scrollYProgress: modalScroll } = useScroll({
    container: scrollContainerRef,
  });
  const stageParallaxY = useTransform(modalScroll, [0, 0.45], [0, 52]);
  const stageParallaxScale = useTransform(modalScroll, [0, 0.45], [1, 0.96]);
  const heroBgY = useTransform(modalScroll, [0, 0.45], [0, 28]);

  const targetRect = useMemo(
    () => computeTargetModalRect(viewport.vw, viewport.vh, safeInsets),
    [viewport.vw, viewport.vh, safeInsets],
  );

  const startRect: ModalRect = origin
    ? {
        left: origin.left,
        top: origin.top,
        width: origin.width,
        height: origin.height,
      }
    : {
        left: targetRect.left + targetRect.width * 0.15,
        top: targetRect.top + targetRect.height * 0.25,
        width: targetRect.width * 0.7,
        height: targetRect.height * 0.5,
      };

  // Center-to-center GPU transform delta + unmistakable 180° Y-axis flip direction
  const flipDelta = useMemo(() => {
    const startCx = startRect.left + startRect.width / 2;
    const startCy = startRect.top + startRect.height / 2;
    const targetCx = targetRect.left + targetRect.width / 2;
    const targetCy = targetRect.top + targetRect.height / 2;
    const isRightCard = startCx > targetCx + 80;
    return {
      x: startCx - targetCx,
      y: startCy - targetCy,
      scaleX: startRect.width / Math.max(targetRect.width, 1),
      scaleY: startRect.height / Math.max(targetRect.height, 1),
      // Left & middle cards flip +180°, right card flips -180° toward center
      targetRotateY: isRightCard ? -180 : 180,
      tiltX: isMobileViewport ? 7 : 9,
      liftZ: isMobileViewport ? 92 : 115,
    };
  }, [
    startRect.left,
    startRect.top,
    startRect.width,
    startRect.height,
    targetRect.left,
    targetRect.top,
    targetRect.width,
    targetRect.height,
    isMobileViewport,
  ]);

  const HALF_THICKNESS = isMobileViewport ? 9 : 13; // 18px mobile / 26px desktop extruded edge
  // Match the card's 16px rounded corners at scale-down so bevel ends never peek behind corners
  const bevelInsetX = Math.ceil(16 * (targetRect.width / Math.max(startRect.width, 1)));
  const bevelInsetY = Math.ceil(16 * (targetRect.height / Math.max(startRect.height, 1)));

  // Alias kept so lower modal escape handlers stay clean
  const onClose = onRequestClose;

  const screenshots = project?.screenshots ?? [];
  const hasScreenshots = screenshots.length > 0;
  const hasVideo = Boolean(project?.demoVideo);
  const showScreenshotsSection = hasScreenshots || !project?.hideEmptyMedia;
  const showVideoSection = hasVideo || !project?.hideEmptyMedia;
  const showMediaJump = showScreenshotsSection || showVideoSection;
  const isCompactRowGallery = project?.id === 'raiyamail';
  const isAutomationRowGallery = project?.id === 'social-media-automation';
  const isHorizontalRowGallery = isCompactRowGallery || isAutomationRowGallery;
  const hasGroupedGallery = screenshots.some((s) => Boolean(s.group));
  const groupedScreenshots = useMemo(() => {
    if (!hasGroupedGallery) return [];
    const groups: Array<{
      name: string;
      items: Array<{ shot: ProjectItem['screenshots'][number]; index: number }>;
    }> = [];
    screenshots.forEach((shot, index) => {
      const name = shot.group ?? 'Screens';
      let bucket = groups.find((g) => g.name === name);
      if (!bucket) {
        bucket = { name, items: [] };
        groups.push(bucket);
      }
      bucket.items.push({ shot, index });
    });
    return groups;
  }, [hasGroupedGallery, screenshots]);
  const activeLightboxShot =
    lightboxIndex !== null && screenshots[lightboxIndex]
      ? screenshots[lightboxIndex]
      : null;

  const handleStageSwitch = (nextMode: StageMode) => {
    if (nextMode === stageMode) return;
    setStageDir(
      STAGE_ORDER.indexOf(nextMode) > STAGE_ORDER.indexOf(stageMode) ? 1 : -1,
    );
    setStageMode(nextMode);
  };

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    window.setTimeout(() => {
      lastGalleryTriggerRef.current?.focus({ preventScroll: true });
    }, 20);
  }, []);

  const closeVideoModal = useCallback(() => {
    setVideoOpen(false);
    window.setTimeout(() => {
      videoTriggerRef.current?.focus({ preventScroll: true });
    }, 20);
  }, []);

  const stepLightbox = useCallback(
    (direction: 'prev' | 'next') => {
      if (screenshots.length < 2) return;
      setSlideDir(direction === 'next' ? 1 : -1);
      setLightboxIndex((prev) => {
        if (prev === null) return 0;
        return direction === 'next'
          ? (prev + 1) % screenshots.length
          : (prev - 1 + screenshots.length) % screenshots.length;
      });
    },
    [screenshots.length],
  );

  useEffect(() => {
    setLightboxIndex(null);
    setVideoOpen(false);
    setStageMode('schematic');
    setStageSlide(0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Delay focus until after the flip finishes so Chromium doesn't force paint/scroll mid-rotation
    const focusTimer = window.setTimeout(() => {
      if (lightboxIndex === null && !videoOpen) {
        closeButtonRef.current?.focus({ preventScroll: true });
      }
    }, Math.round(openDuration * 1000) + 20);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [project, lightboxIndex, videoOpen]);

  useEffect(() => {
    if (lightboxIndex !== null) {
      const timer = window.setTimeout(() => {
        lightboxCloseRef.current?.focus({ preventScroll: true });
      }, 20);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [lightboxIndex]);

  useEffect(() => {
    if (videoOpen) {
      const timer = window.setTimeout(() => {
        videoCloseRef.current?.focus({ preventScroll: true });
      }, 20);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [videoOpen]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (videoOpen) {
        if (event.key === 'Escape') {
          event.preventDefault();
          closeVideoModal();
        }
        return;
      }
      if (lightboxIndex !== null) {
        if (event.key === 'Escape') {
          event.preventDefault();
          closeLightbox();
        } else if (event.key === 'ArrowRight' && screenshots.length > 1) {
          event.preventDefault();
          stepLightbox('next');
        } else if (event.key === 'ArrowLeft' && screenshots.length > 1) {
          event.preventDefault();
          stepLightbox('prev');
        }
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (canNavigate && event.key === 'ArrowRight') {
        onNavigate('next');
      } else if (canNavigate && event.key === 'ArrowLeft') {
        onNavigate('prev');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    project,
    videoOpen,
    lightboxIndex,
    screenshots.length,
    closeVideoModal,
    closeLightbox,
    stepLightbox,
    onClose,
    onNavigate,
    canNavigate,
  ]);

  const jumpToSection = (sectionId: string) => {
    const target = scrollContainerRef.current?.querySelector(`#${sectionId}`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const portalContent = (
    <>
      {project && (
        <div
          className="fixed inset-0 z-50"
          style={{ perspective: 1350, perspectiveOrigin: '50% 48%' }}
          role="presentation"
        >
          {/* Compositor-only scrim (no expensive backdrop-filter recompute) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isOpen ? 1 : 0 }}
            transition={{
              duration: isOpen ? 0.42 : 0.34,
              ease: 'easeOut',
            }}
            onClick={onClose}
            className="absolute inset-0 bg-[#091224]/66"
          />

          {/* TWO-SIDED 3D PHYSICAL FOLIO CARD (0° Front Card ↔ 90° Extruded Spine ↔ 180° Back Case Study) */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            data-morph-shell={project.id}
            initial={{
              x: flipDelta.x,
              y: flipDelta.y,
              z: -HALF_THICKNESS,
              scaleX: flipDelta.scaleX,
              scaleY: flipDelta.scaleY,
              rotateY: 0,
              rotateX: 0,
            }}
            animate={
              isOpen
                ? {
                    x: 0,
                    y: 0,
                    z: [-HALF_THICKNESS, flipDelta.liftZ, -HALF_THICKNESS],
                    scaleX: 1,
                    scaleY: 1,
                    rotateY: flipDelta.targetRotateY,
                    rotateX: [0, flipDelta.tiltX, 0],
                  }
                : {
                    x: flipDelta.x,
                    y: flipDelta.y,
                    z: [-HALF_THICKNESS, flipDelta.liftZ * 0.85, -HALF_THICKNESS],
                    scaleX: flipDelta.scaleX,
                    scaleY: flipDelta.scaleY,
                    rotateY: 0,
                    rotateX: [0, flipDelta.tiltX * 0.75, 0],
                  }
            }
            transition={{
              // Single synchronized curve across translation, scale, and Y-rotation —
              // every channel lands at its exact final value on the SAME frame!
              duration: isOpen ? openDuration : closeDuration,
              ease: [0.22, 1, 0.36, 1],
              rotateX: {
                duration: isOpen ? openDuration : closeDuration,
                times: [0, 0.45, 1],
                ease: 'easeInOut',
              },
              z: {
                duration: isOpen ? openDuration : closeDuration,
                times: [0, 0.45, 1],
                ease: 'easeInOut',
              },
            }}
            onAnimationComplete={() => {
              if (!isOpen) finishCloseOnce();
            }}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              left: targetRect.left,
              top: targetRect.top,
              width: targetRect.width,
              height: targetRect.height,
              transformOrigin: 'center center',
              transformStyle: 'preserve-3d',
              willChange: 'transform',
            }}
          >
            {/* EXTRUDED 3D METALLIC SIDE EDGES (visibly shows physical thickness as card flips through 90°!) */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: bevelInsetY,
                bottom: bevelInsetY,
                left: -HALF_THICKNESS,
                width: HALF_THICKNESS * 2,
                transform: 'rotateY(-90deg)',
                background:
                  'linear-gradient(180deg, #1e4ed8 0%, #0f1f3d 35%, #0c172e 70%, #e05a47 100%)',
                borderRadius: 4,
              }}
              className="pointer-events-none shadow-[inset_0_0_8px_rgba(255,255,255,0.22)]"
            />
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: bevelInsetY,
                bottom: bevelInsetY,
                right: -HALF_THICKNESS,
                width: HALF_THICKNESS * 2,
                transform: 'rotateY(90deg)',
                background:
                  'linear-gradient(180deg, #1e4ed8 0%, #0f1f3d 35%, #0c172e 70%, #e05a47 100%)',
                borderRadius: 4,
              }}
              className="pointer-events-none shadow-[inset_0_0_8px_rgba(255,255,255,0.22)]"
            />
            {/* Skip top/bottom bevel DOM planes on narrow phones for leaner mobile 3D rasterization */}
            {!isMobileViewport && (
              <>
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: bevelInsetX,
                    right: bevelInsetX,
                    top: -HALF_THICKNESS,
                    height: HALF_THICKNESS * 2,
                    transform: 'rotateX(90deg)',
                    background: 'linear-gradient(90deg, #0f1f3d 0%, #1e4ed8 50%, #0f1f3d 100%)',
                    borderRadius: 4,
                  }}
                  className="pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  style={{
                    left: bevelInsetX,
                    right: bevelInsetX,
                    bottom: -HALF_THICKNESS,
                    height: HALF_THICKNESS * 2,
                    position: 'absolute',
                    transform: 'rotateX(-90deg)',
                    background: 'linear-gradient(90deg, #0b162c 0%, #152b54 50%, #0b162c 100%)',
                    borderRadius: 4,
                  }}
                  className="pointer-events-none"
                />
              </>
            )}

            {/* FRONT FACE (0°): Exact ProjectCard-proportioned replica counter-scaled so it lands 1:1 on both mobile and desktop */}
            <div
              aria-hidden="true"
              data-morph-card-face
              style={{
                position: 'absolute',
                inset: 0,
                transform: `translateZ(${HALF_THICKNESS}px)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className={`pointer-events-none rounded-2xl ${
                isMobileViewport
                  ? 'shadow-[0_18px_46px_-18px_rgba(7,16,36,0.52)]'
                  : 'shadow-[0_32px_90px_-24px_rgba(7,16,36,0.58)]'
              }`}
            >
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: startRect.width,
                  height: startRect.height,
                  transform: `translate(-50%, -50%) scale(${targetRect.width / Math.max(startRect.width, 1)}, ${targetRect.height / Math.max(startRect.height, 1)})`,
                  transformOrigin: 'center center',
                }}
                className="relative flex flex-col overflow-hidden rounded-2xl border border-line-strong/80 bg-surface text-left"
              >
                {/* Metadata planes — matches ProjectCard.tsx identically */}
                <div className="flex flex-1 flex-col p-2.5 pb-2 sm:px-5.5 sm:pt-5.5 sm:pb-4">
                  <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                    <span className="inline-flex min-w-0 items-center gap-1 font-mono text-[8.5px] tracking-[0.04em] uppercase sm:gap-1.5 sm:text-[10px] sm:tracking-[0.06em]">
                      <span className="shrink-0 rounded bg-coral-soft px-1 py-0.5 font-semibold text-coral shadow-xs sm:px-1.5">
                        {String(projectIndex + 1).padStart(2, '0')}
                      </span>
                      <span className="shrink-0 text-line-strong" aria-hidden="true">
                        /
                      </span>
                      <span className="truncate text-ink-subtle">
                        {project.domain}
                      </span>
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-serif text-[0.96rem] leading-[1.2] font-medium tracking-tight text-navy sm:mt-3 sm:text-[1.28rem] sm:leading-[1.24]">
                    {project.title}
                  </h3>

                  {project.origin && (
                    <div className="mt-1 max-w-full sm:mt-2">
                      <span className="inline-flex max-w-full truncate rounded-full border border-cobalt/20 bg-cobalt-soft px-1.5 py-0.5 font-mono text-[8px] font-medium text-cobalt sm:px-2 sm:text-[9.5px]">
                        {project.origin}
                      </span>
                    </div>
                  )}

                  <p className="mt-1 line-clamp-2 text-[11px] leading-[1.42] text-ink-muted sm:mt-2.5 sm:line-clamp-3 sm:text-[13px] sm:leading-[1.58]">
                    {project.summary}
                  </p>

                  <div className="mt-auto pt-2 sm:pt-4">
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
                              className={`min-w-0 truncate rounded border border-line bg-bg-alt/80 px-1.5 py-0.5 font-mono text-[8.5px] text-ink-muted sm:max-w-full sm:text-[9.5px] ${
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

                    <div className="flex items-center justify-between gap-1.5 border-t border-line pt-1.5 sm:pt-3">
                      <span className="truncate text-[10px] font-semibold text-navy sm:text-[11.5px]">
                        Open Case Study
                      </span>
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy text-white shadow-[0_8px_16px_-6px_rgba(15,31,61,0.5)] sm:h-6 sm:w-6">
                        <ArrowUpRight className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dynamic lighting sweep as front face turns sideways toward 90° */}
                <motion.div
                  initial={{ opacity: 0, x: '-40%' }}
                  animate={{ opacity: isOpen ? [0, 0.5, 0] : [0, 0.35, 0], x: isOpen ? '60%' : '-40%' }}
                  transition={{ duration: openDuration * 0.65, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,transparent_25%,rgba(255,255,255,0.75)_50%,transparent_75%)]"
                />
              </div>
            </div>

            {/* BACK FACE (180°): Full Case Study Modal swinging into view 90° → 180° */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transform: `rotateY(180deg) translateZ(${HALF_THICKNESS}px)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className="flex flex-col overflow-hidden rounded-2xl border border-line-strong bg-bg shadow-[0_36px_100px_-24px_rgba(7,16,36,0.68)]"
            >
              {/* Sticky header + quick-jump index bar */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, delay: 0.14, ease: EDITORIAL_EASE }}
                className="flex shrink-0 items-center justify-between gap-4 border-b border-line bg-bg/95 px-5 py-3.5 sm:px-7"
              >
                <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
                  <span className="inline-flex shrink-0 rounded-full bg-coral-soft px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-coral uppercase">
                    Case Study
                  </span>
                  <div className="flex items-center gap-1">
                    <div className="hidden items-center gap-1 md:flex">
                      {[
                        { id: 'modal-overview', label: 'Overview' },
                        { id: 'modal-architecture', label: 'Workflow' },
                        { id: 'modal-details', label: 'Role' },
                        ...(showMediaJump ? [{ id: 'modal-media', label: 'Media' }] : []),
                        { id: 'modal-stack', label: 'Stack' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => jumpToSection(item.id)}
                          className="cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10.5px] text-ink-muted transition-colors hover:bg-bg-alt hover:text-navy"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="View source code on GitHub"
                        title="View source code on GitHub"
                        className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-navy transition-colors hover:bg-bg-alt hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt md:ml-1"
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className="h-[25px] w-[25px]"
                          aria-hidden="true"
                        >
                          <path
                            fill="currentColor"
                            transform="translate(1.6, 7.6) scale(0.92)"
                            d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
                          />
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M23 9L28.8 3.2M24.2 3.2H28.8v4.6"
                          />
                        </svg>
                      </a>
                    )}
                    {project.id === 'raiyamail' && project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Open live demo"
                        title="Open live demo"
                        className="group inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-cobalt/30 bg-cobalt-soft/60 px-2.5 font-mono text-[10.5px] font-medium whitespace-nowrap text-navy transition-colors hover:border-cobalt hover:bg-cobalt hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt md:ml-1.5 md:px-3"
                      >
                        <Globe
                          className="h-3.5 w-3.5 shrink-0 text-cobalt transition-colors group-hover:text-white"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>Live Demo</span>
                      </a>
                    )}
                  </div>
                </div>

                <motion.button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  whileHover={{ rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.22 }}
                  aria-label="Close project details"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-surface text-navy transition-colors hover:border-coral hover:bg-coral-soft hover:text-coral"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </motion.div>

              {/* Scrollable immersive case-study body */}
              <div
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto overscroll-contain bg-bg"
              >
                {/* HERO EXHIBITION STAGE — Compact editorial header above full-width 3D centerpiece */}
                <div className="relative overflow-hidden border-b border-navy/20 bg-navy px-5 pt-5 pb-7 text-white sm:px-7 sm:pt-6 sm:pb-8">
                  <motion.div
                    aria-hidden="true"
                    style={{ y: heroBgY }}
                    className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_80%_75%_at_70%_35%,black_20%,transparent_85%)]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-cobalt/35 blur-3xl"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 left-0 h-60 w-60 rounded-full bg-coral/20 blur-3xl"
                  />

                  <div className="relative z-10 flex flex-col gap-5">
                    {/* Compact horizontal title & 3D station switcher header */}
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                      <div className="min-w-0 max-w-2xl">
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.38,
                            delay: 0.16,
                            ease: EDITORIAL_EASE,
                          }}
                          className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase"
                        >
                          <span className="font-medium text-coral">
                            {project.domain}
                          </span>
                          {project.origin && (
                            <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-medium text-white normal-case">
                              {project.origin}
                            </span>
                          )}
                        </motion.div>

                        <motion.h2
                          id="project-modal-title"
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.44,
                            delay: 0.22,
                            ease: EDITORIAL_EASE,
                          }}
                          className="mt-1.5 font-serif text-2xl leading-[1.08] font-medium tracking-tight text-white sm:text-[2.15rem]"
                        >
                          {project.title}
                        </motion.h2>

                        <motion.p
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.4,
                            delay: 0.28,
                            ease: EDITORIAL_EASE,
                          }}
                          className="mt-1.5 text-[13px] leading-relaxed text-white/75"
                        >
                          {project.summary}
                        </motion.p>
                      </div>

                      {/* Shared-element layoutId 3D Station Switcher */}
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.38,
                          delay: 0.32,
                          ease: EDITORIAL_EASE,
                        }}
                        role="tablist"
                        aria-label="Project media stage view"
                        className="flex shrink-0 flex-wrap gap-1.5"
                      >
                        {(
                          [
                            { mode: 'schematic', label: 'Schematic', show: true },
                            {
                              mode: 'gallery',
                              label: `Gallery (${screenshots.length})`,
                              show: hasScreenshots,
                            },
                            {
                              mode: 'video',
                              label: `Demo (${project.demoVideo?.duration ?? 'Video'})`,
                              show: hasVideo,
                            },
                          ] as const
                        )
                          .filter((tab) => tab.show)
                          .map((tab) => {
                            const active = stageMode === tab.mode;
                            return (
                              <button
                                key={tab.mode}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => handleStageSwitch(tab.mode)}
                                className={`relative isolate cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[10.5px] transition-colors ${
                                  active
                                    ? tab.mode === 'video'
                                      ? 'font-medium text-white'
                                      : 'font-medium text-navy'
                                    : 'border border-white/20 bg-white/5 text-white/80 hover:bg-white/15'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="activeModalStageTab"
                                    transition={{
                                      type: 'spring',
                                      stiffness: 420,
                                      damping: 32,
                                    }}
                                    className={`absolute inset-0 z-0 rounded-full ${
                                      tab.mode === 'video'
                                        ? 'bg-coral'
                                        : 'bg-white'
                                    }`}
                                  />
                                )}
                                <span className="relative z-10">{tab.label}</span>
                              </button>
                            );
                          })}
                      </motion.div>
                    </div>

                    {/* FULL-WIDTH 3D Exhibition Stage Centerpiece */}
                    <motion.div
                      initial={{ opacity: 0, y: 18, scale: 0.96, rotateX: 8 }}
                      animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                      transition={{
                        duration: 0.56,
                        delay: 0.18,
                        ease: FLIP_EASE,
                      }}
                      style={{ y: stageParallaxY, scale: stageParallaxScale }}
                      className="perspective-stage relative w-full"
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-2 -right-2 bottom-2 left-2 hidden rounded-2xl border border-cobalt/35 bg-cobalt/12 sm:block"
                      />

                      {use3DStage ? (
                        <WebGLErrorBoundary
                          fallback={
                            <div className="overflow-hidden rounded-2xl border border-white/20 bg-surface shadow-2xl">
                              <ProjectPreview
                                style={project.previewStyle}
                                title={project.title}
                              />
                            </div>
                          }
                        >
                          <div className="relative h-[260px] w-full overflow-hidden rounded-2xl border border-white/15 bg-[radial-gradient(ellipse_90%_85%_at_50%_20%,#162f5d_0%,#091224_80%)] shadow-[0_30px_90px_-24px_rgba(3,8,18,0.85)] sm:h-[380px] lg:h-[430px]">
                            {/* Instant architectural schematic stays visible until WebGL confirms 2 rendered frames */}
                            <div
                              aria-hidden="true"
                              className={`absolute inset-0 flex items-center justify-center px-6 transition-opacity duration-300 ${
                                stageCrossfadeIn ? 'pointer-events-none opacity-0' : 'opacity-100'
                              }`}
                            >
                              <div className="w-full max-w-2xl rounded-xl border border-cobalt/35 bg-[#112447]/65 p-5">
                                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                                  {project.architecture.slice(0, 4).map((s, idx) => (
                                    <div
                                      key={s.step}
                                      className="overflow-hidden rounded-lg bg-white/95 p-3 shadow-lg"
                                    >
                                      <div
                                        className={`mb-2 h-1.5 w-full rounded-full ${
                                          idx % 2 === 0 ? 'bg-cobalt' : 'bg-coral'
                                        }`}
                                      />
                                      <p className="font-mono text-[9px] font-bold text-ink-subtle uppercase">
                                        Step {s.step}
                                      </p>
                                      <p className="mt-0.5 truncate font-serif text-sm font-semibold text-navy">
                                        {s.label}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {showWebGL && (
                              <Suspense fallback={null}>
                                <motion.div
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: stageCrossfadeIn ? 1 : 0 }}
                                  transition={{ duration: isOpen ? 0.3 : 0.01, ease: 'easeOut' }}
                                  style={{ visibility: isOpen ? 'visible' : 'hidden' }}
                                  className="absolute inset-0"
                                >
                                  <CaseStudyStage3D
                                    project={project}
                                    mode={stageMode}
                                    slideIndex={stageSlide}
                                    paused={!isOpen}
                                    onReady={handleStageSceneReady}
                                    onSelectSlide={setStageSlide}
                                    onClickMedia={() => {
                                      if (stageMode === 'gallery' && hasScreenshots) {
                                        setSlideDir(1);
                                        setLightboxIndex(stageSlide);
                                      } else if (stageMode === 'video' && hasVideo) {
                                        setVideoOpen(true);
                                      }
                                    }}
                                  />
                                </motion.div>
                              </Suspense>
                            )}

                            {/* Crisp accessible HTML controls overlaid at the bottom of the 3D stage */}
                            {stageMode === 'gallery' && hasScreenshots && (
                              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2">
                                <div className="pointer-events-auto flex gap-1.5">
                                  {screenshots.length > 1 &&
                                    screenshots.map((s, idx) => (
                                      <button
                                        key={s.src}
                                        type="button"
                                        onClick={() => setStageSlide(idx)}
                                        className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] transition-colors ${
                                          idx === stageSlide
                                            ? 'bg-cobalt text-white'
                                            : 'bg-[#0b162c]/80 text-white/85 hover:bg-[#0b162c]'
                                        }`}
                                      >
                                        {idx + 1}
                                      </button>
                                    ))}
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    lastGalleryTriggerRef.current =
                                      e.currentTarget;
                                    setSlideDir(1);
                                    setLightboxIndex(stageSlide);
                                  }}
                                  className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-surface/95 px-2.5 py-1 font-mono text-[10px] font-medium text-navy shadow transition-colors hover:bg-cobalt hover:text-white"
                                  aria-label={`Open full-screen view: ${screenshots[stageSlide].alt}`}
                                >
                                  <Maximize2 className="h-3 w-3" />
                                  Enlarge
                                </button>
                              </div>
                            )}

                            {stageMode === 'video' && project.demoVideo && (
                              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => setVideoOpen(true)}
                                  className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-coral px-3 py-1 font-mono text-[10px] font-medium text-white shadow transition-colors hover:bg-white hover:text-navy"
                                >
                                  <Play className="h-3 w-3 fill-current" />
                                  Open Player
                                </button>
                                {project.demoVideo.duration && (
                                  <span className="rounded-md bg-[#0b162c]/85 px-2 py-0.5 font-mono text-[10px] text-white">
                                    {project.demoVideo.duration}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </WebGLErrorBoundary>
                      ) : (
                        <TiltCard
                          maxTilt={6.5}
                          tone="dark"
                          perspective={940}
                          sheenOpacity={0.2}
                        >
                          <div className="preserve-3d relative rounded-2xl border border-white/20 bg-surface shadow-2xl">
                            <TiltLayer
                              depth={16}
                              parallax={3}
                              className="overflow-hidden rounded-2xl"
                            >
                              <AnimatePresence mode="wait" initial={false}>
                                {stageMode === 'schematic' && (
                                  <motion.div
                                    key="stage-schematic"
                                    initial={{
                                      opacity: 0,
                                      x: stageDir * 24,
                                      rotateY: stageDir * -10,
                                    }}
                                    animate={{ opacity: 1, x: 0, rotateY: 0 }}
                                    exit={{
                                      opacity: 0,
                                      x: stageDir * -24,
                                      rotateY: stageDir * 10,
                                    }}
                                    transition={{
                                      duration: 0.28,
                                      ease: EDITORIAL_EASE,
                                    }}
                                  >
                                    <ProjectPreview
                                      style={project.previewStyle}
                                      title={project.title}
                                    />
                                  </motion.div>
                                )}

                                {stageMode === 'gallery' && hasScreenshots && (
                                  <motion.div
                                    key="stage-gallery"
                                    initial={{
                                      opacity: 0,
                                      x: stageDir * 24,
                                      rotateY: stageDir * -10,
                                    }}
                                    animate={{ opacity: 1, x: 0, rotateY: 0 }}
                                    exit={{
                                      opacity: 0,
                                      x: stageDir * -24,
                                      rotateY: stageDir * 10,
                                    }}
                                    transition={{
                                      duration: 0.28,
                                      ease: EDITORIAL_EASE,
                                    }}
                                    className="relative aspect-[16/9] w-full bg-[#1a1a1a]"
                                  >
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        lastGalleryTriggerRef.current =
                                          e.currentTarget;
                                        setSlideDir(1);
                                        setLightboxIndex(stageSlide);
                                      }}
                                      className="group flex h-full w-full cursor-pointer items-center justify-center p-2"
                                      aria-label={`Open full-screen view: ${screenshots[stageSlide].alt}`}
                                    >
                                      <AnimatePresence
                                        mode="wait"
                                        initial={false}
                                      >
                                        <motion.img
                                          key={screenshots[stageSlide].src}
                                          src={screenshots[stageSlide].src}
                                          alt={screenshots[stageSlide].alt}
                                          initial={{ opacity: 0, scale: 0.98 }}
                                          animate={{ opacity: 1, scale: 1 }}
                                          exit={{ opacity: 0, scale: 0.98 }}
                                          transition={{ duration: 0.22 }}
                                          className="max-h-full max-w-full object-contain"
                                        />
                                      </AnimatePresence>
                                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-surface/95 px-2.5 py-1 font-mono text-[10px] font-medium text-navy shadow">
                                        <Maximize2 className="h-3 w-3" />
                                        Enlarge
                                      </span>
                                    </button>
                                    {screenshots.length > 1 && (
                                      <div className="absolute bottom-3 left-3 flex gap-1.5">
                                        {screenshots.map((s, idx) => (
                                          <button
                                            key={s.src}
                                            type="button"
                                            onClick={() => setStageSlide(idx)}
                                            className={`cursor-pointer rounded-full px-2 py-0.5 font-mono text-[10px] transition-colors ${
                                              idx === stageSlide
                                                ? 'bg-cobalt text-white'
                                                : 'bg-black/65 text-white/80 hover:bg-black'
                                            }`}
                                          >
                                            {idx + 1}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </motion.div>
                                )}

                                {stageMode === 'video' && project.demoVideo && (
                                  <motion.div
                                    key="stage-video"
                                    initial={{
                                      opacity: 0,
                                      x: stageDir * 24,
                                      rotateY: stageDir * -10,
                                    }}
                                    animate={{ opacity: 1, x: 0, rotateY: 0 }}
                                    exit={{
                                      opacity: 0,
                                      x: stageDir * -24,
                                      rotateY: stageDir * 10,
                                    }}
                                    transition={{
                                      duration: 0.28,
                                      ease: EDITORIAL_EASE,
                                    }}
                                    className="relative aspect-[16/9] w-full bg-[#1a1a1a]"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => setVideoOpen(true)}
                                      aria-label={`Open demo video player: ${project.demoVideo.title}`}
                                      className="group relative flex h-full w-full cursor-pointer items-center justify-center"
                                    >
                                      {project.demoVideo.poster && (
                                        <img
                                          src={project.demoVideo.poster}
                                          alt={project.demoVideo.title}
                                          className="h-full w-full object-contain p-2"
                                        />
                                      )}
                                      <span
                                        aria-hidden="true"
                                        className="absolute inset-0 bg-[#0d1424]/40 transition-colors group-hover:bg-[#0d1424]/25"
                                      />
                                      <span className="absolute flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-coral text-white shadow-xl transition-transform group-hover:scale-110">
                                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                                      </span>
                                      {project.demoVideo.duration && (
                                        <span className="absolute right-3 bottom-3 rounded bg-black/80 px-2 py-0.5 font-mono text-[10px] text-white">
                                          {project.demoVideo.duration}
                                        </span>
                                      )}
                                    </button>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </TiltLayer>
                          </div>
                        </TiltCard>
                      )}
                    </motion.div>
                  </div>
                </div>

                {/* LAYERED EDITORIAL CONTENT PANELS (gliding cleanly below the parallax stage) */}
                <div className="relative z-20 -mt-3 space-y-6 rounded-t-2xl bg-bg px-5 pt-7 pb-8 sm:px-8 sm:pt-8">
                  {/* Overview & Problem Addressed */}
                  <motion.div
                    id="modal-overview"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.3,
                      ease: EDITORIAL_EASE,
                    }}
                    className="grid scroll-mt-16 grid-cols-1 gap-4 md:grid-cols-12"
                  >
                    <section className="editorial-shadow rounded-2xl border border-line bg-surface p-6 md:col-span-7">
                      <div className="flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.12em] text-coral uppercase">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Project Overview</span>
                      </div>
                      <p className="mt-3 text-[15px] leading-[1.75] text-navy">
                        {project.overview}
                      </p>
                    </section>

                    <section className="editorial-shadow rounded-2xl border border-line border-l-4 border-l-cobalt bg-surface p-6 md:col-span-5">
                      <div className="flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.12em] text-cobalt uppercase">
                        <Layers className="h-3.5 w-3.5" />
                        <span>Problem Addressed</span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                        {project.problemSolved}
                      </p>
                    </section>
                  </motion.div>

                  {/* Architecture & Workflow track */}
                  <motion.section
                    id="modal-architecture"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.38,
                      ease: EDITORIAL_EASE,
                    }}
                    className="editorial-shadow scroll-mt-16 rounded-2xl border border-line bg-surface p-6"
                  >
                    <div className="flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.12em] text-navy uppercase">
                      <Cpu className="h-3.5 w-3.5 text-cobalt" />
                      <span>Architecture &amp; Workflow</span>
                    </div>

                    <ol
                      className={`mt-5 grid grid-cols-1 gap-3 ${
                        project.architecture.length === 3
                          ? 'sm:grid-cols-3'
                          : 'sm:grid-cols-2 lg:grid-cols-4'
                      }`}
                    >
                      {project.architecture.map((node, idx) => (
                        <motion.li
                          key={node.step}
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          whileHover={{ y: -3 }}
                          transition={{
                            duration: 0.34,
                            delay: 0.4 + idx * 0.05,
                            ease: EDITORIAL_EASE,
                          }}
                          className="relative rounded-xl border border-line bg-bg/75 p-4 transition-colors hover:border-cobalt/40 hover:bg-surface"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-coral-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-coral">
                              Step {node.step}
                            </span>
                            {idx < project.architecture.length - 1 && (
                              <ArrowRight
                                className="hidden h-3.5 w-3.5 text-line-strong lg:block"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <p className="mt-2.5 text-sm font-semibold text-navy">
                            {node.label}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                            {node.detail}
                          </p>
                        </motion.li>
                      ))}
                    </ol>
                  </motion.section>

                  {/* Role & Key Features side-by-side cards */}
                  <motion.div
                    id="modal-details"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.44,
                      ease: EDITORIAL_EASE,
                    }}
                    className="grid scroll-mt-16 grid-cols-1 gap-4 md:grid-cols-2"
                  >
                    <section className="editorial-shadow rounded-2xl border border-line bg-surface p-6">
                      <div className="flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.12em] text-navy uppercase">
                        <UserCheck className="h-3.5 w-3.5 text-cobalt" />
                        <span>My Role &amp; Responsibilities</span>
                      </div>
                      <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink-muted">
                        {project.roleAndResponsibilities.map((item) => (
                          <li key={item} className="flex gap-2.5">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </section>

                    <section className="editorial-shadow rounded-2xl border border-line bg-surface p-6">
                      <div className="flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.12em] text-navy uppercase">
                        <Sparkles className="h-3.5 w-3.5 text-coral" />
                        <span>Key Features &amp; Implementation</span>
                      </div>
                      <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink-muted">
                        {project.highlights.map((item, idx) => (
                          <li key={item} className="flex gap-2.5">
                            <span className="mt-0.5 shrink-0 font-mono text-[10.5px] font-semibold text-coral">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </motion.div>

                  {/* Screenshots & Gallery band */}
                  {showScreenshotsSection && (
                  <section
                    id="modal-media"
                    className="editorial-shadow scroll-mt-16 rounded-2xl border border-line bg-surface p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.12em] text-navy uppercase">
                        <ImageIcon className="h-3.5 w-3.5 text-cobalt" />
                        <span>Screenshots &amp; Gallery</span>
                      </div>
                      {hasScreenshots && (
                        <span className="font-mono text-[11px] text-ink-subtle">
                          {screenshots.length}{' '}
                          {screenshots.length === 1 ? 'image' : 'images'} ·
                          Click any image to enlarge
                        </span>
                      )}
                    </div>

                    {hasScreenshots ? (
                      hasGroupedGallery ? (
                        <div className="mt-4 space-y-5">
                          {groupedScreenshots.map((grp) => {
                            const proto = project.prototypeLinks?.find(
                              (l) => l.group === grp.name,
                            );
                            return (
                              <div key={grp.name}>
                                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-mono text-[10.5px] font-medium text-navy">
                                    {grp.name}
                                  </span>
                                  {proto && (
                                    <a
                                      href={proto.href}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 rounded-full border border-cobalt/30 bg-cobalt-soft/60 px-2.5 py-0.5 font-mono text-[10px] font-medium text-cobalt transition-colors hover:border-cobalt hover:bg-cobalt hover:text-white"
                                    >
                                      <span>Open Figma Prototype</span>
                                      <ArrowUpRight className="h-3 w-3" />
                                    </a>
                                  )}
                                </div>
                                <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pt-0.5 pb-2 [touch-action:pan-x_pan-y]">
                                  {grp.items.map(({ shot, index: idx }) => (
                                    <div
                                      key={shot.src}
                                      className="w-[216px] shrink-0 snap-start sm:w-[210px]"
                                    >
                                      <TiltCard
                                        maxTilt={5}
                                        perspective={850}
                                        tone="light"
                                        pressable
                                        touchAction="pan-x pan-y"
                                      >
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            lastGalleryTriggerRef.current = e.currentTarget;
                                            setSlideDir(1);
                                            setLightboxIndex(idx);
                                          }}
                                          className="group preserve-3d flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-xl border border-line-strong bg-surface-soft text-left transition-colors duration-200 hover:border-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                                          aria-label={`Open full-screen view: ${shot.alt}`}
                                        >
                                          <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-[#1e1e1e] p-1.5">
                                            <img
                                              src={shot.src}
                                              alt={shot.alt}
                                              className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                                              loading="lazy"
                                            />
                                            <span
                                              className="absolute right-1.5 bottom-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-surface/92 text-navy opacity-95 shadow-sm transition-colors group-hover:bg-cobalt group-hover:text-white group-hover:opacity-100"
                                              aria-hidden="true"
                                            >
                                              <Maximize2 className="h-3 w-3" />
                                            </span>
                                          </div>
                                          {shot.caption && (
                                            <TiltLayer depth={10}>
                                              <div className="border-t border-line px-2.5 py-2">
                                                <p
                                                  title={shot.caption}
                                                  className="line-clamp-2 text-[10.5px] leading-[1.35] text-ink-muted"
                                                >
                                                  {shot.caption}
                                                </p>
                                              </div>
                                            </TiltLayer>
                                          )}
                                        </button>
                                      </TiltCard>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                      <div
                        className={
                          isCompactRowGallery
                            ? 'mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pt-0.5 pb-2 [touch-action:pan-x_pan-y] lg:grid lg:grid-cols-5 lg:gap-2.5 lg:overflow-visible lg:pt-0 lg:pb-0'
                            : isAutomationRowGallery
                              ? 'mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pt-0.5 pb-2 [touch-action:pan-x_pan-y] sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:pt-0 sm:pb-0'
                              : `mt-4 grid grid-cols-1 gap-4 ${
                                  screenshots.length === 1
                                    ? 'sm:grid-cols-1'
                                    : screenshots.length === 2
                                      ? 'sm:grid-cols-2'
                                      : 'sm:grid-cols-2 lg:grid-cols-3'
                                }`
                        }
                      >
                        {screenshots.map((shot, idx) => (
                          <div
                            key={shot.src}
                            className={
                              isCompactRowGallery
                                ? 'w-[228px] shrink-0 snap-start sm:w-[216px] lg:w-auto lg:shrink'
                                : isAutomationRowGallery
                                  ? 'w-[228px] shrink-0 snap-start sm:w-auto sm:shrink'
                                  : 'h-full'
                            }
                          >
                            <TiltCard
                              maxTilt={isHorizontalRowGallery ? 5 : 6}
                              perspective={850}
                              tone="light"
                              pressable
                              touchAction={
                                isHorizontalRowGallery ? 'pan-x pan-y' : 'pan-y'
                              }
                            >
                              <button
                                type="button"
                                onClick={(e) => {
                                  lastGalleryTriggerRef.current = e.currentTarget;
                                  setSlideDir(1);
                                  setLightboxIndex(idx);
                                }}
                                className={`group preserve-3d flex h-full w-full cursor-pointer flex-col overflow-hidden border border-line-strong bg-surface-soft text-left transition-colors duration-200 hover:border-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
                                  isHorizontalRowGallery ? 'rounded-xl' : 'rounded-2xl'
                                }`}
                                aria-label={`Open full-screen view: ${shot.alt}`}
                              >
                                <div
                                  className={`relative flex w-full items-center justify-center overflow-hidden bg-[#1e1e1e] ${
                                    isCompactRowGallery
                                      ? 'aspect-[1440/1000]'
                                      : isAutomationRowGallery
                                        ? 'aspect-[16/10] p-1.5'
                                        : 'aspect-[16/10] p-2'
                                  }`}
                                >
                                  <img
                                    src={shot.src}
                                    alt={shot.alt}
                                    className={`object-contain transition-transform duration-300 group-hover:scale-[1.03] ${
                                      isCompactRowGallery
                                        ? 'h-full w-full'
                                        : 'max-h-full max-w-full'
                                    }`}
                                    loading="lazy"
                                  />
                                  <span
                                    className={`absolute inline-flex items-center justify-center rounded-full bg-surface/92 text-navy opacity-95 shadow-sm transition-colors group-hover:bg-cobalt group-hover:text-white group-hover:opacity-100 ${
                                      isHorizontalRowGallery
                                        ? 'right-1.5 bottom-1.5 h-6 w-6'
                                        : 'right-2.5 bottom-2.5 h-7 w-7 opacity-90'
                                    }`}
                                    aria-hidden="true"
                                  >
                                    <Maximize2
                                      className={
                                        isHorizontalRowGallery ? 'h-3 w-3' : 'h-3.5 w-3.5'
                                      }
                                    />
                                  </span>
                                </div>
                                {shot.caption && (
                                  <TiltLayer depth={10}>
                                    {isCompactRowGallery ? (
                                      <div className="border-t border-line px-2.5 py-2">
                                        <p
                                          title={shot.caption}
                                          className="line-clamp-3 text-[10.5px] leading-[1.35] text-ink-muted"
                                        >
                                          {shot.caption}
                                        </p>
                                      </div>
                                    ) : isAutomationRowGallery ? (
                                      <div className="border-t border-line px-2.5 py-2 sm:px-3 sm:py-2.5">
                                        <p
                                          title={shot.caption}
                                          className="line-clamp-2 text-[10.5px] leading-[1.35] text-ink-muted sm:line-clamp-none sm:text-xs sm:leading-relaxed"
                                        >
                                          {shot.caption}
                                        </p>
                                      </div>
                                    ) : (
                                      <p className="flex-1 border-t border-line px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">
                                        {shot.caption}
                                      </p>
                                    )}
                                  </TiltLayer>
                                )}
                              </button>
                            </TiltCard>
                          </div>
                        ))}
                      </div>
                      )
                    ) : (
                      <div className="mt-4 rounded-xl border border-dashed border-line-strong bg-bg/65 p-5">
                        <p className="text-xs leading-relaxed text-ink-muted">
                          No screenshots added yet. Verified project images can
                          be placed in{' '}
                          <code className="rounded bg-bg-alt px-1.5 py-0.5 font-mono text-[11px] text-navy">
                            public/projects/{project.id}/
                          </code>{' '}
                          and linked in{' '}
                          <code className="rounded bg-bg-alt px-1.5 py-0.5 font-mono text-[11px] text-navy">
                            src/data/portfolio.ts
                          </code>
                          .
                        </p>
                      </div>
                    )}
                  </section>
                  )}

                  {/* Demo Video band */}
                  {showVideoSection && (
                  <section
                    id={!showScreenshotsSection ? 'modal-media' : undefined}
                    className="editorial-shadow scroll-mt-16 rounded-2xl border border-line bg-surface p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.12em] text-navy uppercase">
                        <Play className="h-3.5 w-3.5 text-coral" />
                        <span>Demo Video</span>
                      </div>
                      {project.demoVideo?.duration && (
                        <span className="font-mono text-[11px] text-ink-subtle">
                          {project.demoVideo.duration} · Click to open player
                        </span>
                      )}
                    </div>

                    {project.demoVideo ? (
                      <div className="mt-4 overflow-hidden rounded-xl border border-line-strong bg-surface-soft shadow-sm">
                        <button
                          ref={videoTriggerRef}
                          type="button"
                          onClick={() => setVideoOpen(true)}
                          aria-label={`Open demo video player: ${project.demoVideo.title}`}
                          className="group relative block aspect-video w-full cursor-pointer overflow-hidden bg-[#1e1e1e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                        >
                          {project.demoVideo.poster ? (
                            <img
                              src={project.demoVideo.poster}
                              alt={project.demoVideo.title}
                              className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="h-full w-full bg-[#1e1e1e]" />
                          )}

                          <span
                            className="absolute inset-0 bg-[#0d1424]/38 transition-colors duration-200 group-hover:bg-[#0d1424]/22"
                            aria-hidden="true"
                          />

                          <span
                            className="absolute inset-0 flex items-center justify-center"
                            aria-hidden="true"
                          >
                            <motion.span
                              whileHover={{ scale: 1.09 }}
                              whileTap={{ scale: 0.94 }}
                              transition={{
                                type: 'spring',
                                stiffness: 380,
                                damping: 20,
                              }}
                              className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/95 bg-navy/92 text-white shadow-2xl transition-colors duration-200 group-hover:border-white group-hover:bg-cobalt sm:h-[4.5rem] sm:w-[4.5rem]"
                            >
                              <span className="pointer-events-none absolute -inset-2 rounded-full border border-white/30 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                              <Play className="ml-1 h-7 w-7 fill-current" />
                            </motion.span>
                          </span>

                          {project.demoVideo.duration && (
                            <span className="absolute right-3 bottom-3 rounded-md bg-[#0d1424]/85 px-2 py-0.5 font-mono text-[11px] font-medium text-white">
                              {project.demoVideo.duration}
                            </span>
                          )}
                        </button>

                        {project.demoVideo.caption && (
                          <p className="border-t border-line px-4 py-3 text-xs leading-relaxed text-ink-muted">
                            {project.demoVideo.caption}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="mt-4 rounded-xl border border-dashed border-line-strong bg-bg/65 p-5">
                        <p className="text-xs leading-relaxed text-ink-muted">
                          Demo video placeholder. Add a verified MP4/WebM file
                          or embed URL via{' '}
                          <code className="rounded bg-bg-alt px-1.5 py-0.5 font-mono text-[11px] text-navy">
                            demoVideo
                          </code>{' '}
                          in{' '}
                          <code className="rounded bg-bg-alt px-1.5 py-0.5 font-mono text-[11px] text-navy">
                            src/data/portfolio.ts
                          </code>
                          .
                        </p>
                      </div>
                    )}
                  </section>
                  )}

                  {/* Stack & Optional Links */}
                  <section
                    id="modal-stack"
                    className={`editorial-shadow flex scroll-mt-16 flex-col gap-5 rounded-2xl border border-line bg-surface p-6 ${
                      project.prototypeLinks && project.prototypeLinks.length > 0
                        ? ''
                        : 'sm:flex-row sm:items-center sm:justify-between'
                    }`}
                  >
                    <div>
                      <h3 className="font-mono text-[10.5px] font-medium tracking-[0.12em] text-ink-subtle uppercase">
                        Technologies Used
                      </h3>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <li
                            key={tag}
                            className="rounded-full border border-line-strong bg-bg-alt/70 px-3 py-1 font-mono text-xs text-navy"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {(project.githubUrl ||
                      project.liveUrl ||
                      (project.prototypeLinks && project.prototypeLinks.length > 0)) && (
                      <div className="flex shrink-0 flex-wrap gap-2.5">
                        {project.prototypeLinks?.map((proto) => (
                          <a
                            key={proto.href}
                            href={proto.href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt-soft/55 px-3.5 py-2 text-xs font-semibold text-cobalt transition-colors hover:border-cobalt hover:bg-cobalt hover:text-white"
                          >
                            <span>{proto.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ))}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-navy transition-colors hover:border-cobalt hover:text-cobalt"
                          >
                            <FolderGit2 className="h-3.5 w-3.5" />
                            Source Code
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-xs font-semibold text-bg transition-colors hover:bg-cobalt"
                          >
                            Live Demo
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    )}
                  </section>
                </div>
              </div>

              {/* Sticky footer navigation with real adjacent project titles */}
              <div className="flex shrink-0 items-center justify-between gap-2.5 border-t border-line bg-bg/95 px-4 py-3 sm:px-7">
                <button
                  type="button"
                  onClick={() => onNavigate('prev')}
                  disabled={!canNavigate}
                  className="inline-flex min-h-[36px] max-w-[46%] cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-navy transition-colors hover:border-cobalt hover:text-cobalt disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {prevProjectTitle ?? 'Previous'}
                  </span>
                </button>

                <span className="hidden font-mono text-[10.5px] text-ink-subtle sm:inline">
                  Esc to close
                </span>

                <button
                  type="button"
                  onClick={() => onNavigate('next')}
                  disabled={!canNavigate}
                  className="inline-flex min-h-[36px] max-w-[46%] cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-navy transition-colors hover:border-cobalt hover:text-cobalt disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span className="truncate">{nextProjectTitle ?? 'Next'}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Full-screen Lightbox Viewer with refined 3D entrance & directional slide */}
      <AnimatePresence>
        {activeLightboxShot && lightboxIndex !== null && (
          <motion.div
            key="lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`Full-screen screenshot viewer: ${activeLightboxShot.alt}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: FLIP_EASE }}
            style={{ perspective: 1300 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-3 overflow-hidden bg-[#0d1424]/94 p-4 backdrop-blur-sm sm:gap-4 sm:p-6"
          >
            <div
              className="flex w-full max-w-6xl shrink-0 items-center justify-between gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs text-white/90">
                {lightboxIndex + 1} / {screenshots.length}
              </span>
              <motion.button
                ref={lightboxCloseRef}
                type="button"
                onClick={closeLightbox}
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.2 }}
                aria-label="Close image viewer"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:border-coral hover:bg-coral"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            <div className="relative flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center sm:px-14">
              {screenshots.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepLightbox('prev');
                  }}
                  aria-label="Previous image"
                  className="absolute left-0 z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#0d1424]/85 text-white transition-colors hover:border-white hover:bg-cobalt sm:left-2"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={activeLightboxShot.src}
                  src={activeLightboxShot.src}
                  alt={activeLightboxShot.alt}
                  onClick={(e) => e.stopPropagation()}
                  initial={{
                    opacity: 0,
                    x: slideDir * 56,
                    scale: 0.92,
                    rotateY: slideDir * -8,
                  }}
                  animate={{ opacity: 1, x: 0, scale: 1, rotateY: 0 }}
                  exit={{
                    opacity: 0,
                    x: slideDir * -56,
                    scale: 0.94,
                    rotateY: slideDir * 8,
                  }}
                  transition={{ duration: 0.3, ease: FLIP_EASE }}
                  className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain shadow-2xl"
                />
              </AnimatePresence>

              {screenshots.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepLightbox('next');
                  }}
                  aria-label="Next image"
                  className="absolute right-0 z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#0d1424]/85 text-white transition-colors hover:border-white hover:bg-cobalt sm:right-2"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            {activeLightboxShot.caption && (
              <p
                onClick={(e) => e.stopPropagation()}
                className="max-w-3xl shrink-0 text-center text-xs leading-relaxed text-white/85 sm:text-sm"
              >
                {activeLightboxShot.caption}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-screen Demo Video Popup (strictly non-autoplay) */}
      <AnimatePresence>
        {videoOpen && project?.demoVideo && (
          <motion.div
            key="video-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`Demo video player: ${project.demoVideo.title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: FLIP_EASE }}
            style={{ perspective: 1300 }}
            onClick={closeVideoModal}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#0d1424]/94 p-4 backdrop-blur-sm sm:p-8"
          >
            <div
              className="mb-3 flex w-full max-w-5xl items-center justify-between gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="truncate font-mono text-xs text-white/90">
                {project.demoVideo.title}
              </span>
              <motion.button
                ref={videoCloseRef}
                type="button"
                onClick={closeVideoModal}
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.2 }}
                aria-label="Close video player"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:border-coral hover:bg-coral"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            <div className="flex w-full max-w-5xl items-center justify-center">
              {project.demoVideo.type === 'file' ? (
                <motion.video
                  key={project.demoVideo.src}
                  controls
                  playsInline
                  preload="metadata"
                  poster={project.demoVideo.poster}
                  onClick={(e) => e.stopPropagation()}
                  initial={{ opacity: 0, scale: 0.92, y: 24, rotateX: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 14 }}
                  transition={{ duration: 0.34, ease: FLIP_EASE }}
                  className="aspect-video max-h-[78vh] w-full rounded-lg bg-black object-contain shadow-2xl"
                >
                  <source src={project.demoVideo.src} type="video/mp4" />
                  Your browser does not support HTML5 video playback.
                </motion.video>
              ) : (
                <iframe
                  src={project.demoVideo.src}
                  title={project.demoVideo.title}
                  onClick={(e) => e.stopPropagation()}
                  allow="encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="aspect-video max-h-[78vh] w-full rounded-lg border-0 bg-black shadow-2xl"
                />
              )}
            </div>

            {project.demoVideo.caption && (
              <p
                onClick={(e) => e.stopPropagation()}
                className="mt-4 max-w-3xl text-center text-xs leading-relaxed text-white/85 sm:text-sm"
              >
                {project.demoVideo.caption}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(portalContent, document.body);
}
