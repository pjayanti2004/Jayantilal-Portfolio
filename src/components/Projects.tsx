import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  Code2,
  Palette,
  Workflow,
} from 'lucide-react';
import {
  CATEGORY_CARDS,
  SITE_DATA,
  type CategoryAccent,
  type CategoryCardItem,
  type CategoryFilterId,
  type ProjectItem,
} from '../data/portfolio';
import {
  MOTION_DISTANCES,
  MOTION_DURATIONS,
  MOTION_EASE,
  Reveal,
  SpatialSection,
  VIEWPORT_ONCE,
} from './MotionPrimitives';
import { ProjectCard } from './ProjectCard';
import { ProjectModal, type CardOrigin } from './ProjectModal';
import { SectionHeader } from './SectionHeader';
import { EDITORIAL_EASE, TiltCard, TiltLayer } from './TiltCard';
import { useIsCompactViewport } from './useMobileViewport';
import { isWebGLAvailable } from './WebGLBoundary';

let stagePrefetched = false;
let imagesWarmed = false;
function prefetchCaseStudyStage(warmMedia = false) {
  // Prefetch 3D stage lazily when #projects enters view on all WebGL devices
  // (desktop gets it eagerly on scroll; mobile only loads after Hero paint).
  if (!stagePrefetched && typeof window !== 'undefined' && isWebGLAvailable()) {
    stagePrefetched = true;
    void import('./CaseStudyStage3D');
  }
  if (warmMedia && !imagesWarmed) {
    imagesWarmed = true;
    const assets = [
      '/projects/social-media-automation-system/brand-agent-overview.png',
      '/projects/social-media-automation-system/tl-agent-workflow.png',
      '/projects/social-media-automation-system/head-agent-workflow.png',
    ];
    const warmImages = () => {
      for (const src of assets) {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      }
    };
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      (window as Window & { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(warmImages);
    } else {
      globalThis.setTimeout(warmImages, 600);
    }
  }
}

function CategoryIcon({ id }: { id: CategoryCardItem['id'] }) {
  switch (id) {
    case 'ai-automation':
      return <Workflow className="h-4 w-4" />;
    case 'software-fullstack':
      return <Code2 className="h-4 w-4" />;
    case 'freelance':
      return <Briefcase className="h-4 w-4" />;
    case 'ui-ux-design':
      return <Palette className="h-4 w-4" />;
  }
}

const CATEGORY_ACCENT_STYLES: Record<
  CategoryAccent,
  {
    iconIdle: string;
    iconActive: string;
    countIdle: string;
    countActive: string;
    cardActive: string;
    cardHover: string;
    titleHover: string;
    actionHover: string;
    activeBar: string;
    labelText: string;
  }
> = {
  cobalt: {
    iconIdle:
      'bg-cobalt-soft text-cobalt group-hover:bg-cobalt group-hover:text-white',
    iconActive:
      'bg-cobalt text-white shadow-[0_6px_14px_-4px_rgba(30,78,216,0.45)]',
    countIdle:
      'bg-bg-alt text-ink-muted group-hover:bg-cobalt-soft group-hover:text-cobalt',
    countActive: 'bg-cobalt text-white',
    cardActive: 'border-cobalt ring-2 ring-cobalt/18',
    cardHover: 'border-line hover:border-cobalt/45',
    titleHover: 'group-hover:text-cobalt',
    actionHover: 'group-hover:text-cobalt',
    activeBar: 'from-cobalt to-blue-400',
    labelText: 'text-cobalt/85',
  },
  teal: {
    iconIdle:
      'bg-[#e9f4f3] text-[#0f6b64] group-hover:bg-[#0f6b64] group-hover:text-white',
    iconActive:
      'bg-[#0f6b64] text-white shadow-[0_6px_14px_-4px_rgba(15,107,100,0.4)]',
    countIdle:
      'bg-bg-alt text-ink-muted group-hover:bg-[#e9f4f3] group-hover:text-[#0f6b64]',
    countActive: 'bg-[#0f6b64] text-white',
    cardActive: 'border-[#0f6b64] ring-2 ring-[#0f6b64]/18',
    cardHover: 'border-line hover:border-[#0f6b64]/45',
    titleHover: 'group-hover:text-[#0f6b64]',
    actionHover: 'group-hover:text-[#0f6b64]',
    activeBar: 'from-[#0f6b64] to-navy',
    labelText: 'text-[#0f6b64]/90',
  },
  amber: {
    iconIdle:
      'bg-[#fdf2e6] text-[#b45309] group-hover:bg-[#b45309] group-hover:text-white',
    iconActive:
      'bg-[#b45309] text-white shadow-[0_6px_14px_-4px_rgba(180,83,9,0.4)]',
    countIdle:
      'bg-bg-alt text-ink-muted group-hover:bg-[#fdf2e6] group-hover:text-[#b45309]',
    countActive: 'bg-[#b45309] text-white',
    cardActive: 'border-[#b45309] ring-2 ring-[#b45309]/18',
    cardHover: 'border-line hover:border-[#b45309]/45',
    titleHover: 'group-hover:text-[#b45309]',
    actionHover: 'group-hover:text-[#b45309]',
    activeBar: 'from-[#b45309] to-coral',
    labelText: 'text-[#b45309]/90',
  },
  violet: {
    iconIdle:
      'bg-[#f2ecfc] text-[#6d28d9] group-hover:bg-[#6d28d9] group-hover:text-white',
    iconActive:
      'bg-[#6d28d9] text-white shadow-[0_6px_14px_-4px_rgba(109,40,217,0.4)]',
    countIdle:
      'bg-bg-alt text-ink-muted group-hover:bg-[#f2ecfc] group-hover:text-[#6d28d9]',
    countActive: 'bg-[#6d28d9] text-white',
    cardActive: 'border-[#6d28d9] ring-2 ring-[#6d28d9]/18',
    cardHover: 'border-line hover:border-[#6d28d9]/45',
    titleHover: 'group-hover:text-[#6d28d9]',
    actionHover: 'group-hover:text-[#6d28d9]',
    activeBar: 'from-[#6d28d9] to-coral',
    labelText: 'text-[#6d28d9]/90',
  },
};

function getMatchesForCard(
  projects: ProjectItem[],
  card: CategoryCardItem,
): ProjectItem[] {
  return projects.filter((project) => card.projectIds.includes(project.id));
}

/**
 * Computes the EXACT untransformed resting viewport rectangle of a card slot
 * by summing offsetLeft/offsetTop up to the untransformed grid anchor — 100%
 * immune to CSS scale(), rotateX(), y offset, and transform-origin!
 */
function measureUntransformedRect(
  slot: HTMLElement | null,
  gridStage: HTMLElement | null,
  gridAnchor: HTMLElement | null,
): CardOrigin | null {
  if (!slot) return null;

  if (gridStage && gridAnchor && gridStage.contains(slot)) {
    const anchorRect = gridAnchor.getBoundingClientRect();
    let relLeft = 0;
    let relTop = 0;
    let node: HTMLElement | null = slot;
    while (node && node !== gridStage) {
      relLeft += node.offsetLeft;
      relTop += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
    }
    const width = slot.offsetWidth;
    const height = slot.offsetHeight;
    if (width > 0 && height > 0) {
      const previewEl = slot.querySelector<HTMLElement>('[data-card-preview]');
      const previewHeight = previewEl ? previewEl.offsetHeight : 148;
      return {
        left: anchorRect.left + relLeft,
        top: anchorRect.top + relTop,
        width,
        height,
        previewHeight,
      };
    }
  }

  const r = slot.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return null;
  const previewEl = slot.querySelector<HTMLElement>('[data-card-preview]');
  return {
    left: r.left,
    top: r.top,
    width: r.width,
    height: r.height,
    previewHeight: previewEl ? previewEl.offsetHeight : 148,
  };
}

export function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridAnchorRef = useRef<HTMLDivElement>(null);
  const gridStageRef = useRef<HTMLDivElement>(null);
  const modalOpenRef = useRef(false);
  const compact = useIsCompactViewport();
  const [activeFilter, setActiveFilter] = useState<CategoryFilterId>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [origin, setOrigin] = useState<CardOrigin | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Automatically prefetch 3D stage & poster assets as visitor scrolls near #projects
  // (works on touch devices & before the first click, not just desktop mouse hover).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      prefetchCaseStudyStage();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          prefetchCaseStudyStage();
          io.disconnect();
        }
      },
      { rootMargin: '450px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const watermarkY = useTransform(scrollYProgress, [0, 1], [-36, 56]);

  const featuredProjects = useMemo<ProjectItem[]>(
    () => SITE_DATA.projects.filter((project) => project.featured),
    [],
  );

  const activeCategoryCard = useMemo(
    () => CATEGORY_CARDS.find((card) => card.id === activeFilter) ?? null,
    [activeFilter],
  );

  const filteredProjects = useMemo(() => {
    if (!activeCategoryCard) return featuredProjects;
    return getMatchesForCard(featuredProjects, activeCategoryCard);
  }, [activeCategoryCard, featuredProjects]);

  const currentModalIndex = useMemo(() => {
    if (!selectedProject) return -1;
    return filteredProjects.findIndex((p) => p.id === selectedProject.id);
  }, [selectedProject, filteredProjects]);

  const prevProjectTitle =
    currentModalIndex >= 0 && filteredProjects.length > 1
      ? filteredProjects[
          (currentModalIndex - 1 + filteredProjects.length) %
            filteredProjects.length
        ].title
      : undefined;

  const nextProjectTitle =
    currentModalIndex >= 0 && filteredProjects.length > 1
      ? filteredProjects[(currentModalIndex + 1) % filteredProjects.length].title
      : undefined;

  const handleCategoryClick = (id: CategoryFilterId) => {
    setActiveFilter((prev) => (prev === id && id !== 'all' ? 'all' : id));
    if (window.innerWidth < 768) {
      window.setTimeout(() => {
        gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  const handleOpenProject = useCallback(
    (project: ProjectItem, slotElement: HTMLElement) => {
      prefetchCaseStudyStage(true);
      modalOpenRef.current = true;
      window.dispatchEvent(new CustomEvent('portfolio:modal-state', { detail: true }));
      lastTriggerRef.current =
        slotElement.querySelector<HTMLButtonElement>('[data-project-card]');
      setOrigin(
        measureUntransformedRect(
          slotElement,
          gridStageRef.current,
          gridAnchorRef.current,
        ),
      );
      setSelectedProject(project);
      setIsModalOpen(true);
    },
    [],
  );

  const handleRequestClose = useCallback(() => {
    if (!selectedProject) return;
    const slot = document.querySelector<HTMLElement>(
      `[data-card-slot="${selectedProject.id}"]`,
    );
    if (slot) {
      lastTriggerRef.current =
        slot.querySelector<HTMLButtonElement>('[data-project-card]');
      setOrigin(
        measureUntransformedRect(
          slot,
          gridStageRef.current,
          gridAnchorRef.current,
        ),
      );
    }
    modalOpenRef.current = false;
    setIsModalOpen(false);
  }, [selectedProject]);

  const handleCloseComplete = useCallback(() => {
    // Guard against rapid close → reopen cancelling a newly opened modal
    if (modalOpenRef.current) return;
    setSelectedProject(null);
    // Defer resuming SpatialBackdrop3D by a beat so WebGL teardown and backdrop
    // wakeup never collide on the exact landing frame of the closing flip.
    globalThis.setTimeout(() => {
      if (!modalOpenRef.current) {
        window.dispatchEvent(new CustomEvent('portfolio:modal-state', { detail: false }));
      }
    }, 120);
    window.setTimeout(() => {
      lastTriggerRef.current?.focus({ preventScroll: true });
    }, 10);
  }, []);

  const handleNavigateModal = useCallback(
    (direction: 'prev' | 'next') => {
      if (!selectedProject || filteredProjects.length < 2) return;
      const currentIdx = filteredProjects.findIndex(
        (p) => p.id === selectedProject.id,
      );
      if (currentIdx === -1) return;
      const nextIdx =
        direction === 'next'
          ? (currentIdx + 1) % filteredProjects.length
          : (currentIdx - 1 + filteredProjects.length) %
            filteredProjects.length;
      const nextProject = filteredProjects[nextIdx];
      const nextSlot = document.querySelector<HTMLElement>(
        `[data-card-slot="${nextProject.id}"]`,
      );
      if (nextSlot) {
        lastTriggerRef.current =
          nextSlot.querySelector<HTMLButtonElement>('[data-project-card]');
        setOrigin(
          measureUntransformedRect(
            nextSlot,
            gridStageRef.current,
            gridAnchorRef.current,
          ),
        );
      }
      setSelectedProject(nextProject);
    },
    [selectedProject, filteredProjects],
  );

  return (
    <section
      ref={sectionRef}
      id="projects"
      onPointerEnter={() => prefetchCaseStudyStage(true)}
      className="section-rule relative overflow-x-clip py-8 sm:py-14 lg:py-16"
    >
      <motion.span
        aria-hidden="true"
        style={{ y: watermarkY }}
        className="pointer-events-none absolute -top-6 right-6 hidden select-none font-serif text-[12rem] leading-none font-medium text-navy/[0.038] lg:block"
      >
        04
      </motion.span>

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <SpatialSection tiltRange={5}>
        <SectionHeader
          index="04"
          eyebrow="Explore Projects"
          title="Selected work across four core tracks."
          description="Select a category card to filter the projects below, or click any project to open its interactive case study. Project origin badges remain separate."
        />

        {/* Compact, visually distinct 3D category showcase cards (4 in one row on desktop, 2×2 on tablet/mobile) */}
        <div
          role="group"
          aria-label="Filter projects by category"
          style={{ perspective: 1200 }}
          className="grid grid-cols-1 gap-2.5 min-[350px]:grid-cols-2 sm:gap-3.5 lg:grid-cols-4"
        >
          {CATEGORY_CARDS.map((card, index) => {
            const count = getMatchesForCard(featuredProjects, card).length;
            const isActive = activeFilter === card.id;
            const tone = CATEGORY_ACCENT_STYLES[card.accent];

            return (
              <motion.div
                key={card.id}
                initial={
                  compact
                    ? {
                        opacity: 0.2,
                        y: 24,
                        rotateX: 12,
                        rotateY: (index % 2 === 0 ? 1 : -1) * 5,
                        scale: 0.95,
                      }
                    : {
                        opacity: 0,
                        y: 36,
                        rotateX: 14,
                        rotateY: (index - 1.5) * -7,
                        scale: 0.94,
                      }
                }
                whileInView={{
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  rotateY: 0,
                  scale: 1,
                }}
                viewport={VIEWPORT_ONCE}
                transition={{
                  duration: compact ? 0.6 : 0.88,
                  delay: compact ? index * 0.06 : index * 0.12,
                  ease: MOTION_EASE,
                }}
                style={{ transformOrigin: 'center bottom' }}
                className="h-full"
              >
                <TiltCard maxTilt={8.5} perspective={880} tone="light" pressable>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(card.id)}
                    aria-pressed={isActive}
                    className={`group preserve-3d relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-surface p-3 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt sm:p-4 ${
                      isActive ? tone.cardActive : tone.cardHover
                    }`}
                  >
                    <TiltLayer depth={28} parallax={2.5}>
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors duration-200 sm:h-8.5 sm:w-8.5 ${
                            isActive ? tone.iconActive : tone.iconIdle
                          }`}
                        >
                          <CategoryIcon id={card.id} />
                        </span>
                        <span
                          data-cat-count
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium transition-colors duration-200 ${
                            isActive ? tone.countActive : tone.countIdle
                          }`}
                        >
                          {count}
                        </span>
                      </div>
                    </TiltLayer>

                    <p className="mt-2.5 font-mono text-[9px] tracking-[0.1em] text-ink-subtle uppercase sm:text-[9.5px]">
                      <span className={`font-semibold ${tone.labelText}`}>
                        {card.index}
                      </span>{' '}
                      · {card.shortLabel}
                    </p>
                    <TiltLayer depth={18} parallax={1.5}>
                      <h3
                        className={`mt-0.5 font-serif text-[0.98rem] leading-snug font-medium text-navy transition-colors duration-200 sm:text-[1.08rem] ${tone.titleHover}`}
                      >
                        {card.title}
                      </h3>
                    </TiltLayer>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-[1.48] text-ink-muted sm:text-[11.5px] sm:leading-relaxed">
                      {card.description}
                    </p>

                    <TiltLayer depth={16} className="mt-auto pt-2.5">
                      <div
                        className={`flex items-center gap-1 font-mono text-[10px] font-medium text-navy transition-colors duration-200 sm:text-[10.5px] ${tone.actionHover}`}
                      >
                        <span>{isActive ? 'Showing' : 'Explore'}</span>
                        <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </div>
                    </TiltLayer>

                    {isActive && (
                      <motion.span
                        layoutId="activeCategoryAccent"
                        aria-hidden="true"
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 30,
                        }}
                        className={`pointer-events-none absolute inset-x-3 bottom-0 h-[3px] rounded-full bg-gradient-to-r sm:inset-x-4 ${tone.activeBar}`}
                      />
                    )}
                  </button>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
        </SpatialSection>

        {/* Active filter status bar */}
        <Reveal
          y={MOTION_DISTANCES.subtle}
          duration={MOTION_DURATIONS.fast}
          delay={0.16}
        >
        <div
          ref={gridRef}
          className="mt-7 mb-5 flex scroll-mt-24 flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-serif text-xl font-medium text-navy">
              {activeCategoryCard ? activeCategoryCard.title : 'All Projects'}
            </h3>
            <span className="rounded-full bg-bg-alt px-2.5 py-0.5 font-mono text-xs text-ink-muted">
              {filteredProjects.length}{' '}
              {filteredProjects.length === 1 ? 'project' : 'projects'}
            </span>
          </div>

          {activeFilter !== 'all' && (
            <motion.button
              type="button"
              onClick={() => setActiveFilter('all')}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              className="cursor-pointer rounded-full border border-line-strong bg-surface px-4 py-1.5 text-xs font-medium text-navy transition-colors hover:border-cobalt hover:text-cobalt"
            >
              Show All Projects ({featuredProjects.length})
            </motion.button>
          )}
        </div>
        </Reveal>

        {/* Untransformed anchor provides 0.00px exact layout coords even while inner grid recesses */}
        <div ref={gridAnchorRef} className="relative" style={{ perspective: 1400 }}>
          <motion.div
            ref={gridStageRef}
            data-grid-stage
            animate={
              isModalOpen
                ? { scale: 0.94, y: 8, opacity: 0.52 }
                : { scale: 1, y: 0, opacity: 1 }
            }
            transition={{
              duration: isModalOpen ? 0.56 : 0.48,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              position: 'relative',
              transformOrigin: 'center top',
              willChange: 'transform, opacity',
            }}
          >
            <AnimatePresence mode="wait">
              {filteredProjects.length > 0 ? (
                <motion.div
                  key={activeFilter}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-3"
                >
                  {filteredProjects.map((project, index) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      index={index}
                      isSelected={selectedProject?.id === project.id}
                      isSiblingDimmed={
                        isModalOpen &&
                        selectedProject !== null &&
                        selectedProject.id !== project.id
                      }
                      onPrefetch={prefetchCaseStudyStage}
                      onSelect={handleOpenProject}
                    />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="empty-freelance"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                  className="rounded-2xl border border-dashed border-line-strong bg-bg-alt/40 px-6 py-16 text-center"
                >
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-coral-soft text-coral">
                    <Briefcase className="h-5 w-5" />
                  </span>
                  <h4 className="mt-4 font-serif text-xl font-medium text-navy">
                    No verified client projects listed yet
                  </h4>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                    This section is reserved for confirmed freelance and client
                    engagements. Current internship builds are listed under AI
                    Automation and Web &amp; Full-Stack Development.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveFilter('all')}
                    className="mt-6 cursor-pointer rounded-full bg-navy px-5 py-2 text-xs font-medium text-bg transition-colors hover:bg-cobalt"
                  >
                    View All Projects
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        projectIndex={currentModalIndex >= 0 ? currentModalIndex : 0}
        isOpen={isModalOpen}
        origin={origin}
        onRequestClose={handleRequestClose}
        onCloseComplete={handleCloseComplete}
        onNavigate={handleNavigateModal}
        canNavigate={filteredProjects.length > 1}
        prevProjectTitle={prevProjectTitle}
        nextProjectTitle={nextProjectTitle}
      />
    </section>
  );
}
