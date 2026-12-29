import { motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { SITE_DATA } from '../data/portfolio';
import {
  RevealGroup,
  RevealItem,
} from './MotionPrimitives';

export function Footer() {
  return (
    <footer className="border-t border-line bg-bg/88 py-5 backdrop-blur-[2px] sm:py-7 md:bg-bg/85">
      <RevealGroup
        bottom
        stagger={0.18}
        delayChildren={0.06}
        className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8"
      >
        <RevealItem y={22} duration={0.85}>
          <p className="font-mono text-xs text-ink-subtle">
            © {new Date().getFullYear()} {SITE_DATA.name} · Built with React,
            Tailwind CSS &amp; Framer Motion
          </p>
        </RevealItem>

        <RevealItem y={22} duration={0.85}>
          <motion.a
            href="#top"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 py-1.5 font-mono text-xs font-medium text-navy transition-colors hover:border-cobalt hover:text-cobalt"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </motion.a>
        </RevealItem>
      </RevealGroup>
    </footer>
  );
}
