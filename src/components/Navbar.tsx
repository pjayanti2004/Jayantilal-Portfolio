import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { SITE_DATA } from '../data/portfolio';
import { MOTION_EASE } from './MotionPrimitives';
import { EDITORIAL_EASE } from './TiltCard';
import { useIsCompactViewport } from './useMobileViewport';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>('');
  const compact = useIsCompactViewport();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = SITE_DATA.navLinks.map((link) => link.href.slice(1));
    let offsets: Array<{ href: string; top: number }> = [];
    let maxDocHeight = document.documentElement.scrollHeight;
    let rafId: number | null = null;

    const measure = () => {
      offsets = sectionIds
        .map((id) => {
          const el = document.getElementById(id);
          return el ? { href: `#${id}`, top: el.offsetTop } : null;
        })
        .filter((item): item is { href: string; top: number } => item !== null);
      maxDocHeight = document.documentElement.scrollHeight;
    };

    const updateActiveSection = () => {
      rafId = null;
      const scrollMarker = window.scrollY + 180;
      let current = '';

      for (const item of offsets) {
        if (item.top <= scrollMarker) {
          current = item.href;
        }
      }

      if (window.innerHeight + window.scrollY >= maxDocHeight - 40) {
        current = `#${sectionIds[sectionIds.length - 1]}`;
      }

      setActiveHref((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', onResize, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', onResize);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <motion.header
      initial={compact ? { opacity: 0.65, y: -12 } : { opacity: 0, y: -22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: compact ? 0.48 : 0.85,
        delay: compact ? 0 : 0.04,
        ease: MOTION_EASE,
      }}
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled || menuOpen
          ? 'border-b border-line bg-bg/92 shadow-[0_6px_28px_-14px_rgba(15,31,61,0.14)] backdrop-blur-xs md:bg-bg/95 md:backdrop-blur-sm'
          : 'border-b border-transparent bg-bg/85 md:bg-bg/75'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a
          href="#top"
          className="group inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-navy transition-opacity hover:opacity-85"
          aria-label="Jayantilal home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-navy font-serif text-base font-medium text-bg transition-transform duration-200 group-hover:rotate-[-4deg] group-hover:scale-105">
            J<span className="text-coral">.</span>
          </span>
          <span className="font-serif text-lg font-medium tracking-[-0.01em]">
            {SITE_DATA.name}
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {SITE_DATA.navLinks.map((link) => {
            const isActive = activeHref === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  isActive ? 'text-cobalt' : 'text-ink-muted hover:text-navy'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="activeNavUnderline"
                    transition={{
                      type: 'spring',
                      stiffness: 400,
                      damping: 32,
                    }}
                    className="absolute inset-x-3.5 bottom-0.5 h-0.5 rounded-full bg-cobalt"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}
          <motion.a
            href="#contact"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="ml-3 rounded-full bg-navy px-4 py-1.5 text-xs font-medium text-bg shadow-sm transition-colors hover:bg-cobalt"
          >
            Get in Touch
          </motion.a>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line-strong bg-surface text-navy transition-colors hover:border-cobalt/50 hover:text-cobalt md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={
            menuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      <motion.div
        aria-hidden="true"
        style={{
          scaleX: smoothProgress,
        }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-cobalt via-cobalt to-coral"
      />

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-t border-line bg-surface md:hidden"
          >
            <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4 sm:px-8">
              {SITE_DATA.navLinks.map((link) => {
                const isActive = activeHref === link.href;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-cobalt-soft text-cobalt'
                        : 'text-ink-muted hover:bg-bg-alt hover:text-navy'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
