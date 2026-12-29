import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { PROFILE, SKILL_PILLARS, TOOL_STACK } from '../data/portfolio';
import { SPRING_SPATIAL, TiltCard3D } from './SpatialPrimitives';

export const CraftLab3D: React.FC = () => {
  const [swipePct, setSwipePct] = useState(55);
  const [fanOpen, setFanOpen] = useState(false);
  const swipeRef = useRef<HTMLDivElement>(null);

  const updateSwipe = (clientX: number) => {
    const el = swipeRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setSwipePct(Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <section
      id="craft"
      className="relative z-10 min-h-[100svh] max-w-[1440px] mx-auto px-5 md:px-10 py-24 flex flex-col gap-12 perspective-stage"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[var(--accent)] block mb-2">
            04 / 05 · REAL SKILLS &amp; HONEST WORKFLOW
          </span>
          <h2 className="text-[clamp(2.2rem,5vw,4.4rem)] font-extrabold tracking-[-0.03em] leading-[0.95]">
            Craft, Quality &amp;<br />AI Honesty
          </h2>
        </div>

        <p className="text-sm max-w-[380px]" style={{ color: 'var(--muted)' }}>
          Spatial Bento cards glide in from opposing left/right and up/down 3D depths inside the same 360° space.
        </p>
      </div>

      {/* 4 Real Skill Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SKILL_PILLARS.map((pillar, i) => {
          const accent = i === 0 ? 'var(--accent)' : i === 1 ? 'var(--accent-violet)' : i === 2 ? 'var(--accent-emerald)' : 'var(--accent-gold)';
          return (
            <motion.div
              key={pillar.title}
              initial={{ opacity: 0, x: i % 2 === 0 ? -52 : 52, y: i < 2 ? -24 : 24, rotateY: i % 2 === 0 ? 18 : -18 }}
              whileInView={{ opacity: 1, x: 0, y: 0, rotateY: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ ...SPRING_SPATIAL, delay: i * 0.06 }}
            >
              <TiltCard3D
                maxTilt={10}
                className="rounded-3xl border p-6 md:p-7 backdrop-blur-xl shadow-2xl h-full"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 84%, transparent)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-[11px] font-bold" style={{ color: accent }}>
                    PILLAR {pillar.index}
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
                </div>
                <h3 className="text-2xl font-bold tracking-tight mb-4">{pillar.title}</h3>
                <ul className="space-y-2 text-sm" style={{ color: 'var(--muted)' }}>
                  {pillar.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span style={{ color: accent }} className="font-mono">→</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </TiltCard3D>
            </motion.div>
          );
        })}
      </div>

      {/* Honest AI Transparency Banner */}
      <motion.div
        initial={{ opacity: 0, y: 28, rotateX: -12 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={SPRING_SPATIAL}
        className="rounded-3xl border p-6 md:p-8 backdrop-blur-xl flex flex-col md:flex-row gap-5 items-start"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--surface) 82%, transparent)',
          borderColor: 'color-mix(in srgb, var(--accent) 42%, transparent)',
        }}
      >
        <div
          className="h-11 w-11 rounded-2xl flex items-center justify-center shrink-0"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--accent) 15%, transparent)',
            color: 'var(--accent)',
          }}
        >
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--accent)] block mb-1.5">
            My Honest Workflow
          </span>
          <p className="text-sm md:text-base leading-relaxed">{PROFILE.aiHonestyStatement}</p>
        </div>
      </motion.div>

      {/* Interactive Swipe-to-Reveal Strip + Tool Stack Fan-Out Arc */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          ref={swipeRef}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            updateSwipe(e.clientX);
          }}
          onPointerMove={(e) => e.buttons === 1 && updateSwipe(e.clientX)}
          className="lg:col-span-6 relative min-h-[210px] rounded-3xl border overflow-hidden cursor-ew-resize select-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
          role="slider"
          aria-label="Swipe between wireframe and high-fidelity UI"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(swipePct)}
          tabIndex={0}
        >
          <div className="absolute inset-0 spatial-grid p-6 flex flex-col justify-between">
            <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
              Wireframe Blueprint
            </span>
            <div className="h-20 rounded-xl border border-dashed flex items-center justify-center font-mono text-[11px]" style={{ borderColor: 'var(--muted)', color: 'var(--muted)' }}>
              [ LAYOUT · SPACING · STATES ]
            </div>
          </div>

          <div
            className="absolute inset-0 p-6 flex flex-col justify-between"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              clipPath: `inset(0 ${100 - swipePct}% 0 0)`,
            }}
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] font-semibold">
              Polished UI ({Math.round(swipePct)}%)
            </span>
            <div
              className="h-20 rounded-xl p-4 flex flex-col justify-center shadow-lg"
              style={{
                backgroundColor: 'var(--accent-cta-from)',
                backgroundImage: 'linear-gradient(to right, var(--accent-cta-from), var(--accent-cta-to))',
                color: 'var(--accent-cta-fg)',
              }}
            >
              <div className="font-bold">WCAG AA Contrast Verified</div>
              <div className="font-mono text-[10px] opacity-90">Swipe ↔ to inspect craft delta</div>
            </div>
          </div>

          <div
            className="absolute top-0 bottom-0 w-[2px] pointer-events-none"
            style={{ left: `${swipePct}%`, backgroundColor: 'var(--accent)' }}
          >
            <div
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full flex items-center justify-center font-mono text-[10px] font-bold shadow-xl"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--bg)' }}
            >
              ↔
            </div>
          </div>
        </div>

        <div
          className="lg:col-span-6 rounded-3xl border p-6 backdrop-blur-xl flex flex-col items-center justify-end relative min-h-[210px] overflow-hidden"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--surface) 78%, transparent)',
            borderColor: 'var(--border)',
          }}
          onMouseEnter={() => setFanOpen(true)}
          onMouseLeave={() => setFanOpen(false)}
        >
          <div className="relative hidden md:flex items-end justify-center w-full h-[138px]">
            {TOOL_STACK.map((tool, i) => {
              const norm = i / (TOOL_STACK.length - 1) - 0.5;
              return (
                <motion.div
                  key={tool.name}
                  animate={
                    fanOpen
                      ? { x: norm * 470, y: Math.abs(norm) * Math.abs(norm) * 70 - 78, rotate: norm * 14, opacity: 1, scale: 1 }
                      : { x: 0, y: 0, rotate: 0, opacity: 0, scale: 0.7 }
                  }
                  transition={{ ...SPRING_SPATIAL, delay: fanOpen ? i * 0.025 : 0 }}
                  className="absolute rounded-xl border px-2.5 py-1.5 shadow-xl pointer-events-none"
                  style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
                >
                  <div className="text-[11px] font-bold whitespace-nowrap">{tool.name}</div>
                  <div className="font-mono text-[8px] text-[var(--accent)] uppercase">{tool.tag}</div>
                </motion.div>
              );
            })}

            <button
              type="button"
              onClick={() => setFanOpen((v) => !v)}
              className="relative z-10 inline-flex items-center gap-2 rounded-full font-mono text-[11px] font-semibold tracking-wider px-5 py-3 shadow-lg"
              style={{
                backgroundColor: 'var(--accent-cta-from)',
                backgroundImage: 'linear-gradient(to right, var(--accent-cta-from), var(--accent-cta-to))',
                color: 'var(--accent-cta-fg)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {fanOpen ? 'STACK · 10 TOOLS' : 'HOVER TO FAN OUT TOOLS'}
            </button>
          </div>

          <div className="flex md:hidden flex-wrap justify-center gap-2">
            {TOOL_STACK.map((t) => (
              <span key={t.name} className="rounded-full border px-3 py-1 font-mono text-[10px]" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-elevated)' }}>
                {t.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
