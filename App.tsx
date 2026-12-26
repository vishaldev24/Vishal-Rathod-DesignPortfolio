import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  Github,
  Linkedin,
  Mail,
  Phone,
  Copy,
  Check,
  Orbit,
  ExternalLink,
  RotateCcw,
  Sun,
  Moon,
} from 'lucide-react';
import { StudioProvider, useStudio } from './context/StudioContext';
import {
  CINEMA_CHAPTERS,
  HONEST_SKILLS,
  ORIGIN_CHAPTERS,
  PORTFOLIO_PROFILE,
  PROJECTS,
  type StudioProject,
} from './data/portfolioData';
import ResumeModal from './components/ResumeModal';
import ProjectModal from './components/ProjectModal';

const CinemaStage3D = lazy(() => import('./components/CinemaStage3D'));

const TOTAL_CHAPTERS = CINEMA_CHAPTERS.length;

const CinemaPortfolio: React.FC = () => {
  const { isDark, toggleTheme, setIsResumeOpen, a11y } = useStudio();

  const [chapter, setChapter] = useState(0);
  const [revealProgress, setRevealProgress] = useState(0.08);
  const [freeOrbitMode, setFreeOrbitMode] = useState(false);
  const [freeOrbitYaw, setFreeOrbitYaw] = useState(0);
  const [freeOrbitPitch, setFreeOrbitPitch] = useState(0);
  const [selectedProjectIdx, setSelectedProjectIdx] = useState(0);
  const [activeOriginIdx, setActiveOriginIdx] = useState(1);
  const [inspectedProject, setInspectedProject] = useState<StudioProject | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const wheelLockRef = useRef(0);
  const dragStateRef = useRef<{ active: boolean; x: number; y: number; startReveal: number }>({
    active: false,
    x: 0,
    y: 0,
    startReveal: 0,
  });

  const goToChapter = useCallback((nextIdx: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_CHAPTERS - 1, nextIdx));
    setChapter(clamped);
    if (clamped > 0) setRevealProgress(1);
    setFreeOrbitYaw(0);
    setFreeOrbitPitch(0);
    setFreeOrbitMode(false);
  }, []);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (inspectedProject || freeOrbitMode) return;
      const now = Date.now();
      if (now - wheelLockRef.current < 680) return;
      if (Math.abs(e.deltaY) < 28) return;

      wheelLockRef.current = now;
      if (e.deltaY > 0) {
        if (chapter === 0 && revealProgress < 0.85) {
          setRevealProgress(1);
        } else {
          goToChapter(chapter + 1);
        }
      } else {
        goToChapter(chapter - 1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [chapter, revealProgress, inspectedProject, freeOrbitMode, goToChapter]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (inspectedProject) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (chapter === 2 && e.key === 'ArrowRight') {
          setSelectedProjectIdx((p) => (p + 1) % PROJECTS.length);
        } else {
          goToChapter(chapter + 1);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (chapter === 2 && e.key === 'ArrowLeft') {
          setSelectedProjectIdx((p) => (p - 1 + PROJECTS.length) % PROJECTS.length);
        } else {
          goToChapter(chapter - 1);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chapter, inspectedProject, goToChapter]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, [role="dialog"]')) return;
    dragStateRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      startReveal: revealProgress,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.x;
    const dy = e.clientY - dragStateRef.current.y;

    if (freeOrbitMode) {
      setFreeOrbitYaw((prev) => prev - dx * 0.008);
      setFreeOrbitPitch((prev) => Math.max(-0.35, Math.min(0.65, prev + dy * 0.006)));
      dragStateRef.current.x = e.clientX;
      dragStateRef.current.y = e.clientY;
    } else if (chapter === 0 && revealProgress < 0.99) {
      const next = Math.max(0.05, Math.min(1, dragStateRef.current.startReveal + dx / 260));
      setRevealProgress(next);
    } else if (chapter === 2 && Math.abs(dx) > 55) {
      setSelectedProjectIdx((prev) =>
        dx > 0 ? (prev - 1 + PROJECTS.length) % PROJECTS.length : (prev + 1) % PROJECTS.length
      );
      dragStateRef.current.x = e.clientX;
    }
  };

  const handlePointerUp = () => {
    if (dragStateRef.current.active && chapter === 0 && revealProgress > 0.55) {
      setRevealProgress(1);
    }
    dragStateRef.current.active = false;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const activeProject = PROJECTS[selectedProjectIdx] ?? PROJECTS[0];
  const activeOrigin = ORIGIN_CHAPTERS[activeOriginIdx] ?? ORIGIN_CHAPTERS[1];

  return (
    <MotionConfig reducedMotion={a11y.reducedMotion ? 'always' : 'user'}>
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative w-screen h-[100dvh] overflow-hidden bg-[#EFECE6] dark:bg-[#050507] text-charcoal-950 dark:text-white transition-colors duration-500 select-none ${
          freeOrbitMode
            ? 'cursor-grab active:cursor-grabbing'
            : chapter === 0 && revealProgress < 0.98
            ? 'cursor-ew-resize'
            : 'cursor-default'
        }`}
      >
        <Suspense
          fallback={
            <div className="fixed inset-0 bg-[#EFECE6] dark:bg-[#050507] flex items-center justify-center font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">
              Loading 3D Stage...
            </div>
          }
        >
          <CinemaStage3D
            isDark={isDark}
            chapter={chapter}
            revealProgress={revealProgress}
            freeOrbitYaw={freeOrbitYaw}
            freeOrbitPitch={freeOrbitPitch}
            selectedProjectIdx={selectedProjectIdx}
            onSelectProject={setSelectedProjectIdx}
            onInspectProject={setInspectedProject}
          />
        </Suspense>

        <ResumeModal />
        <ProjectModal project={inspectedProject} onClose={() => setInspectedProject(null)} />

        {/* TOP MINIMALIST CINEMA BAR */}
        <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-7 pt-4 sm:pt-5 flex items-center justify-between gap-3 pointer-events-none">
          <button
            type="button"
            onClick={() => goToChapter(0)}
            className="pointer-events-auto inline-flex items-center gap-2.5 cursor-pointer group"
          >
            <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-charcoal-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              VR·26
            </span>
            <span className="hidden sm:inline text-[11px] font-mono text-neutral-600 dark:text-neutral-400">
              Vishal Rathod
            </span>
          </button>

          {/* Center Timeline Scrubber */}
          <div className="pointer-events-auto hidden md:flex items-center gap-3 flex-1 max-w-md mx-4">
            <span className="text-[10px] font-mono text-charcoal-900 dark:text-white/75 tabular-nums">
              0{chapter + 1}
            </span>
            <div className="relative flex-1 flex items-center gap-1.5">
              {CINEMA_CHAPTERS.map((ch, idx) => {
                const active = idx === chapter;
                const passed = idx < chapter;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => goToChapter(idx)}
                    title={`${ch.num} · ${ch.label}`}
                    aria-label={`Jump to chapter ${ch.num} ${ch.label}`}
                    className="flex-1 py-2 cursor-pointer group"
                  >
                    <span
                      className={`block h-[2px] w-full rounded-full transition-all ${
                        active
                          ? 'bg-charcoal-950 dark:bg-white shadow-sm'
                          : passed
                          ? 'bg-blue-600/75 dark:bg-blue-400/70'
                          : 'bg-black/15 dark:bg-white/20 group-hover:bg-black/40 dark:group-hover:bg-white/45'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="text-[10px] font-mono text-neutral-500 dark:text-white/50 tabular-nums">
              0{TOTAL_CHAPTERS}
            </span>
          </div>

          {/* Right Controls */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to Light Studio Mode' : 'Switch to Dark Studio Mode'}
              title={isDark ? 'Light Studio Mode' : 'Dark Studio Mode'}
              className="p-1.5 rounded-full bg-white/70 dark:bg-black/45 border border-black/12 dark:border-white/15 text-charcoal-950 dark:text-white hover:bg-black/5 dark:hover:bg-white/10 backdrop-blur-md cursor-pointer transition-colors"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setFreeOrbitMode((p) => !p);
                if (freeOrbitMode) {
                  setFreeOrbitYaw(0);
                  setFreeOrbitPitch(0);
                }
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-wider border backdrop-blur-md cursor-pointer transition-all ${
                freeOrbitMode
                  ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_20px_rgba(37,99,235,0.45)]'
                  : 'bg-white/70 dark:bg-black/45 border-black/12 dark:border-white/15 text-charcoal-900 dark:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              title="Drag freely around the 3D scene"
            >
              <Orbit className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{freeOrbitMode ? 'Exit 360°' : '360° Orbit'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsResumeOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-charcoal-950 dark:bg-white text-white dark:text-charcoal-950 text-[10px] font-mono font-bold uppercase tracking-wider hover:opacity-90 cursor-pointer"
            >
              <FileText className="w-3 h-3" />
              <span>Resume</span>
            </button>

            <a
              href={PORTFOLIO_PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="hidden sm:inline-flex p-1.5 rounded-full bg-white/70 dark:bg-black/45 border border-black/12 dark:border-white/15 text-charcoal-950 dark:text-white hover:bg-black/5 dark:hover:bg-white/10 backdrop-blur-md"
            >
              <Github className="w-3.5 h-3.5" />
            </a>
          </div>
        </header>

        {/* CHAPTER OVERLAYS */}
        <main className="relative z-20 w-full h-full pointer-events-none flex flex-col justify-between pt-20 pb-20 px-4 sm:px-8 lg:px-14">
          <AnimatePresence mode="wait">
            {/* CHAPTER 01: INTERACTIVE DRAG-TO-REVEAL */}
            {chapter === 0 && (
              <motion.div
                key="ch-reveal"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35 }}
                className="flex-1 flex flex-col justify-between"
              >
                <div className="max-w-lg mt-2 sm:mt-10 p-4 sm:p-0 rounded-2xl bg-white/55 dark:bg-black/35 sm:bg-transparent sm:dark:bg-transparent backdrop-blur-sm sm:backdrop-blur-none border border-black/10 dark:border-white/10 sm:border-0">
                  <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-blue-600 dark:text-blue-400 font-semibold">
                    {PORTFOLIO_PROFILE.roleTitle}
                  </p>
                  <h1 className="studio-display text-4xl sm:text-6xl md:text-7xl leading-[0.95] tracking-tight mt-2 text-charcoal-950 dark:text-white">
                    Rediscover{' '}
                    <span className="italic text-blue-600 dark:text-blue-300">clarity.</span>
                  </h1>
                  <p className="mt-3 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 max-w-sm leading-relaxed">
                    {PORTFOLIO_PROFILE.tagline}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
                  <div className="pointer-events-auto w-full sm:max-w-xs space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-700 dark:text-neutral-300">
                      <span>{revealProgress < 0.95 ? '← Drag to Reveal →' : 'Revealed'}</span>
                      <span>{Math.round(revealProgress * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={revealProgress}
                      onChange={(e) => setRevealProgress(Number(e.target.value))}
                      aria-label="Drag to reveal 3D profile"
                      className="w-full accent-blue-600 dark:accent-blue-400 cursor-ew-resize"
                    />
                  </div>

                  <div className="pointer-events-auto flex items-center gap-2">
                    {revealProgress < 0.95 ? (
                      <button
                        type="button"
                        onClick={() => setRevealProgress(1)}
                        className="px-4 py-2 rounded-full bg-white/75 dark:bg-white/15 backdrop-blur-md border border-black/15 dark:border-white/25 text-xs font-mono uppercase tracking-wider text-charcoal-950 dark:text-white hover:bg-black/5 dark:hover:bg-white/25 cursor-pointer"
                      >
                        Reveal Now
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRevealProgress(0.08)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/70 dark:bg-black/50 border border-black/12 dark:border-white/15 text-[11px] font-mono text-neutral-700 dark:text-neutral-300 hover:text-charcoal-950 dark:hover:text-white cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Replay Veil</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => goToChapter(2)}
                      className="px-5 py-2 rounded-full bg-charcoal-950 dark:bg-white text-white dark:text-charcoal-950 text-xs font-bold uppercase tracking-wider hover:opacity-90 cursor-pointer"
                    >
                      Explore Work →
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* CHAPTER 02: ORIGIN — QA DOT MATRIX */}
            {chapter === 1 && (
              <motion.div
                key="ch-origin"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35 }}
                className="flex-1 flex flex-col justify-between"
              >
                <div className="max-w-xl mt-2 sm:mt-8">
                  <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-blue-600 dark:text-blue-400 font-semibold">
                    02 · Quality Systems → Product Design
                  </span>
                  <h2 className="studio-display text-4xl sm:text-6xl leading-[0.98] mt-2 text-charcoal-950 dark:text-white">
                    {activeOrigin.metric}
                  </h2>
                  <p className="text-sm sm:text-base font-medium text-charcoal-900 dark:text-neutral-200 mt-2">
                    {activeOrigin.title} · <span className="text-neutral-600 dark:text-neutral-400">{activeOrigin.subtitle}</span>
                  </p>
                  <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 mt-2 max-w-md leading-relaxed">
                    {activeOrigin.detail}
                  </p>
                </div>

                <div className="pointer-events-auto grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-3xl pb-2">
                  {ORIGIN_CHAPTERS.map((oc, idx) => {
                    const active = idx === activeOriginIdx;
                    return (
                      <button
                        key={oc.id}
                        type="button"
                        onClick={() => setActiveOriginIdx(idx)}
                        className={`p-3 rounded-xl border text-left backdrop-blur-xl transition-all cursor-pointer ${
                          active
                            ? 'bg-charcoal-950 dark:bg-white text-white dark:text-charcoal-950 border-transparent shadow-xl'
                            : 'bg-white/75 dark:bg-black/55 border-black/10 dark:border-white/15 text-charcoal-900 dark:text-neutral-200 hover:bg-white dark:hover:bg-white/10'
                        }`}
                      >
                        <p className="text-[9px] font-mono uppercase tracking-wider opacity-65">
                          {oc.period}
                        </p>
                        <p className="text-xs font-bold mt-1 leading-tight">{oc.metric}</p>
                        <p className="text-[10px] opacity-75 truncate mt-0.5">{oc.title}</p>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* CHAPTER 03: WORK — 360° ORBITING PROJECT MONOLITHS */}
            {chapter === 2 && (
              <motion.div
                key="ch-work"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35 }}
                className="flex-1 flex flex-col justify-between"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-blue-600 dark:text-blue-400 font-semibold">
                      03 · 360° Project Orbit · Drag Left/Right
                    </span>
                    <h2 className="studio-display text-3xl sm:text-5xl leading-none mt-1.5 text-charcoal-950 dark:text-white">
                      {activeProject.title}
                    </h2>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider border backdrop-blur-md ${
                      activeProject.ownershipType === 'ux-led'
                        ? 'bg-blue-500/15 border-blue-500/35 text-blue-800 dark:text-blue-200'
                        : 'bg-amber-500/15 border-amber-500/35 text-amber-800 dark:text-amber-200'
                    }`}
                  >
                    {activeProject.ownershipLabel}
                  </span>
                </div>

                <div className="pointer-events-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-white/80 dark:bg-black/65 backdrop-blur-2xl border border-black/12 dark:border-white/15 max-w-4xl mx-auto w-full shadow-xl">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedProjectIdx((p) => (p - 1 + PROJECTS.length) % PROJECTS.length)
                      }
                      aria-label="Previous project"
                      className="p-2 rounded-xl border border-black/12 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedProjectIdx((p) => (p + 1) % PROJECTS.length)}
                      aria-label="Next project"
                      className="p-2 rounded-xl border border-black/12 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <div className="ml-1 min-w-0">
                      <p className="text-xs font-bold truncate">
                        {activeProject.index} · {activeProject.title}
                      </p>
                      <p className="text-[11px] text-neutral-600 dark:text-neutral-400 truncate max-w-[200px] sm:max-w-xs">
                        {activeProject.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectedProject(activeProject)}
                      className="px-4 py-2 rounded-full bg-charcoal-950 dark:bg-white text-white dark:text-charcoal-950 text-xs font-bold uppercase tracking-wider hover:opacity-90 cursor-pointer"
                    >
                      Inspect Case
                    </button>
                    {activeProject.prototypeUrl && (
                      <a
                        href={activeProject.prototypeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-charcoal-950 text-xs font-bold uppercase tracking-wider hover:opacity-90"
                        style={{ backgroundColor: activeProject.accentColor }}
                      >
                        <span>Live</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* CHAPTER 04: CRAFT — HONEST SKILLS & AI WORKFLOW */}
            {chapter === 3 && (
              <motion.div
                key="ch-craft"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35 }}
                className="flex-1 flex flex-col justify-between gap-4 overflow-y-auto pointer-events-auto sm:pointer-events-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-blue-600 dark:text-blue-400 font-semibold">
                    04 · Honest Craft &amp; Transparency
                  </span>
                  <h2 className="studio-display text-3xl sm:text-5xl leading-tight mt-1.5 text-charcoal-950 dark:text-white">
                    What I actually own.
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 max-w-2xl mt-2 leading-relaxed">
                    {PORTFOLIO_PROFILE.aiHonestyStatement}
                  </p>
                </div>

                <div className="pointer-events-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pb-2">
                  {HONEST_SKILLS.map((col) => (
                    <div
                      key={col.title}
                      className="p-4 rounded-2xl bg-white/80 dark:bg-black/60 backdrop-blur-xl border border-black/10 dark:border-white/15 space-y-2.5 shadow-sm"
                    >
                      <p
                        className="text-[10px] font-mono uppercase tracking-[0.18em] font-bold"
                        style={{ color: col.accent }}
                      >
                        {col.index} · {col.title}
                      </p>
                      <ul className="space-y-1.5 text-[11px] sm:text-xs text-neutral-800 dark:text-neutral-200 leading-snug">
                        {col.items.map((item) => (
                          <li key={item}>· {item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* CHAPTER 05: CONNECT — OPEN HORIZON */}
            {chapter === 4 && (
              <motion.div
                key="ch-contact"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35 }}
                className="flex-1 flex flex-col justify-between items-center text-center"
              >
                <div className="mt-6 sm:mt-14 max-w-2xl">
                  <span className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.24em] text-emerald-700 dark:text-emerald-400 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {PORTFOLIO_PROFILE.availability} · {PORTFOLIO_PROFILE.location}
                  </span>
                  <h2 className="studio-display text-4xl sm:text-6xl md:text-7xl leading-[0.95] mt-3 text-charcoal-950 dark:text-white">
                    Let’s build something <span className="italic text-blue-600 dark:text-cyan-300">clear &amp; honest.</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 mt-4">
                    Open for Associate / Junior Product Designer &amp; UI/UX roles.
                  </p>
                </div>

                <div className="pointer-events-auto space-y-4 w-full max-w-2xl pb-2">
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-charcoal-950 dark:bg-white text-white dark:text-charcoal-950 text-xs font-bold uppercase tracking-wider hover:opacity-90 cursor-pointer"
                    >
                      {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedEmail ? 'Email Copied' : PORTFOLIO_PROFILE.email}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsResumeOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/20 dark:border-white/25 bg-white/70 dark:bg-black/50 backdrop-blur-md text-charcoal-950 dark:text-white text-xs font-bold uppercase tracking-wider hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Resume PDF</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-mono text-charcoal-900 dark:text-neutral-300">
                    <a
                      href={`mailto:${PORTFOLIO_PROFILE.email}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 dark:bg-black/50 border border-black/12 dark:border-white/15 hover:border-black/30 dark:hover:border-white/35"
                    >
                      <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                      Email
                    </a>
                    <a
                      href="tel:+916303204956"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 dark:bg-black/50 border border-black/12 dark:border-white/15 hover:border-black/30 dark:hover:border-white/35"
                    >
                      <Phone className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                      {PORTFOLIO_PROFILE.phone}
                    </a>
                    <a
                      href={PORTFOLIO_PROFILE.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 dark:bg-black/50 border border-black/12 dark:border-white/15 hover:border-black/30 dark:hover:border-white/35"
                    >
                      <Linkedin className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                      LinkedIn
                    </a>
                    <a
                      href={PORTFOLIO_PROFILE.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 dark:bg-black/50 border border-black/12 dark:border-white/15 hover:border-black/30 dark:hover:border-white/35"
                    >
                      <Github className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                      GitHub
                    </a>
                  </div>

                  <p className="text-[10px] font-mono text-neutral-500">
                    © 2026 Vishal Rathod · Product Design
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* BOTTOM PREVIOUS / NEXT CINEMA CONTROLS */}
        <footer className="fixed bottom-0 inset-x-0 z-40 px-4 sm:px-7 pb-4 flex items-center justify-between gap-2 pointer-events-none">
          <button
            type="button"
            disabled={chapter === 0}
            onClick={() => goToChapter(chapter - 1)}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 dark:bg-black/50 backdrop-blur-md border border-black/12 dark:border-white/15 text-[10px] font-mono uppercase tracking-[0.2em] text-charcoal-950 dark:text-neutral-200 disabled:opacity-25 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer disabled:cursor-default"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Previous</span>
          </button>

          <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-neutral-600 dark:text-neutral-400 hidden sm:inline">
            {freeOrbitMode
              ? '360° Free Orbit Active · Drag to Rotate'
              : CINEMA_CHAPTERS[chapter].hint}
          </span>

          <button
            type="button"
            disabled={chapter === TOTAL_CHAPTERS - 1}
            onClick={() => goToChapter(chapter + 1)}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 dark:bg-black/50 backdrop-blur-md border border-black/12 dark:border-white/15 text-[10px] font-mono uppercase tracking-[0.2em] text-charcoal-950 dark:text-neutral-200 disabled:opacity-25 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer disabled:cursor-default"
          >
            <span>Next</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </footer>
      </div>
    </MotionConfig>
  );
};

const App: React.FC = () => {
  return (
    <StudioProvider>
      <CinemaPortfolio />
    </StudioProvider>
  );
};

export default App;
