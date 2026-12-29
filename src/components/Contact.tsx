import { useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { SITE_DATA } from '../data/portfolio';
import {
  MOTION_EASE,
  SpatialSection,
  VIEWPORT_ONCE,
} from './MotionPrimitives';
import { SectionHeader } from './SectionHeader';
import { TiltCard, TiltLayer } from './TiltCard';
import { useIsCompactViewport } from './useMobileViewport';

export function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const compact = useIsCompactViewport();
  const [copied, setCopied] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const watermarkY = useTransform(scrollYProgress, [0, 1], [-30, 44]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_DATA.contact.email.value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="section-rule relative overflow-x-clip bg-bg-alt/35 py-8 sm:py-14 lg:py-16"
    >
      <motion.span
        aria-hidden="true"
        style={{ y: watermarkY }}
        className="pointer-events-none absolute -top-6 right-6 hidden select-none font-serif text-[12rem] leading-none font-medium text-navy/[0.045] lg:block"
      >
        05
      </motion.span>

      <SpatialSection className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          index="05"
          eyebrow="Contact"
          title={SITE_DATA.contact.heading}
          description={SITE_DATA.contact.description}
        />

        <div
          style={{ perspective: 1300 }}
          className="grid grid-cols-1 gap-5 md:grid-cols-12"
        >
          <motion.div
            initial={
              compact
                ? { opacity: 0.22, y: 30, rotateX: 11, scale: 0.95 }
                : { opacity: 0, y: 52, rotateX: 14, scale: 0.93 }
            }
            whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{
              duration: compact ? 0.68 : 1.06,
              ease: MOTION_EASE,
            }}
            style={{ transformOrigin: 'center bottom' }}
            className="md:col-span-7"
          >
            <TiltCard maxTilt={9} perspective={900} tone="dark" sheenOpacity={0.26}>
              <div className="preserve-3d flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-navy p-7 text-bg shadow-[0_2px_0_rgba(7,16,36,0.45),0_26px_54px_-18px_rgba(9,18,36,0.5)] sm:p-9">
                <TiltLayer depth={28} parallax={8}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-bg/75 uppercase">
                      <Mail className="h-3.5 w-3.5 text-coral" />
                      Direct Email
                    </span>
                    {SITE_DATA.contact.email.isPlaceholder && (
                      <span className="rounded-full border border-white/20 px-2.5 py-0.5 font-mono text-[10px] text-bg/80 uppercase">
                        Placeholder
                      </span>
                    )}
                  </div>

                  <p className="mt-5 break-all font-serif text-2xl font-medium tracking-tight text-white sm:text-3xl">
                    {SITE_DATA.contact.email.value}
                  </p>
                </TiltLayer>

                <TiltLayer depth={34} parallax={10}>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <motion.a
                      href={`mailto:${SITE_DATA.contact.email.value}`}
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{
                        type: 'spring',
                        stiffness: 400,
                        damping: 24,
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-bg px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-coral hover:text-white"
                    >
                      <span>Send Email</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </motion.a>
                    <motion.button
                      type="button"
                      onClick={handleCopyEmail}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{
                        type: 'spring',
                        stiffness: 400,
                        damping: 24,
                      }}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-coral" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          <span>Copy Address</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </TiltLayer>
              </div>
            </TiltCard>
          </motion.div>

          <div className="flex flex-col gap-4 md:col-span-5">
            {SITE_DATA.contact.socials.map((social, idx) => (
              <motion.div
                key={social.label}
                initial={
                  compact
                    ? { opacity: 0.22, x: -20, rotateY: 11, scale: 0.96 }
                    : { opacity: 0, x: -36, rotateY: 16, scale: 0.95 }
                }
                whileInView={{ opacity: 1, x: 0, y: 0, rotateY: 0, scale: 1 }}
                viewport={VIEWPORT_ONCE}
                transition={{
                  duration: compact ? 0.64 : 0.96,
                  delay: compact ? 0.08 + idx * 0.1 : 0.2 + idx * 0.2,
                  ease: MOTION_EASE,
                }}
                style={{ transformOrigin: 'left center' }}
                className="flex-1"
              >
                <TiltCard maxTilt={10} perspective={860} tone="light" pressable>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group preserve-3d flex h-full flex-col justify-between rounded-2xl border border-line-strong/80 bg-surface p-6 shadow-[0_1px_0_rgba(15,31,61,0.08),0_16px_32px_-16px_rgba(15,31,61,0.16)] transition-colors duration-200 hover:border-cobalt/45"
                  >
                    <TiltLayer depth={28} parallax={7}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif text-xl font-medium text-navy transition-colors group-hover:text-cobalt">
                          {social.label}
                        </span>
                        <div className="flex items-center gap-2">
                          {social.isPlaceholder && (
                            <span className="rounded-full bg-bg-alt px-2 py-0.5 font-mono text-[10px] text-ink-subtle uppercase">
                              Placeholder
                            </span>
                          )}
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-bg-alt text-navy transition-colors group-hover:bg-cobalt group-hover:text-white">
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </div>
                    </TiltLayer>
                    <TiltLayer depth={18} parallax={5}>
                      <p className="mt-4 font-mono text-xs text-ink-muted">
                        {social.handle}
                      </p>
                    </TiltLayer>
                  </a>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </SpatialSection>
    </section>
  );
}
