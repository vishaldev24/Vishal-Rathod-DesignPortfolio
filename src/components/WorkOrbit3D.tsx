import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, type MotionStyle } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Pause,
  Play,
  Shield,
  ShoppingBag,
  Sparkles,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { PROJECTS, ProjectRecord } from '../data/portfolio';
import { useWalkthrough } from '../context/WalkthroughContext';
import { SPRING_SPATIAL, TiltCard3D } from './SpatialPrimitives';

type FilterKey = 'all' | 'ux-led' | 'ai-directed';

/** Art-directed rich poster art for every project so curved lens flanking cards look cinematic even without cover photos. */
const PROJECT_ART: Record<
  string,
  {
    bg: string;
    glowA: string;
    glowB: string;
    tag: string;
    motif: React.FC<{ className?: string }>;
  }
> = {
  repairo: {
    bg: 'linear-gradient(155deg, #0D2235 0%, #103A5C 42%, #081523 100%)',
    glowA: 'radial-gradient(circle at 28% 24%, rgba(56,189,248,0.62), transparent 58%)',
    glowB: 'radial-gradient(circle at 78% 82%, rgba(14,165,233,0.45), transparent 52%)',
    tag: '85 SCREENS · DESIGN SYSTEM',
    motif: Wrench,
  },
  aurakshan: {
    bg: 'linear-gradient(155deg, #171533 0%, #2C2667 46%, #0D0C20 100%)',
    glowA: 'radial-gradient(circle at 72% 24%, rgba(129,140,248,0.68), transparent 56%)',
    glowB: 'radial-gradient(circle at 22% 76%, rgba(192,132,252,0.46), transparent 54%)',
    tag: 'DRISHTI · SAFETY SOS',
    motif: Shield,
  },
  tarang: {
    bg: 'linear-gradient(155deg, #2D160B 0%, #6D290F 46%, #140905 100%)',
    glowA: 'radial-gradient(circle at 30% 30%, rgba(255,112,51,0.58), transparent 56%)',
    glowB: 'radial-gradient(circle at 80% 74%, rgba(245,158,11,0.38), transparent 52%)',
    tag: 'CALM SOCIAL · SHIELD',
    motif: Sparkles,
  },
  'fruit-counter': {
    bg: 'linear-gradient(155deg, #2E1A04 0%, #7C3F08 44%, #1A0E03 100%)',
    glowA: 'radial-gradient(circle at 68% 28%, rgba(251,191,36,0.65), transparent 58%)',
    glowB: 'radial-gradient(circle at 26% 78%, rgba(234,88,12,0.48), transparent 55%)',
    tag: '30 INDIAN FRUITS · DEMO',
    motif: Layers,
  },
  meridian: {
    bg: 'linear-gradient(155deg, #072221 0%, #0D4D4A 46%, #051414 100%)',
    glowA: 'radial-gradient(circle at 32% 26%, rgba(45,212,191,0.65), transparent 58%)',
    glowB: 'radial-gradient(circle at 75% 80%, rgba(52,211,153,0.45), transparent 56%)',
    tag: 'FINTECH · 98/94/100/100',
    motif: Wallet,
  },
  crunchystore: {
    bg: 'linear-gradient(155deg, #1E0F2F 0%, #4C1D95 48%, #0E0718 100%)',
    glowA: 'radial-gradient(circle at 28% 28%, rgba(192,132,252,0.66), transparent 58%)',
    glowB: 'radial-gradient(circle at 76% 78%, rgba(236,72,153,0.48), transparent 54%)',
    tag: 'ANIME RETAIL · RESPONSIVE',
    motif: ShoppingBag,
  },
};

const ProjectPosterVisual: React.FC<{
  project: ProjectRecord;
  compact?: boolean;
  showCenterCaption?: boolean;
  inButton?: boolean;
  titleId?: string;
}> = ({ project, compact = false, showCenterCaption = true, inButton = false, titleId }) => {
  const art = PROJECT_ART[project.id] ?? PROJECT_ART.repairo;
  const Motif = art.motif;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project.coverImage]);

  const showPhoto = Boolean(project.coverImage) && !imgFailed;

  return (
    <div
      className="relative w-full h-full min-h-[200px] overflow-hidden select-none"
      style={{ background: art.bg }}
    >
      {showPhoto ? (
        <>
          <img
            src={project.coverImage}
            alt={inButton ? '' : project.title}
            draggable={false}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,12,18,0.08) 0%, rgba(10,12,18,0.08) 46%, rgba(10,12,18,0.68) 72%, rgba(10,12,18,0.92) 100%)',
            }}
          />
        </>
      ) : (
        <>
          {/* Layered studio light fields */}
          <div className="absolute inset-0" style={{ backgroundImage: art.glowA }} />
          <div className="absolute inset-0" style={{ backgroundImage: art.glowB }} />

          {/* Architectural hairline grid overlay */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />

          {/* Sculptural wireframe UI rings + central motif */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="w-[74%] aspect-square rounded-full border border-white/15 flex items-center justify-center"
              style={{ boxShadow: `0 0 80px ${project.accent}35 inset` }}
            >
              <div className="w-[68%] aspect-square rounded-3xl border border-white/25 bg-white/10 backdrop-blur-md flex flex-col items-center justify-center gap-2 shadow-2xl -rotate-6">
                <Motif aria-hidden="true" className={compact ? 'w-9 h-9 text-white/95' : 'w-11 h-11 text-white/95'} />
                {showCenterCaption && (
                  <span
                    aria-hidden={inButton || undefined}
                    className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/75"
                  >
                    {project.index}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Subtle vignette for rich poster depth */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.72) 100%)',
            }}
          />
        </>
      )}

      {/* Minimal poster caption */}
      {showCenterCaption && (
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-col gap-1 text-white">
          <div className="flex items-center justify-between gap-2">
            <span
              aria-hidden={inButton || undefined}
              className="font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-white/85"
            >
              {art.tag}
            </span>
            <span
              aria-hidden={inButton || undefined}
              className="inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/18 backdrop-blur-md border border-white/25"
            >
              {project.timeline}
              {!compact && <ArrowUpRight aria-hidden="true" className="w-3 h-3 opacity-85" />}
            </span>
          </div>
          <div
            id={titleId}
            className={compact ? 'text-base font-bold leading-snug' : 'text-xl font-bold leading-tight'}
          >
            {project.title}
          </div>
          {!compact && (
            <div aria-hidden={inButton || undefined} className="text-xs text-white/80 line-clamp-1">
              {project.subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const WorkOrbit3D: React.FC = () => {
  const { t, isMobile, reducedMotion, theme, setActiveProjectIndex } = useWalkthrough();

  const [filter, setFilter] = useState<FilterKey>('all');
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [focusedOpen, setFocusedOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [autoPaused, setAutoPaused] = useState(false);
  const [extractPulse, setExtractPulse] = useState(0);
  const dragStartX = useRef<number | null>(null);
  const draggedRef = useRef(false);
  const carouselRegionRef = useRef<HTMLDivElement>(null);
  const centerCardRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const shouldRestoreFocusRef = useRef(false);
  const restoreCenterFocusRef = useRef(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const filtered = useMemo(() => {
    if (filter === 'all') return PROJECTS;
    return PROJECTS.filter((p) => p.ownershipType === filter);
  }, [filter]);

  useEffect(() => {
    if (carouselIdx >= filtered.length) setCarouselIdx(0);
  }, [filtered.length, carouselIdx]);

  useEffect(() => {
    const active = filtered[carouselIdx];
    if (!active) return;
    const realIdx = PROJECTS.findIndex((x) => x.id === active.id);
    if (realIdx >= 0) setActiveProjectIndex(realIdx);
  }, [carouselIdx, filtered, setActiveProjectIndex]);

  const step = (dir: number) => {
    const len = filtered.length;
    if (len === 0) return;
    setSlideDir(dir >= 0 ? 1 : -1);
    setCarouselIdx((prev) => (prev + dir + len) % len);
    if (focusedOpen) setExtractPulse((n) => n + 1);
  };

  // Auto-slide every 3 seconds right → left (pauses on hover or keyboard focus within carousel)
  useEffect(() => {
    if (focusedOpen || hovered || focusWithin || autoPaused || reducedMotion || filtered.length <= 1) return;
    const id = window.setInterval(() => {
      setSlideDir(1);
      setCarouselIdx((prev) => (prev + 1) % filtered.length);
    }, 3000);
    return () => clearInterval(id);
  }, [focusedOpen, hovered, focusWithin, autoPaused, reducedMotion, filtered.length]);

  // Lock body scroll on mobile when the extracted Case Study sheet is open + restore on close/unmount
  useEffect(() => {
    if (!focusedOpen || !isMobile) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [focusedOpen, isMobile]);

  // Focus management: focus close button after AnimatePresence mounts the panel, and restore focus to carousel/card after exit
  useEffect(() => {
    if (focusedOpen) {
      shouldRestoreFocusRef.current = true;
      // Poll briefly via rAF so focus works reliably across both instant mobile sheet and AnimatePresence mode="wait" desktop transition
      let cancelled = false;
      let tries = 0;
      const tryFocus = () => {
        if (cancelled) return;
        if (closeBtnRef.current) {
          closeBtnRef.current.focus();
          return;
        }
        if (tries++ < 45) window.setTimeout(tryFocus, 25);
      };
      tryFocus();
      return () => {
        cancelled = true;
      };
    }

    if (shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      let cancelled = false;
      let tries = 0;
      const tryRestore = () => {
        if (cancelled) return;
        const target = centerCardRef.current ?? carouselRegionRef.current;
        if (target) {
          target.focus();
          return;
        }
        if (tries++ < 45) window.setTimeout(tryRestore, 25);
      };
      tryRestore();
      return () => {
        cancelled = true;
      };
    }
  }, [focusedOpen]);

  // Arrow keys, Home/End & Escape support for carousel and drawer (respects e.defaultPrevented so region handler never double-steps!)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const workEl = document.getElementById('work');
      if (!workEl) return;
      const r = workEl.getBoundingClientRect();
      const inView = r.top < window.innerHeight * 0.65 && r.bottom > window.innerHeight * 0.35;
      if (!inView && !focusedOpen) return;
      if (e.key === 'ArrowRight' && !focusedOpen) step(1);
      else if (e.key === 'ArrowLeft' && !focusedOpen) step(-1);
      else if (e.key === 'Home' && !focusedOpen) setCarouselIdx(0);
      else if (e.key === 'End' && !focusedOpen) setCarouselIdx(Math.max(0, filtered.length - 1));
      else if (e.key === 'Escape' && focusedOpen) setFocusedOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const activeItem = filtered[carouselIdx] ?? filtered[0];
  const activeProjectIdRef = useRef<string | undefined>(activeItem?.id);
  activeProjectIdRef.current = activeItem?.id;

  // Restore focus to the newly active center card button after keyboard navigation (supports both popLayout and wait modes)
  useEffect(() => {
    if (!restoreCenterFocusRef.current || focusedOpen || !activeItem) return;
    const target =
      centerCardRef.current?.dataset.projectId === activeItem.id
        ? centerCardRef.current
        : carouselRegionRef.current?.querySelector<HTMLButtonElement>(
            `button[data-project-id="${activeItem.id}"]`
          );
    if (target) {
      restoreCenterFocusRef.current = false;
      centerCardRef.current = target;
      target.focus();
    }
  }, [carouselIdx, activeItem?.id, focusedOpen]);
  const prevIdx = filtered.length > 0 ? (carouselIdx - 1 + filtered.length) % filtered.length : 0;
  const nextIdx = filtered.length > 0 ? (carouselIdx + 1) % filtered.length : 0;
  const prevItem = filtered[prevIdx] ?? activeItem;
  const nextItem = filtered[nextIdx] ?? activeItem;
  const remainingItems = filtered.filter((_, idx) => idx !== carouselIdx);

  const openFocusFor = (idx: number, _triggerEl?: HTMLElement | null) => {
    setCarouselIdx(idx);
    setFocusedOpen(true);
    setExtractPulse((n) => n + 1);
  };

  const studioBg = theme === 'dark' ? '#10131C' : '#F2F4F7';
  const controlBg = theme === 'dark' ? 'rgba(24,29,42,0.88)' : 'rgba(255,255,255,0.94)';

  return (
    <section
      id="work"
      className="relative z-10 w-full py-20 overflow-hidden flex flex-col gap-6"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Hidden SVG definitions for panoramic curved pincushion lens clip paths & liquid jelly gooey filter */}
      <svg
        className="pointer-events-none absolute w-0 h-0 overflow-hidden"
        aria-hidden="true"
        width="0"
        height="0"
      >
        <defs>
          {/* Left flanking lens card: straight rounded inner edge (right), flaring top & bottom dramatically toward viewport left edge */}
          <clipPath id="lens-clip-left" clipPathUnits="objectBoundingBox">
            <path d="M 0,0 C 0.30,0.06 0.42,0.18 0.62,0.19 L 0.90,0.19 C 0.96,0.19 1,0.22 1,0.255 L 1,0.745 C 1,0.78 0.96,0.81 0.90,0.81 L 0.62,0.81 C 0.42,0.82 0.30,0.94 0,1 Z" />
          </clipPath>

          {/* Right flanking lens card: exact mirror (straight rounded inner left edge, flaring toward right viewport edge) */}
          <clipPath id="lens-clip-right" clipPathUnits="objectBoundingBox">
            <path d="M 1,0 C 0.70,0.06 0.58,0.18 0.38,0.19 L 0.10,0.19 C 0.04,0.19 0,0.22 0,0.255 L 0,0.745 C 0,0.78 0.04,0.81 0.10,0.81 L 0.38,0.81 C 0.58,0.82 0.70,0.94 1,1 Z" />
          </clipPath>

          {/* Organic gooey liquid filter used by the jelly extraction bridge */}
          <filter id="liquid-jelly-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Section Header + Filter Tabs (contained to 1440px) */}
      <div className="w-full max-w-[1440px] mx-auto px-5 md:px-10">
        <div
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b pb-5"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="max-w-[640px]">
            <span
              className="font-mono text-xs font-semibold tracking-[0.14em] uppercase block mb-2"
              style={{ color: 'var(--accent)' }}
            >
              {t.projectsEyebrow}
            </span>
            <h2 className="mb-1.5">{t.projectsTitle}</h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              Auto-slides every 3s · Click the sharp center card to extract full case study details.
            </p>
          </div>

          <div
            className="inline-flex self-start lg:self-auto rounded-full border p-1"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            role="tablist"
            aria-label="Filter projects"
          >
            {(
              [
                { id: 'all', label: `${t.filterAll} (${PROJECTS.length})` },
                { id: 'ux-led', label: `${t.filterUx} (${PROJECTS.filter((p) => p.ownershipType === 'ux-led').length})` },
                { id: 'ai-directed', label: `${t.filterAi} (${PROJECTS.filter((p) => p.ownershipType === 'ai-directed').length})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(tab.id);
                    setCarouselIdx(0);
                    setFocusedOpen(false);
                  }}
                  className="relative px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-semibold transition-colors whitespace-nowrap"
                  style={{ color: active ? 'var(--accent-fg)' : 'var(--muted)' }}
                >
                  {active && (
                    <motion.span
                      layoutId="proj-auto-filter"
                      transition={SPRING_SPATIAL}
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mode Switch: Curved Panoramic Lens Carousel  <->  Desktop Liquid-Flow Jelly Extraction Split Focus (Mobile uses scroll-locked sheet below) */}
      <AnimatePresence mode="wait">
        {!focusedOpen || isMobile ? (
          <motion.div
            key="panoramic-lens-carousel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-[1520px] mx-auto px-0 sm:px-5 md:px-8"
          >
            {/* Studio Curved Panoramic Frame (keyboard operable, mirrors reference composition cleanly) */}
            <div
              ref={carouselRegionRef}
              role="region"
              aria-roledescription="carousel"
              aria-label="Featured UX case studies carousel"
              tabIndex={0}
              onFocus={() => setFocusWithin(true)}
              onBlur={(e) => {
                if (restoreCenterFocusRef.current) return;
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setFocusWithin(false);
                }
              }}
              onKeyDown={(e) => {
                const isCenterFocused =
                  document.activeElement === centerCardRef.current ||
                  (document.activeElement instanceof HTMLButtonElement &&
                    Boolean(document.activeElement.dataset.projectId));
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  if (isCenterFocused && filtered.length > 1) restoreCenterFocusRef.current = true;
                  step(1);
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  if (isCenterFocused && filtered.length > 1) restoreCenterFocusRef.current = true;
                  step(-1);
                } else if (e.key === 'Home') {
                  e.preventDefault();
                  if (isCenterFocused && carouselIdx !== 0) restoreCenterFocusRef.current = true;
                  setCarouselIdx(0);
                } else if (e.key === 'End') {
                  e.preventDefault();
                  const lastIdx = Math.max(0, filtered.length - 1);
                  if (isCenterFocused && carouselIdx !== lastIdx) restoreCenterFocusRef.current = true;
                  setCarouselIdx(lastIdx);
                } else if (e.key === 'Enter' || e.key === ' ') {
                  if (e.target === e.currentTarget) {
                    e.preventDefault();
                    openFocusFor(carouselIdx, centerCardRef.current);
                  }
                }
              }}
              className="relative w-full h-[500px] sm:h-[580px] lg:h-[620px] sm:rounded-[28px] border-y sm:border overflow-hidden flex flex-col justify-between select-none touch-pan-y cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              style={{
                backgroundColor: studioBg,
                borderColor: 'var(--border)',
                boxShadow:
                  theme === 'dark'
                    ? '0 30px 70px -25px rgba(0,0,0,0.65)'
                    : '0 26px 60px -26px rgba(14,17,23,0.12)',
              }}
              onPointerDown={(e) => {
                dragStartX.current = e.clientX;
                draggedRef.current = false;
              }}
              onPointerMove={(e) => {
                if (dragStartX.current !== null && Math.abs(e.clientX - dragStartX.current) > 12) {
                  draggedRef.current = true;
                }
              }}
              onPointerUp={(e) => {
                if (dragStartX.current === null) return;
                const dx = e.clientX - dragStartX.current;
                if (dx > 45) step(-1);
                else if (dx < -45) step(1);
                dragStartX.current = null;
              }}
              onPointerCancel={() => {
                dragStartX.current = null;
              }}
            >
              {/* Soft subtle ambient glow tinted by active project behind the center card */}
              <div
                className="pointer-events-none absolute inset-0 transition-all duration-700"
                style={{
                  background:
                    theme === 'dark'
                      ? `radial-gradient(ellipse 46% 52% at 50% 48%, ${activeItem.accent}22, transparent 70%)`
                      : `radial-gradient(ellipse 46% 52% at 50% 48%, ${activeItem.accent}18, transparent 70%)`,
                }}
              />

              {/* Three-Card Curved Panoramic Lens Stage */}
              <div className="relative flex-1 w-full flex items-center justify-center overflow-hidden">
                {/* LEFT FLANKING CURVED LENS CARD */}
                {filtered.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Previous project: ${prevItem.title}`}
                    onClick={() => {
                      if (!draggedRef.current) step(-1);
                    }}
                    className="group absolute left-0 top-1/2 -translate-y-1/2 z-10 h-[92%] sm:h-[96%] w-[24vw] sm:w-[27vw] lg:w-[28vw] max-w-[430px] -ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 cursor-pointer"
                  >
                    <div
                      aria-hidden="true"
                      className="relative w-full h-full"
                      style={{
                        clipPath: 'url(#lens-clip-left)',
                        WebkitClipPath: 'url(#lens-clip-left)',
                      }}
                    >
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.div
                          key={`lens-l-${prevItem.id}`}
                          initial={{ opacity: 0, x: slideDir * 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: slideDir * -20 }}
                          transition={{ duration: isMobile ? 0.36 : 0.48, ease: [0.22, 1, 0.36, 1] }}
                          className="relative w-full h-full will-change-transform"
                        >
                          <div className="w-full h-full scale-[1.06]" style={{ filter: isMobile ? 'blur(2.4px)' : 'blur(3.2px)' }}>
                            <ProjectPosterVisual project={prevItem} compact showCenterCaption={false} inButton />
                          </div>
                          <div
                            className="absolute inset-0 scale-[1.08] lens-blur-mask-left"
                            style={{ filter: isMobile ? 'blur(7px)' : 'blur(12px) saturate(1.08)' }}
                          >
                            <ProjectPosterVisual project={prevItem} compact showCenterCaption={false} inButton />
                          </div>
                          <div className="absolute inset-0 lens-vignette-left transition-opacity duration-300 group-hover:opacity-65" />
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </button>
                )}

                {/* CENTER FLAT, SHARP, UPRIGHT HERO CARD — silky direction-aware GPU slide */}
                <div className="relative z-20 flex flex-col items-center">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.button
                      ref={(el) => {
                        if (el) {
                          if (el.dataset.projectId === activeProjectIdRef.current) {
                            centerCardRef.current = el;
                            if (restoreCenterFocusRef.current && !focusedOpen) {
                              restoreCenterFocusRef.current = false;
                              el.focus();
                            }
                          }
                        } else if (
                          centerCardRef.current &&
                          (!centerCardRef.current.isConnected ||
                            centerCardRef.current.dataset.projectId !== activeProjectIdRef.current)
                        ) {
                          centerCardRef.current = null;
                        }
                      }}
                      key={`lens-center-${activeItem.id}`}
                      data-project-id={activeItem.id}
                      type="button"
                      onFocus={(e) => {
                        if (e.currentTarget.dataset.projectId !== activeProjectIdRef.current) {
                          restoreCenterFocusRef.current = true;
                        }
                      }}
                      onClick={(e) => {
                        if (!draggedRef.current) openFocusFor(carouselIdx, e.currentTarget);
                      }}
                      initial={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.94, x: slideDir * (isMobile ? 84 : 68) }
                      }
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.94, x: slideDir * (isMobile ? -84 : -68) }
                      }
                      whileHover={reducedMotion ? undefined : { scale: 1.022, y: -4 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{
                        duration: isMobile ? 0.38 : 0.44,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="group relative w-[min(278px,66vw)] sm:w-[300px] lg:w-[328px] h-[356px] sm:h-[400px] lg:h-[430px] rounded-[20px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 text-left will-change-transform"
                    >
                      <div
                        className="relative w-full h-full rounded-[20px] overflow-hidden"
                        style={{
                          boxShadow:
                            theme === 'dark'
                              ? `0 28px 65px -16px rgba(0,0,0,0.75), 0 0 0 1px ${activeItem.accent}55`
                              : `0 26px 56px -18px rgba(14,17,23,0.28), 0 0 0 1px rgba(14,17,23,0.08)`,
                        }}
                      >
                        <ProjectPosterVisual
                          project={activeItem}
                          inButton
                          titleId={`carousel-center-title-${activeItem.id}`}
                        />
                        <span className="sr-only">
                          {' — inspect case study'}
                        </span>

                        {/* Subtle top specular glass rim */}
                        <div
                          className="pointer-events-none absolute inset-0 rounded-[20px]"
                          style={{ boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.34)' }}
                        />
                      </div>
                    </motion.button>
                  </AnimatePresence>
                </div>

                {/* RIGHT FLANKING CURVED LENS CARD */}
                {filtered.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Next project: ${nextItem.title}`}
                    onClick={() => {
                      if (!draggedRef.current) step(1);
                    }}
                    className="group absolute right-0 top-1/2 -translate-y-1/2 z-10 h-[92%] sm:h-[96%] w-[24vw] sm:w-[27vw] lg:w-[28vw] max-w-[430px] -mr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 cursor-pointer"
                  >
                    <div
                      aria-hidden="true"
                      className="relative w-full h-full"
                      style={{
                        clipPath: 'url(#lens-clip-right)',
                        WebkitClipPath: 'url(#lens-clip-right)',
                      }}
                    >
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.div
                          key={`lens-r-${nextItem.id}`}
                          initial={{ opacity: 0, x: slideDir * 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: slideDir * -20 }}
                          transition={{ duration: isMobile ? 0.36 : 0.48, ease: [0.22, 1, 0.36, 1] }}
                          className="relative w-full h-full will-change-transform"
                        >
                          <div className="w-full h-full scale-[1.06]" style={{ filter: isMobile ? 'blur(2.4px)' : 'blur(3.2px)' }}>
                            <ProjectPosterVisual project={nextItem} compact showCenterCaption={false} inButton />
                          </div>
                          <div
                            className="absolute inset-0 scale-[1.08] lens-blur-mask-right"
                            style={{ filter: isMobile ? 'blur(7px)' : 'blur(12px) saturate(1.08)' }}
                          >
                            <ProjectPosterVisual project={nextItem} compact showCenterCaption={false} inButton />
                          </div>
                          <div className="absolute inset-0 lens-vignette-right transition-opacity duration-300 group-hover:opacity-65" />
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </button>
                )}
              </div>

              {/* Minimal Bottom Studio Controls (matches reference on sm+: <  TITLE  >   and corner  || ; clean non-overlapping row on mobile) */}
              <div className="relative z-30 w-full px-4 sm:px-8 pb-5 sm:pb-6 pt-1 flex items-center justify-center">
                <div className="flex items-center justify-between gap-2.5 sm:gap-12 w-full sm:max-w-[380px]">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.08 }}
                    onClick={() => step(-1)}
                    aria-label="Previous project"
                    className="h-9 w-9 sm:h-10 sm:w-10 rounded-full border flex items-center justify-center shadow-sm transition-colors hover:border-[var(--accent)] shrink-0"
                    style={{ backgroundColor: controlBg, borderColor: 'var(--border)', color: 'var(--fg)' }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </motion.button>

                  <div className="flex-1 min-w-0 text-center overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.button
                        key={`title-${activeItem.id}`}
                        type="button"
                        onClick={() => openFocusFor(carouselIdx)}
                        initial={{ opacity: 0, y: 7 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -7 }}
                        transition={{ duration: 0.16 }}
                        className="text-[11px] sm:text-[13px] font-bold tracking-[0.16em] sm:tracking-[0.18em] uppercase hover:text-[var(--accent)] transition-colors truncate max-w-full block mx-auto"
                        style={{ color: 'var(--fg)' }}
                      >
                        {activeItem.title}
                      </motion.button>
                    </AnimatePresence>
                    <div className="font-mono text-[10px] tracking-[0.14em] mt-0.5" style={{ color: 'var(--muted)' }}>
                      {String(carouselIdx + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.08 }}
                    onClick={() => step(1)}
                    aria-label="Next project"
                    className="h-9 w-9 sm:h-10 sm:w-10 rounded-full border flex items-center justify-center shadow-sm transition-colors hover:border-[var(--accent)] shrink-0"
                    style={{ backgroundColor: controlBg, borderColor: 'var(--border)', color: 'var(--fg)' }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </motion.button>

                  {/* Inline pause button on narrow mobile screens so it never overlaps '>' */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setAutoPaused((p) => !p)}
                    aria-label={autoPaused ? 'Resume 3s auto slide' : 'Pause 3s auto slide'}
                    className="sm:hidden relative h-9 w-9 rounded-full border flex items-center justify-center shadow-sm transition-colors hover:border-[var(--accent)] shrink-0"
                    style={{ backgroundColor: controlBg, borderColor: 'var(--border)', color: 'var(--fg)' }}
                  >
                    {!autoPaused && !hovered && !focusWithin && !reducedMotion && (
                      <svg
                        key={`ring-m-${carouselIdx}-${filter}`}
                        className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                        viewBox="0 0 36 36"
                        aria-hidden="true"
                      >
                        <circle
                          cx="18"
                          cy="18"
                          r="16"
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="1.6"
                          strokeDasharray="100.5"
                          className="lens-progress-ring"
                        />
                      </svg>
                    )}
                    {autoPaused ? <Play className="w-3.5 h-3.5 relative z-10" /> : <Pause className="w-3.5 h-3.5 relative z-10" />}
                  </motion.button>
                </div>

                {/* Corner Pause/Play circle on sm+ (matches reference placement cleanly) */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.08 }}
                  onClick={() => setAutoPaused((p) => !p)}
                  aria-label={autoPaused ? 'Resume 3s auto slide' : 'Pause 3s auto slide'}
                  className="hidden sm:flex absolute right-7 bottom-6 h-10 w-10 rounded-full border items-center justify-center shadow-sm transition-colors hover:border-[var(--accent)]"
                  style={{ backgroundColor: controlBg, borderColor: 'var(--border)', color: 'var(--fg)' }}
                >
                  {!autoPaused && !hovered && !focusWithin && !reducedMotion && (
                    <svg
                      key={`ring-${carouselIdx}-${filter}`}
                      className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                      viewBox="0 0 36 36"
                      aria-hidden="true"
                    >
                      <circle
                        cx="18"
                        cy="18"
                        r="16"
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="1.6"
                        strokeDasharray="100.5"
                        className="lens-progress-ring"
                      />
                    </svg>
                  )}
                  {autoPaused ? <Play className="w-3.5 h-3.5 relative z-10" /> : <Pause className="w-3.5 h-3.5 relative z-10" />}
                </motion.button>
              </div>
            </div>

            {/* Subtle minimal hint underneath frame */}
            <p className="text-center font-mono text-[11px] mt-3 px-4" style={{ color: 'var(--muted)' }}>
              Click center card for liquid details · Click side curves or swipe · Keyboard ← / →
            </p>
          </motion.div>
        ) : (
          /* Liquid-Flow Jelly Extraction View: Card glides LEFT, Jelly-Morph Details pour out RIGHT, Liquid-Glass Pills BELOW */
          activeItem && (
            <motion.div
              key="liquid-jelly-focus"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="w-full max-w-[1440px] mx-auto px-5 md:px-10 flex flex-col gap-6"
            >
              <div className="relative flex flex-col lg:flex-row items-stretch lg:items-center gap-6 lg:gap-0">
                {/* LEFT: Card glides from center → left with playful elastic jelly squash-and-stretch */}
                <motion.div
                  key={`jelly-card-${activeItem.id}`}
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0.25,
                          x: isMobile ? 0 : 185,
                          scaleX: 0.92,
                          scaleY: 1.07,
                          rotate: 2.2,
                        }
                  }
                  animate={{
                    opacity: 1,
                    x: 0,
                    scaleX: 1,
                    scaleY: 1,
                    rotate: 0,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 185,
                    damping: 15,
                    mass: 0.92,
                  }}
                  className="relative z-20 w-full lg:w-[37%] shrink-0"
                >
                  <TiltCard3D
                    maxTilt={6}
                    className="rounded-[26px] border overflow-hidden shadow-2xl flex flex-col h-full"
                    style={{
                      backgroundColor: 'var(--surface-elevated)',
                      borderColor: `${activeItem.accent}77`,
                      boxShadow: `0 26px 58px -16px ${activeItem.accent}42, 0 0 0 1px ${activeItem.accent}33`,
                    }}
                  >
                    <div className="relative h-64 sm:h-72 min-h-[240px] aspect-[4/3] sm:aspect-auto w-full overflow-hidden">
                      <ProjectPosterVisual project={activeItem} />
                    </div>

                    <div className="p-6 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: activeItem.accent }}>
                          {activeItem.category}
                        </span>
                        <span className="font-mono text-[11px]" style={{ color: 'var(--muted)' }}>
                          {activeItem.screenStat}
                        </span>
                      </div>
                      <h3 className="text-3xl leading-tight">{activeItem.title}</h3>
                      <p className="text-sm font-medium" style={{ color: 'var(--muted)' }}>
                        {activeItem.subtitle}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2">
                        {activeItem.skills.map((sk) => (
                          <span
                            key={sk}
                            className="text-xs font-medium px-2.5 py-1 rounded-lg border"
                            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  </TiltCard3D>
                </motion.div>

                {/* DESKTOP LIQUID GOOEY JELLY EXTRACTION BRIDGE */}
                <div
                  className="hidden lg:flex relative z-30 w-[52px] -mx-1 shrink-0 items-center justify-center self-stretch pointer-events-none"
                  aria-hidden="true"
                >
                  <svg
                    key={`goo-bridge-${activeItem.id}-${extractPulse}`}
                    viewBox="0 0 64 260"
                    className="w-full h-[240px] overflow-visible"
                    style={{ filter: reducedMotion ? undefined : 'url(#liquid-jelly-goo)' }}
                  >
                    {/* Left meniscus anchor hugging the card's right edge */}
                    <circle cx="0" cy="130" r="24" fill={activeItem.accent} fillOpacity="0.62" />
                    {/* Sculpted pinched elastic jelly neck flowing left → right */}
                    <motion.path
                      d="M -6,86 C 14,96 22,114 32,114 C 42,114 50,96 70,86 L 70,174 C 50,164 42,146 32,146 C 22,146 14,164 -6,174 Z"
                      fill={activeItem.accent}
                      fillOpacity="0.54"
                      initial={reducedMotion ? undefined : { scaleX: 0.16, scaleY: 1.28, opacity: 0.96 }}
                      animate={{
                        scaleX: [0.16, 1.22, 0.94, 1],
                        scaleY: [1.28, 0.78, 1.08, 1],
                        opacity: [0.96, 0.78, 0.58, 0.54],
                      }}
                      transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transformOrigin: 'left center' }}
                    />
                    {/* Glossy specular liquid highlight inside the jelly waist */}
                    <path
                      d="M 4,108 Q 32,123 60,108"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.58"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    {/* Traveling liquid droplet beads squeezing into details panel */}
                    {!reducedMotion && (
                      <>
                        <motion.circle
                          cx="10"
                          cy="116"
                          r="10"
                          fill={activeItem.accent}
                          fillOpacity="0.88"
                          initial={{ cx: 0, r: 15, opacity: 1 }}
                          animate={{ cx: 66, r: 5, opacity: 0 }}
                          transition={{ duration: 0.68, ease: [0.34, 1.56, 0.64, 1] }}
                        />
                        <motion.circle
                          cx="14"
                          cy="148"
                          r="9"
                          fill={activeItem.accent}
                          fillOpacity="0.78"
                          initial={{ cx: 2, r: 13, opacity: 0.95 }}
                          animate={{ cx: 64, r: 4, opacity: 0 }}
                          transition={{ duration: 0.84, delay: 0.06, ease: [0.34, 1.56, 0.64, 1] }}
                        />
                      </>
                    )}
                    {/* Right meniscus kissing the details panel */}
                    <circle cx="64" cy="130" r="22" fill={activeItem.accent} fillOpacity="0.56" />
                  </svg>
                </div>

                {/* RIGHT: Details Panel Poured Out Like Liquid Flow Jelly */}
                <motion.div
                  key={`jelly-panel-${activeItem.id}-${extractPulse}`}
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          scaleX: 0.14,
                          scaleY: 0.72,
                          x: isMobile ? 0 : -68,
                          borderRadius: '72px 120px 120px 72px',
                        }
                  }
                  animate={
                    reducedMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          scaleX: [0.14, 1.04, 0.985, 1],
                          scaleY: [0.72, 0.94, 1.022, 1],
                          x: 0,
                          borderRadius: ['72px', '38px 28px 28px 38px', '28px'],
                        }
                  }
                  transition={{
                    duration: 0.72,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    transformOrigin: isMobile ? 'top center' : 'left center',
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: `${activeItem.accent}55`,
                    boxShadow: `0 22px 54px -18px ${activeItem.accent}30, inset 0 1.5px 0 rgba(255,255,255,0.65)`,
                  }}
                  className="relative flex-1 rounded-[28px] border p-6 md:p-8 flex flex-col gap-5 overflow-hidden"
                >
                  {/* Glossy liquid sheen sweep passing right after jelly expands */}
                  {!reducedMotion && (
                    <div
                      key={`sheen-${activeItem.id}-${extractPulse}`}
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 jelly-sheen"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${activeItem.accent}24, rgba(255,255,255,0.45), transparent)`,
                      }}
                    />
                  )}

                  {/* Subtle top-left liquid accent tint */}
                  <div
                    className="pointer-events-none absolute -top-20 -left-20 w-56 h-56 rounded-full blur-3xl opacity-25"
                    style={{ backgroundColor: activeItem.accent }}
                  />

                  <motion.div
                    initial={reducedMotion ? undefined : { opacity: 0, x: -12, filter: 'blur(5px)' }}
                    animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                    transition={{ delay: 0.16, duration: 0.42, ease: 'easeOut' }}
                    className="relative z-10 flex flex-col gap-5"
                  >
                    <div
                      className="flex items-start justify-between gap-4 border-b pb-4"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <div>
                        <span
                          className="font-mono text-xs font-semibold uppercase tracking-wider"
                          style={{ color: activeItem.accent }}
                        >
                          {activeItem.ownershipLabel} · {activeItem.timeline}
                        </span>
                        <h3 className="mt-1">{activeItem.role}</h3>
                      </div>
                      <button
                        ref={closeBtnRef}
                        type="button"
                        onClick={() => setFocusedOpen(false)}
                        aria-label="Back to carousel"
                        className="h-10 w-10 rounded-full border flex items-center justify-center shrink-0 hover:border-[var(--accent)] transition-colors"
                        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-[15px] leading-relaxed" style={{ color: 'var(--fg)' }}>
                      {activeItem.summary}
                    </p>

                    {/* Principal-Level Case Study Framing: Context · Tradeoffs · Craft · Measurable Impact */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm leading-relaxed">
                      <div
                        className="rounded-2xl border p-3.5"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                      >
                        <strong className="font-mono text-[11px] font-bold uppercase tracking-wider block mb-1" style={{ color: 'var(--accent)' }}>
                          01 · Context
                        </strong>
                        <span>{activeItem.context}</span>
                      </div>
                      <div
                        className="rounded-2xl border p-3.5"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                      >
                        <strong className="font-mono text-[11px] font-bold uppercase tracking-wider block mb-1" style={{ color: 'var(--accent-violet)' }}>
                          02 · Tradeoffs
                        </strong>
                        <span>{activeItem.tradeoffs}</span>
                      </div>
                      <div
                        className="rounded-2xl border p-3.5"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                      >
                        <strong className="font-mono text-[11px] font-bold uppercase tracking-wider block mb-1" style={{ color: 'var(--accent-gold)' }}>
                          03 · Craft
                        </strong>
                        <span>{activeItem.craft}</span>
                      </div>
                      <div
                        className="rounded-2xl border p-3.5"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                      >
                        <strong className="font-mono text-[11px] font-bold uppercase tracking-wider block mb-1" style={{ color: 'var(--accent-success)' }}>
                          04 · Impact
                        </strong>
                        <span>{activeItem.impact}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {activeItem.caseStudyUrl && (
                        <a
                          href={activeItem.caseStudyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 min-h-[42px] rounded-full px-5 py-2.5 text-xs font-semibold shadow-md hover:opacity-95 transition-opacity"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                        >
                          Case Study <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {activeItem.prototypeUrl && (
                        <a
                          href={activeItem.prototypeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-xs font-semibold hover:border-[var(--accent)] transition-colors"
                          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
                        >
                          Prototype <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {activeItem.githubUrl && (
                        <a
                          href={activeItem.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-xs font-semibold hover:border-[var(--accent)] transition-colors"
                          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
                        >
                          GitHub <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setFocusedOpen(false)}
                        className="ml-auto text-xs font-mono underline underline-offset-4 hover:text-[var(--accent)] transition-colors"
                        style={{ color: 'var(--muted)' }}
                      >
                        Back to carousel (Esc)
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              </div>

              {/* Liquid-Glass Pill Rectangle Buttons Below (All Remaining Projects) */}
              <div
                className="relative rounded-[26px] p-4 sm:p-5 border overflow-hidden"
                style={{
                  borderColor: 'var(--border)',
                  background:
                    theme === 'dark'
                      ? 'linear-gradient(125deg, rgba(34,200,232,0.08), rgba(167,139,250,0.06), rgba(18,22,32,0.55))'
                      : 'linear-gradient(125deg, rgba(56,189,248,0.12), rgba(129,140,248,0.10), rgba(248,250,252,0.75))',
                }}
              >
                <span
                  className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] block mb-3"
                  style={{ color: 'var(--muted)' }}
                >
                  Other projects · click to extract
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {remainingItems.map((proj) => {
                    const targetIdx = filtered.findIndex((x) => x.id === proj.id);
                    return (
                      <motion.button
                        key={proj.id}
                        type="button"
                        whileHover={reducedMotion ? undefined : { y: -4, scale: 1.035 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                        onClick={() => openFocusFor(targetIdx)}
                        className="liquid-glass-pill group inline-flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-left cursor-pointer"
                        style={
                          {
                            '--pill-accent': `${proj.accent}99`,
                            '--pill-glow': `${proj.accent}42`,
                          } as MotionStyle
                        }
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0 shadow-sm"
                          style={{
                            backgroundColor: proj.accent,
                            boxShadow: `0 0 10px ${proj.accent}88`,
                          }}
                        />
                        <span className="font-mono text-[11px] font-semibold" style={{ color: 'var(--muted)' }}>
                          {proj.index}
                        </span>
                        <span className="text-xs sm:text-[13px] font-bold whitespace-nowrap" style={{ color: 'var(--fg)' }}>
                          {proj.title}
                        </span>
                        <span
                          className="hidden sm:inline font-mono text-[10px] opacity-65 whitespace-nowrap"
                          style={{ color: 'var(--muted)' }}
                        >
                          · {proj.timeline}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-45 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )
        )}
      </AnimatePresence>

      {/* Mobile Full-Screen Scroll-Locked Case Study Sheet (native web-app UX with non-collapsing cover image & focus lock) */}
      {mounted &&
        isMobile &&
        createPortal(
          <AnimatePresence>
            {focusedOpen && activeItem && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[360] bg-black/60 backdrop-blur-sm flex flex-col justify-end"
                role="dialog"
                aria-modal="true"
                aria-label={`${activeItem.title} case study`}
                onClick={(e) => {
                  if (e.target === e.currentTarget) setFocusedOpen(false);
                }}
              >
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                  className="w-full max-h-[92svh] overflow-y-auto rounded-t-[28px] border-t shadow-2xl flex flex-col"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    paddingBottom: 'calc(1.25rem + var(--safe-bottom))',
                  }}
                >
                  {/* Sticky mobile drag handle + close header */}
                  <div
                    className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 border-b backdrop-blur-xl"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <span className="font-mono text-xs font-bold uppercase tracking-wider truncate pr-3" style={{ color: activeItem.accent }}>
                      {activeItem.index} · {activeItem.title}
                    </span>
                    <button
                      ref={closeBtnRef}
                      type="button"
                      onClick={() => setFocusedOpen(false)}
                      aria-label="Close case study"
                      className="h-10 w-10 rounded-full border flex items-center justify-center shrink-0"
                      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Non-collapsing cover visual */}
                  <div className="relative w-full h-56 min-h-[220px] shrink-0 overflow-hidden">
                    <ProjectPosterVisual project={activeItem} />
                  </div>

                  <div className="p-5 flex flex-col gap-4">
                    <div>
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: activeItem.accent }}>
                        {activeItem.ownershipLabel} · {activeItem.timeline}
                      </span>
                      <h3 className="text-2xl mt-1">{activeItem.title}</h3>
                      <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
                        {activeItem.summary}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 text-sm leading-relaxed">
                      <div className="rounded-2xl border p-3.5" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                        <strong className="font-mono text-[11px] font-bold uppercase tracking-wider block mb-1" style={{ color: 'var(--accent)' }}>01 · Context</strong>
                        <span>{activeItem.context}</span>
                      </div>
                      <div className="rounded-2xl border p-3.5" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                        <strong className="font-mono text-[11px] font-bold uppercase tracking-wider block mb-1" style={{ color: 'var(--accent-violet)' }}>02 · Tradeoffs</strong>
                        <span>{activeItem.tradeoffs}</span>
                      </div>
                      <div className="rounded-2xl border p-3.5" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                        <strong className="font-mono text-[11px] font-bold uppercase tracking-wider block mb-1" style={{ color: 'var(--accent-gold)' }}>03 · Craft</strong>
                        <span>{activeItem.craft}</span>
                      </div>
                      <div className="rounded-2xl border p-3.5" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                        <strong className="font-mono text-[11px] font-bold uppercase tracking-wider block mb-1" style={{ color: 'var(--accent-success)' }}>04 · Impact</strong>
                        <span>{activeItem.impact}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2.5 pt-1">
                      {activeItem.caseStudyUrl && (
                        <a href={activeItem.caseStudyUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[44px] rounded-full px-5 py-2.5 text-xs font-semibold" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}>
                          Case Study <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {activeItem.prototypeUrl && (
                        <a href={activeItem.prototypeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[44px] rounded-full border px-5 py-2.5 text-xs font-semibold" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}>
                          Prototype <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {activeItem.githubUrl && (
                        <a href={activeItem.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[44px] rounded-full border px-5 py-2.5 text-xs font-semibold" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}>
                          GitHub <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    <div className="pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider block mb-2" style={{ color: 'var(--muted)' }}>
                        Other projects
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {remainingItems.map((proj) => {
                          const targetIdx = filtered.findIndex((x) => x.id === proj.id);
                          return (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => openFocusFor(targetIdx)}
                              className="liquid-glass-pill inline-flex items-center gap-2 min-h-[40px] rounded-2xl px-3.5 py-2 text-xs font-bold"
                            >
                              <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: proj.accent }} />
                              <span>{proj.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
