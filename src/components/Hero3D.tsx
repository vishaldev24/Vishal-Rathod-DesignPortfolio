import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Check, Copy, FileText, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { useWalkthrough } from '../context/WalkthroughContext';
import { useSectionActive } from '../hooks/useSectionActive';
import { SPRING_SPATIAL, TiltCard3D } from './SpatialPrimitives';

const ROW_TOP = [
  'VISHAL RATHOD',
  'PRODUCT DESIGNER',
  'UI/UX SYSTEMS',
  'QUALITY FIRST',
  'VISHAL RATHOD',
  'PRODUCT DESIGNER',
  'UI/UX SYSTEMS',
  'QUALITY FIRST',
];

const ROW_BOTTOM = [
  '360° SPATIAL MOTION',
  'DESIGN SYSTEMS',
  'FIGMA VARIABLES',
  'WCAG 2.2 AA',
  '360° SPATIAL MOTION',
  'DESIGN SYSTEMS',
  'FIGMA VARIABLES',
  'WCAG 2.2 AA',
];

interface FloatingCardsProps {
  shouldFloat: boolean;
  reducedMotion: boolean;
}

const HeroLeftCards = React.memo<FloatingCardsProps>(({ shouldFloat, reducedMotion }) => (
  <div className="hidden lg:flex lg:col-span-3 flex-col gap-6 items-start">
    <motion.div
      initial={{ opacity: 0, x: -42, rotateY: 22 }}
      animate={{ opacity: 1, x: 0, y: shouldFloat ? [0, -10, 0] : 0, rotateY: 8 }}
      transition={{
        opacity: { duration: 0.7 },
        x: SPRING_SPATIAL,
        y: shouldFloat
          ? { repeat: Infinity, duration: 5.2, ease: 'easeInOut' }
          : { duration: reducedMotion ? 0 : 0.25 },
      }}
      className="w-full max-w-[235px]"
    >
      <TiltCard3D
        maxTilt={14}
        className="rounded-2xl border p-4 backdrop-blur-xl shadow-2xl"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 78%, transparent)',
          borderColor: 'rgba(24,184,216,0.35)',
        }}
      >
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>QA Impact</span>
          <ShieldCheck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
        </div>
        <div className="text-2xl font-extrabold tracking-tight">30% → 10%</div>
        <p className="font-mono text-[10px] mt-1" style={{ color: 'var(--muted)' }}>
          Defects reduced · 35+ team
        </p>
      </TiltCard3D>
    </motion.div>

    <motion.div
      initial={{ opacity: 0, x: -32, rotateY: 18 }}
      animate={{ opacity: 1, x: 24, y: shouldFloat ? [0, 9, 0] : 0, rotateY: 12 }}
      transition={{
        opacity: { duration: 0.8, delay: 0.12 },
        x: SPRING_SPATIAL,
        y: shouldFloat
          ? { repeat: Infinity, duration: 6.1, ease: 'easeInOut' }
          : { duration: reducedMotion ? 0 : 0.25 },
      }}
      className="w-full max-w-[225px]"
    >
      <TiltCard3D
        maxTilt={14}
        className="rounded-2xl border p-4 backdrop-blur-xl shadow-2xl"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 78%, transparent)',
          borderColor: 'rgba(139,92,246,0.35)',
        }}
      >
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-violet)' }}>Repairo</span>
          <Layers className="w-4 h-4" style={{ color: 'var(--accent-violet)' }} />
        </div>
        <div className="text-2xl font-extrabold tracking-tight">85 Screens</div>
        <p className="font-mono text-[10px] mt-1" style={{ color: 'var(--muted)' }}>
          2,244+ Figma token bindings
        </p>
      </TiltCard3D>
    </motion.div>
  </div>
));

const HeroRightCards = React.memo<FloatingCardsProps>(({ shouldFloat, reducedMotion }) => (
  <div className="hidden lg:flex lg:col-span-3 flex-col gap-6 items-end">
    <motion.div
      initial={{ opacity: 0, x: 42, rotateY: -22 }}
      animate={{ opacity: 1, x: 0, y: shouldFloat ? [0, 10, 0] : 0, rotateY: -8 }}
      transition={{
        opacity: { duration: 0.7 },
        x: SPRING_SPATIAL,
        y: shouldFloat
          ? { repeat: Infinity, duration: 5.6, ease: 'easeInOut' }
          : { duration: reducedMotion ? 0 : 0.25 },
      }}
      className="w-full max-w-[235px]"
    >
      <TiltCard3D
        maxTilt={14}
        className="rounded-2xl border p-4 backdrop-blur-xl shadow-2xl"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 78%, transparent)',
          borderColor: 'rgba(245,196,81,0.42)',
        }}
      >
        <div className="font-mono text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--accent-gold)' }}>
          Aurakshan · A11y
        </div>
        <div className="text-2xl font-extrabold tracking-tight">98 / 100</div>
        <p className="font-mono text-[10px] mt-1" style={{ color: 'var(--muted)' }}>
          Lighthouse accessibility check
        </p>
      </TiltCard3D>
    </motion.div>

    <motion.div
      initial={{ opacity: 0, x: 32, rotateY: -18 }}
      animate={{ opacity: 1, x: -18, y: shouldFloat ? [0, -8, 0] : 0, rotateY: -12 }}
      transition={{
        opacity: { duration: 0.8, delay: 0.14 },
        x: SPRING_SPATIAL,
        y: shouldFloat
          ? { repeat: Infinity, duration: 4.9, ease: 'easeInOut' }
          : { duration: reducedMotion ? 0 : 0.25 },
      }}
      className="w-full max-w-[225px]"
    >
      <TiltCard3D
        maxTilt={14}
        className="rounded-2xl border p-4 backdrop-blur-xl shadow-2xl"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 78%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="font-mono text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--accent)' }}>
          Portfolio Scope
        </div>
        <div className="text-2xl font-extrabold tracking-tight">6 Projects</div>
        <p className="font-mono text-[10px] mt-1" style={{ color: 'var(--muted)' }}>
          80% UX/UI · 20% Prototype
        </p>
      </TiltCard3D>
    </motion.div>
  </div>
));

export const Hero3D: React.FC = () => {
  const { scrollTo, pushToast, t, webglActive, reducedMotion } = useWalkthrough();
  const [copied, setCopied] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const isHeroActive = useSectionActive(heroRef);
  const shouldFloat = isHeroActive && !reducedMotion;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = PROFILE.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    pushToast('Email copied', PROFILE.email);
    window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      className={`relative z-10 min-h-[108svh] w-full pt-24 pb-10 flex flex-col justify-between overflow-hidden perspective-stage${isHeroActive ? '' : ' section-paused'}`}
    >
      {/* Top Floating Micro Telemetry Row */}
      <div className="max-w-[1440px] w-full mx-auto px-5 md:px-10 flex flex-wrap items-center justify-between gap-3 relative z-20">
        <div
          className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 backdrop-blur-xl"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--surface) 72%, transparent)',
            borderColor: 'var(--border)',
          }}
        >
          <span className="h-2 w-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent)' }} />
          <span className="font-mono text-xs tracking-[0.08em] uppercase font-semibold">
            {t.available} · {PROFILE.location}
          </span>
        </div>

        <span
          className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] uppercase px-3 py-1 rounded-full border backdrop-blur-xl"
          style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
        >
          <Sparkles className="w-3 h-3" style={{ color: 'var(--accent-gold)' }} />
          Product Design · UX Systems
        </span>
      </div>

      {/* Edge-to-Edge Kinetic Type Rows sweeping BEHIND the live 3D Blender Avatar Medallion */}
      <div className="pointer-events-none absolute inset-x-0 top-[26%] sm:top-[22%] flex flex-col gap-3 opacity-[0.16] dark:opacity-[0.22] select-none z-0">
        <div className="kinetic-row-left">
          {ROW_TOP.map((word, idx) => (
            <span
              key={`t-${idx}`}
              className="text-[clamp(3.6rem,9.5vw,9.4rem)] font-extrabold tracking-[-0.04em] leading-none mx-6 whitespace-nowrap"
              style={{
                color: idx % 2 === 0 ? 'var(--fg)' : 'transparent',
                WebkitTextStroke: idx % 2 === 1 ? '1.5px var(--accent)' : undefined,
              }}
            >
              {word} ·
            </span>
          ))}
        </div>

        <div className="kinetic-row-right">
          {ROW_BOTTOM.map((word, idx) => (
            <span
              key={`b-${idx}`}
              className="text-[clamp(3rem,8vw,8rem)] font-extrabold tracking-[-0.04em] leading-none mx-6 whitespace-nowrap"
              style={{
                color: idx % 2 === 1 ? 'var(--accent-violet)' : 'transparent',
                WebkitTextStroke: idx % 2 === 0 ? '1.5px var(--muted)' : undefined,
              }}
            >
              {word} ·
            </span>
          ))}
        </div>
      </div>

      {/* Center Spatial Arena: Orbiting Floating UI Cards framing the live Blender 3D Avatar */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto px-5 md:px-10 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 py-8">
        {/* Left Floating 3D UI Cards */}
        <HeroLeftCards shouldFloat={shouldFloat} reducedMotion={reducedMotion} />

        {/* Center Avatar Medallion — instant 0-KB-WebGL LCP on mobile & desktop first paint; crossfades smoothly when live 3D activates on desktop */}
        <div className="lg:col-span-6 h-[270px] sm:h-[330px] lg:h-[400px] flex items-center justify-center pointer-events-none">
          <div
            className="relative flex items-center justify-center transition-opacity duration-500"
            style={{ opacity: webglActive ? 0 : 1 }}
            aria-hidden={webglActive}
          >
            {/* Outer rotating hairline orbit ring */}
            <div
              className={`absolute w-[238px] h-[238px] sm:w-[292px] sm:h-[292px] rounded-full border border-dashed ${
                reducedMotion ? '' : 'hero-orbit-ring-a'
              }`}
              style={{ borderColor: 'color-mix(in srgb, var(--accent) 55%, transparent)' }}
            />
            {/* Secondary tilted counter-orbit ring */}
            <div
              className={`absolute w-[262px] h-[262px] sm:w-[322px] sm:h-[322px] rounded-full border ${
                reducedMotion ? '' : 'hero-orbit-ring-b'
              }`}
              style={{
                borderColor: 'color-mix(in srgb, var(--accent-violet) 42%, transparent)',
                borderTopColor: 'var(--accent-gold)',
                borderTopWidth: 2,
              }}
            />
            {/* Crisp framed avatar medallion */}
            <div
              className="relative w-[184px] h-[184px] sm:w-[228px] sm:h-[228px] rounded-full p-1.5 shadow-2xl"
              style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-violet), var(--accent-gold))',
              }}
            >
              <img
                src="/assets/vishal-avatar.webp"
                alt="Vishal Rathod illustrated portrait"
                width={228}
                height={228}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full rounded-full object-cover bg-[var(--surface)]"
              />
            </div>
          </div>
        </div>

        {/* Right Floating 3D UI Cards */}
        <HeroRightCards shouldFloat={shouldFloat} reducedMotion={reducedMotion} />
      </div>

      {/* Bottom Anchored 2026 Editorial Headline & CTAs */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto px-5 md:px-10">
        <div
          className="rounded-3xl border p-6 md:p-8 backdrop-blur-md shadow-xl flex flex-col lg:flex-row lg:items-end justify-between gap-6"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 88%, transparent)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="max-w-[660px]">
            <span className="font-mono text-xs font-semibold tracking-[0.12em] uppercase block mb-2" style={{ color: 'var(--accent)' }}>
              {PROFILE.roleTitle} · {PROFILE.ratio}
            </span>
            <h1 className="mb-3">{t.heroHeadline}</h1>
            <p className="text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
              {t.heroTagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <motion.button
              type="button"
              onClick={() => scrollTo('origin')}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SPATIAL}
              className="inline-flex items-center gap-2 rounded-full font-semibold text-sm px-6 py-3.5 shadow-xl min-h-[44px]"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
            >
              {t.walkthroughCta}
              <ArrowDownRight className="w-4 h-4" />
            </motion.button>

            <a
              href={PROFILE.resumeUrl}
              download
              className="inline-flex items-center gap-2 rounded-full border font-mono text-xs font-semibold px-5 py-3.5 hover:border-[var(--accent)] transition-colors"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
            >
              <FileText className="w-4 h-4" />
              {t.resumeCta}
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-full border font-mono text-xs font-semibold px-5 py-3.5 hover:border-[var(--accent)] transition-colors"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              {copied ? t.copied : t.copyEmail}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
