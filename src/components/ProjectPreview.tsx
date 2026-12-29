import type { PreviewStyle } from '../data/portfolio';

interface ProjectPreviewProps {
  style: PreviewStyle;
  title: string;
  compact?: boolean;
}

/**
 * Editorial schematic thumbnails representing each project's real pipeline
 * structure — never fabricated UI screenshots. Supports `compact` mode for
 * dense 3-column project cards and spacious stage mode inside ProjectModal.
 */
export function ProjectPreview({
  style,
  title,
  compact = false,
}: ProjectPreviewProps) {
  return (
    <div
      className={`paper-dots relative w-full overflow-hidden border-b border-line bg-bg-alt/75 ${
        compact
          ? 'h-[136px]'
          : 'aspect-[16/9] min-h-[190px] max-h-[280px] sm:max-h-[340px] lg:max-h-[360px]'
      }`}
      aria-label={`${title} architecture preview`}
    >
      <span
        className={`absolute top-2.5 left-2.5 z-10 rounded-full border border-line-strong bg-surface/95 px-2 py-0.5 font-mono uppercase shadow-xs transition-colors duration-200 group-hover:border-cobalt/35 group-hover:text-navy ${
          compact
            ? 'text-[9px] tracking-wider text-ink-subtle'
            : 'text-[10px] tracking-[0.12em] text-ink-subtle'
        }`}
      >
        Workflow schematic
      </span>

      <div
        className={`flex h-full items-center justify-center px-4 ${
          compact ? 'pt-8 scale-[0.76]' : 'pt-6 sm:scale-[1.08]'
        }`}
      >
        {style === 'inspection' && (
          <div className="relative flex w-full max-w-[300px] items-center justify-between gap-2">
            <div className="relative h-24 w-32 rounded-lg border border-line-strong bg-surface p-2 shadow-sm transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-1">
              <div className="h-full w-full rounded bg-bg-alt/80" />
              <div className="absolute top-5 left-5 h-9 w-11 rounded-sm border-2 border-coral/80 bg-coral/12 transition-transform duration-300 group-hover:scale-105" />
              <div className="absolute right-4 bottom-4 h-5 w-7 rounded-sm border-2 border-cobalt/75 bg-cobalt/12 transition-transform duration-300 group-hover:scale-110" />
              <span className="absolute -top-2 right-2 rounded bg-navy px-1.5 py-0.5 font-mono text-[8px] text-white">
                OpenCV
              </span>
            </div>
            <div className="h-px flex-1 border-t border-dashed border-line-strong" />
            <div className="flex flex-col gap-2 transition-transform duration-300 group-hover:translate-x-1">
              <div className="rounded-md border border-cobalt/25 bg-surface px-2.5 py-1.5 font-mono text-[9px] text-cobalt shadow-sm">
                Gemini Analysis
              </div>
              <div className="rounded-md border border-coral/30 bg-coral-soft px-2.5 py-1.5 font-mono text-[9px] text-navy">
                Severity &amp; Cost
              </div>
              <div className="rounded-md border border-line-strong bg-surface px-2.5 py-1 font-mono text-[8px] text-ink-subtle">
                Streamlit UI
              </div>
            </div>
          </div>
        )}

        {style === 'agents' && (
          <div className="flex w-full max-w-[310px] flex-col items-center gap-2.5">
            <div className="flex w-full items-center justify-center gap-2">
              <span className="shrink-0 whitespace-nowrap rounded-md border border-line-strong bg-surface px-2 py-1 font-mono text-[9px] text-ink-muted shadow-sm transition-transform duration-300 group-hover:-translate-x-1">
                Sheets CMS
              </span>
              <span className="h-px w-3 shrink-0 bg-line-strong" />
              <span className="shrink-0 whitespace-nowrap rounded-md border border-navy/20 bg-navy px-2.5 py-1 font-mono text-[9px] font-medium text-white shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5">
                Head Agent
              </span>
              <span className="h-px w-3 shrink-0 bg-line-strong" />
              <span className="shrink-0 whitespace-nowrap rounded-md border border-coral/30 bg-coral-soft px-2 py-1 font-mono text-[9px] text-coral transition-transform duration-300 group-hover:translate-x-1">
                Alerts
              </span>
            </div>
            <div className="h-3 w-px bg-line-strong" />
            <div className="grid w-full grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-cobalt/25 bg-surface p-2 text-center shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:-translate-x-0.5">
                <p className="font-mono text-[9px] font-medium text-cobalt">
                  Brand Agent
                </p>
                <p className="mt-0.5 text-[9px] text-ink-subtle">
                  Posts · Reels · Stories
                </p>
              </div>
              <div className="rounded-lg border border-line-strong bg-surface p-2 text-center shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                <p className="font-mono text-[9px] font-medium text-navy">
                  Team Lead Agent
                </p>
                <p className="mt-0.5 text-[9px] text-ink-subtle">
                  Monitor · Reports
                </p>
              </div>
            </div>
          </div>
        )}

        {style === 'email' && (
          <div className="w-full max-w-[300px] overflow-hidden rounded-lg border border-line-strong bg-surface shadow-sm transition-transform duration-300 group-hover:-translate-y-1">
            <div className="flex items-center justify-between border-b border-line bg-surface-soft px-3 py-1.5">
              <div className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-coral/75" />
                <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
                <span className="h-1.5 w-1.5 rounded-full bg-cobalt/70" />
              </div>
              <span className="font-mono text-[8px] text-ink-subtle">
                RaiyaMail Workspace
              </span>
            </div>
            <div className="grid grid-cols-3 divide-x divide-line">
              <div className="col-span-1 space-y-1.5 p-2.5 font-mono text-[8px] text-ink-subtle">
                <div className="rounded bg-cobalt-soft px-1.5 py-0.5 text-cobalt transition-transform duration-200 group-hover:translate-x-0.5">
                  Campaigns
                </div>
                <div className="px-1.5 py-0.5">Sequences</div>
                <div className="px-1.5 py-0.5">Leads</div>
                <div className="px-1.5 py-0.5">Inbox</div>
              </div>
              <div className="col-span-2 space-y-2 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="h-2 w-16 rounded-full bg-navy/15" />
                  <span className="rounded bg-coral-soft px-1.5 py-0.5 font-mono text-[7px] text-coral">
                    SMTP
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="block h-1.5 w-full rounded-full bg-bg-alt" />
                  <span className="block h-1.5 w-4/5 rounded-full bg-bg-alt" />
                </div>
                <div className="grid grid-cols-3 gap-1 pt-1">
                  <span className="h-5 rounded bg-cobalt-soft transition-transform duration-300 group-hover:-translate-y-0.5" />
                  <span className="h-5 rounded bg-bg-alt" />
                  <span className="h-5 rounded bg-coral-soft/80 transition-transform duration-300 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </div>
          </div>
        )}

        {style === 'dubbing' && (
          <div className="flex w-full max-w-[310px] items-center justify-between gap-2">
            {[
              { top: 'STT', label: 'Whisper', tone: 'cobalt' },
              { top: 'TTS', label: 'Edge TTS', tone: 'coral' },
              { top: 'MUX', label: 'FFmpeg', tone: 'navy' },
            ].map((node, i) => (
              <div key={node.label} className="flex flex-1 items-center gap-2">
                <div
                  className={`flex-1 rounded-lg border border-line-strong bg-surface p-2.5 text-center shadow-sm transition-transform duration-300 ${
                    i === 1
                      ? 'group-hover:-translate-y-2'
                      : 'group-hover:-translate-y-1'
                  }`}
                >
                  <span
                    className={`inline-block rounded px-1.5 py-0.5 font-mono text-[8px] font-medium ${
                      node.tone === 'cobalt'
                        ? 'bg-cobalt-soft text-cobalt'
                        : node.tone === 'coral'
                          ? 'bg-coral-soft text-coral'
                          : 'bg-navy text-white'
                    }`}
                  >
                    {node.top}
                  </span>
                  <p className="mt-1.5 font-mono text-[9px] text-navy">
                    {node.label}
                  </p>
                  <div className="mt-1.5 flex items-end justify-center gap-0.5">
                    {[6, 11, 8, 13, 7, 10].map((h, idx) => (
                      <span
                        key={idx}
                        className={`w-0.5 rounded-full transition-transform duration-300 group-hover:scale-y-125 ${
                          node.tone === 'coral'
                            ? 'bg-coral/70'
                            : 'bg-cobalt/60'
                        }`}
                        style={{ height: `${h}px` }}
                      />
                    ))}
                  </div>
                </div>
                {i < 2 && (
                  <span className="h-px w-2.5 shrink-0 bg-line-strong" />
                )}
              </div>
            ))}
          </div>
        )}

        {style === 'store' && (
          <div className="w-full max-w-[300px] space-y-2 rounded-lg border border-line-strong bg-surface p-3 shadow-sm transition-transform duration-300 group-hover:-translate-y-1">
            <div className="flex items-center justify-between border-b border-line pb-2">
              <span className="font-mono text-[9px] font-medium text-navy">
                React → Express → MySQL
              </span>
              <span className="h-2 w-2 rounded-full bg-cobalt" />
            </div>
            {[
              { name: 'Store Entry A', width: 'w-16', stars: 4 },
              { name: 'Store Entry B', width: 'w-20', stars: 5 },
              { name: 'Store Entry C', width: 'w-14', stars: 3 },
            ].map((row, idx) => (
              <div
                key={row.name}
                className="flex items-center justify-between rounded-md bg-bg-alt/60 px-2.5 py-1.5 transition-transform duration-300 group-hover:translate-x-0.5"
                style={{ transitionDelay: `${idx * 35}ms` }}
              >
                <span className={`h-2 ${row.width} rounded-full bg-navy/20`} />
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-2 w-2 rounded-xs ${
                        i < row.stars ? 'bg-coral' : 'bg-line-strong'
                      }`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {style === 'ecommerce' && (
          <div className="w-full max-w-[310px] overflow-hidden rounded-lg border border-line-strong bg-surface shadow-sm transition-transform duration-300 group-hover:-translate-y-1">
            <div className="flex items-center justify-between border-b border-line bg-surface-soft px-3 py-1.5">
              <span className="font-mono text-[9px] font-medium text-navy">
                Klayers Craft Storefront
              </span>
              <span className="rounded bg-coral-soft px-1.5 py-0.5 font-mono text-[7px] text-coral">
                3D Prints
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 p-2.5">
              {[
                { label: 'Catalogue', tone: 'bg-cobalt-soft text-cobalt' },
                { label: 'Custom Order', tone: 'bg-coral-soft text-coral' },
                { label: 'Order Track', tone: 'bg-bg-alt text-navy' },
              ].map((item, idx) => (
                <div
                  key={item.label}
                  className="rounded-md border border-line bg-surface-soft p-2 text-center transition-transform duration-300 group-hover:-translate-y-0.5"
                  style={{ transitionDelay: `${idx * 40}ms` }}
                >
                  <div className="mx-auto mb-1.5 h-6 w-full rounded bg-bg-alt/80" />
                  <span
                    className={`inline-block rounded px-1 py-0.5 font-mono text-[7px] ${item.tone}`}
                  >
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-line bg-bg-alt/50 px-3 py-1.5 font-mono text-[8px] text-ink-subtle">
              <span>GST · Pincode · Cart</span>
              <span className="font-medium text-cobalt">Razorpay</span>
            </div>
          </div>
        )}

        {style === 'design' && (
          <div className="w-full max-w-[310px] overflow-hidden rounded-lg border border-line-strong bg-surface shadow-sm transition-transform duration-300 group-hover:-translate-y-1">
            <div className="flex items-center justify-between border-b border-line bg-surface-soft px-3 py-1.5">
              <span className="font-mono text-[9px] font-medium text-navy">
                Figma Design Showcase
              </span>
              <span className="rounded bg-cobalt-soft px-1.5 py-0.5 font-mono text-[7px] text-cobalt">
                2 Prototypes
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 p-2.5">
              <div className="rounded-md border border-line bg-[#FAF7F2] p-2 transition-transform duration-300 group-hover:-translate-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[7.5px] font-semibold text-[#1C1917]">
                    Klayers Craft
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-1">
                  <span className="h-5 rounded bg-[#EAE4D9]" />
                  <span className="h-5 rounded bg-[#EAE4D9]" />
                </div>
                <p className="mt-1.5 font-mono text-[7px] text-ink-subtle">
                  8 screens · Storefront
                </p>
              </div>
              <div className="rounded-md border border-line bg-[#F6F8F9] p-2 transition-transform duration-300 group-hover:-translate-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[7.5px] font-semibold text-[#0F1F2E]">
                    QueueLess
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
                </div>
                <div className="mt-1.5 flex items-center gap-1">
                  <span className="h-5 w-2/5 rounded bg-[#0F1F2E]" />
                  <span className="h-5 w-3/5 rounded bg-[#CCFBF1]" />
                </div>
                <p className="mt-1.5 font-mono text-[7px] text-ink-subtle">
                  4 screens · Concept
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-line bg-bg-alt/50 px-3 py-1.5 font-mono text-[8px] text-ink-subtle">
              <span>Flows · Systems</span>
              <span className="font-medium text-coral">Interactive</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
