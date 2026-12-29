import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, type MotionStyle } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useWalkthrough } from '../context/WalkthroughContext';
import { PROFILE } from '../data/portfolio';

export const SPRING_SPATIAL = {
  type: 'spring' as const,
  stiffness: 330,
  damping: 26,
  mass: 0.9,
};

/* Interactive 3D Perspective Tilt Card with dynamic Teal/Violet specular sheen */
export const TiltCard3D: React.FC<{
  children: React.ReactNode;
  className?: string;
  style?: MotionStyle;
  maxTilt?: number;
}> = ({ children, className = '', style, maxTilt = 10 }) => {
  const { reducedMotion } = useWalkthrough();
  const [rot, setRot] = useState({ x: 0, y: 0 });
  const [glow, setGlow] = useState({ x: 50, y: 50, on: false });

  return (
    <div style={{ perspective: 1450 }} className="w-full h-full">
      <motion.div
        onPointerMove={(e) => {
          if (reducedMotion) return;
          const r = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          setRot({ x: (0.5 - py) * maxTilt * 2, y: (px - 0.5) * maxTilt * 2 });
          setGlow({ x: px * 100, y: py * 100, on: true });
        }}
        onPointerLeave={() => {
          setRot({ x: 0, y: 0 });
          setGlow((g) => ({ ...g, on: false }));
        }}
        animate={{ rotateX: rot.x, rotateY: rot.y }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className={`relative preserve-3d ${className}`}
        style={style}
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: glow.on ? 0.24 : 0,
            background: `radial-gradient(360px circle at ${glow.x}% ${glow.y}%, rgba(24,184,216,0.42), rgba(139,92,246,0.18) 38%, transparent 64%)`,
          }}
        />
        {children}
      </motion.div>
    </div>
  );
};

export const DepthDots: React.FC = () => {
  const dots = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        left: `${(i * 19 + 5) % 100}%`,
        top: `${(i * 37 + 9) % 100}%`,
        size: 2 + (i % 3),
        color: i % 3 === 0 ? '#18B8D8' : i % 3 === 1 ? '#8B5CF6' : '#F5C451',
      })),
    []
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden opacity-35" aria-hidden="true">
      {dots.map((d, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: d.left,
            top: d.top,
            width: d.size,
            height: d.size,
            backgroundColor: d.color,
            opacity: i % 4 === 0 ? 0.72 : 0.26,
          }}
        />
      ))}
    </div>
  );
};

export const DrawnCheck: React.FC<{ color?: string; className?: string }> = ({
  color = '#18B8D8',
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <motion.circle
      cx="12"
      cy="12"
      r="10"
      stroke={color}
      strokeWidth="1.8"
      strokeDasharray="64"
      initial={{ strokeDashoffset: 64 }}
      animate={{ strokeDashoffset: 0 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
    />
    <motion.path
      d="M7.5 12.2l3 3 6-6.2"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="20"
      initial={{ strokeDashoffset: 20 }}
      animate={{ strokeDashoffset: 0 }}
      transition={{ duration: 0.3, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
    />
  </svg>
);

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useWalkthrough();
  return (
    <div
      className="fixed bottom-5 right-5 z-[400] flex flex-col gap-2.5 max-w-[min(350px,calc(100vw-2rem))] pointer-events-none"
      role="region"
      aria-live="polite"
      aria-label="Notifications"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.9 }}
            transition={SPRING_SPATIAL}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 backdrop-blur-xl shadow-2xl"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--fg)',
            }}
          >
            <DrawnCheck />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug">{t.title}</p>
              {t.detail && (
                <p className="font-mono text-[11px] mt-0.5 truncate" style={{ color: 'var(--muted)' }}>
                  {t.detail}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="opacity-60 hover:opacity-100 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

/* Global Scroll-Synced Header featuring small tasteful real avatar pill + 360° degree telemetry */
export const SpatialNav: React.FC = () => {
  const { theme, toggleTheme, scrollProgress, activeChapter, scrollTo, reducedMotion } = useWalkthrough();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  const items = [
    { id: 'hero', label: 'INDEX' },
    { id: 'origin', label: 'ORIGIN' },
    { id: 'work', label: 'PROJECTS' },
    { id: 'craft', label: 'CRAFT' },
    { id: 'contact', label: 'CONNECT' },
  ];
  const deg = Math.round(scrollProgress * 360);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileMenuOpen(false);
    };
    mq.addEventListener('change', handleMediaChange);
    return () => mq.removeEventListener('change', handleMediaChange);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-[200] pointer-events-none">
      <div className="h-[2.5px] w-full" style={{ backgroundColor: 'var(--border)' }}>
        <div
          className="h-full origin-left bg-gradient-to-r from-[#18B8D8] via-[#8B5CF6] to-[#F5C451]"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <nav
        ref={navRef}
        aria-label="Primary"
        className="pointer-events-auto mx-auto max-w-[1440px] backdrop-blur-xl border-b"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 76%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex h-16 items-center justify-between gap-2 px-3 sm:px-4 md:px-10">
          {/* Small tasteful profile avatar badge + name + 360° angle */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              scrollTo('hero');
            }}
            className="flex min-w-0 items-center gap-2 sm:gap-2.5 text-left group"
          >
            <img
              src="/assets/vishal-profile.jpg"
              alt={PROFILE.name}
              className="h-8 w-8 shrink-0 rounded-full object-cover object-top border-2 border-[#18B8D8] transition-transform group-hover:scale-105"
            />
            <span className="truncate font-bold text-sm tracking-tight">
              {PROFILE.name} <span className="hidden sm:inline font-medium opacity-80">DesignPortfolio</span>
            </span>
            <span
              className="hidden sm:inline shrink-0 font-mono text-[10px] tracking-widest border-l pl-2.5"
              style={{ color: 'var(--muted)', borderColor: 'var(--border)' }}
            >
              360° · {String(deg).padStart(3, '0')}°
            </span>
          </button>

          <div className="hidden md:flex items-center gap-6">
            {items.map((it, idx) => (
              <button
                key={it.id}
                type="button"
                onClick={() => scrollTo(it.id)}
                aria-current={activeChapter === idx + 1 ? 'location' : undefined}
                className="relative font-mono text-[11px] tracking-[0.14em] py-1 transition-colors"
                style={{ color: activeChapter === idx + 1 ? 'var(--fg)' : 'var(--muted)' }}
              >
                {it.label}
                {activeChapter === idx + 1 && (
                  <motion.span
                    layoutId="spatial-nav-dot"
                    transition={SPRING_SPATIAL}
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-gradient-to-r from-[#18B8D8] to-[#8B5CF6]"
                  />
                )}
              </button>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
              }}
              aria-pressed={theme === 'light'}
              className="whitespace-nowrap rounded-full border px-2.5 sm:px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-wider sm:tracking-widest transition-colors hover:border-[#18B8D8]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--fg)',
              }}
            >
              {theme === 'dark' ? 'PAPER LIGHT' : 'OBSIDIAN DARK'}
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-chapter-nav"
              aria-label={mobileMenuOpen ? 'Close chapters menu' : 'Open chapters menu'}
              className="md:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border transition-colors hover:border-[#18B8D8]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--fg)',
              }}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.div
              id="mobile-chapter-nav"
              initial={reducedMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={reducedMotion ? { duration: 0 } : { duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden overflow-hidden border-t"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--bg) 94%, transparent)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="flex flex-col gap-1 px-3 py-2.5">
                {items.map((it, idx) => {
                  const isActive = activeChapter === idx + 1;
                  return (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        scrollTo(it.id);
                      }}
                      aria-current={isActive ? 'location' : undefined}
                      className="flex min-h-[44px] w-full items-center justify-between rounded-lg px-4 py-2.5 text-left font-mono text-xs tracking-[0.14em] transition-colors"
                      style={{
                        color: isActive ? 'var(--fg)' : 'var(--muted)',
                        backgroundColor: isActive ? 'var(--surface)' : 'transparent',
                      }}
                    >
                      <span>{it.label}</span>
                      {isActive && (
                        <span
                          className="h-2 w-2 rounded-full bg-gradient-to-r from-[#18B8D8] to-[#8B5CF6]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};
