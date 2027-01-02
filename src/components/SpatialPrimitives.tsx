import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, type MotionStyle } from 'framer-motion';
import { Accessibility, Compass, Home, Layers, Mail, Moon, Sun, Wrench, X } from 'lucide-react';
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
      className="fixed bottom-20 lg:bottom-5 left-4 lg:left-5 z-[400] flex flex-col gap-2.5 max-w-[min(350px,calc(100vw-2rem))] pointer-events-none"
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
  const { theme, toggleTheme, scrollProgress, activeChapter, scrollTo, t, setEnhanceOpen } =
    useWalkthrough();
  const items = [
    { id: 'hero', label: t.navIndex },
    { id: 'origin', label: t.navOrigin },
    { id: 'work', label: t.navProjects },
    { id: 'craft', label: t.navSkills },
    { id: 'contact', label: t.navConnect },
  ];
  const deg = Math.round(scrollProgress * 360);
  const themeLabel = theme === 'dark' ? t.lightLabel : t.darkLabel;

  return (
    <header className="fixed top-0 left-0 right-0 z-[200] pointer-events-none">
      <div className="h-[3px] w-full" style={{ backgroundColor: 'var(--border)' }}>
        <div
          className="h-full origin-left bg-gradient-to-r from-[#007796] via-[#6D28D9] to-[#9A6700] dark:from-[#22C8E8] dark:via-[#A78BFA] dark:to-[#F5C451]"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <nav
        aria-label="Primary"
        className="pointer-events-auto mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-[12px] px-[16px] md:px-[24px] xl:px-10 backdrop-blur-md border-b"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 86%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        {/* Small profile chip + crisp readable brand */}
        <button
          type="button"
          onClick={() => scrollTo('hero')}
          className="flex items-center gap-[10px] text-left group shrink-0 whitespace-nowrap"
        >
          <img
            src="/assets/vishal-profile-sm.jpg"
            alt={PROFILE.name}
            width={32}
            height={32}
            decoding="async"
            className="h-[32px] w-[32px] rounded-full object-cover object-top border-2 shrink-0"
            style={{ borderColor: 'var(--accent)' }}
          />
          <span className="font-bold text-sm tracking-tight whitespace-nowrap">
            {PROFILE.name}{' '}
            <span className="hidden xl:inline font-medium opacity-75">DesignPortfolio</span>
          </span>
          <span
            className="hidden xl:inline font-mono text-[11px] tracking-wider border-l pl-2.5"
            style={{ color: 'var(--muted)', borderColor: 'var(--border)' }}
          >
            360° · {String(deg).padStart(3, '0')}°
          </span>
        </button>

        <div className="hidden lg:flex items-center gap-[16px] xl:gap-6">
          {items.map((it, idx) => (
            <button
              key={it.id}
              type="button"
              onClick={() => scrollTo(it.id)}
              className="relative font-mono text-xs font-medium tracking-[0.08em] py-1 transition-colors whitespace-nowrap"
              style={{ color: activeChapter === idx + 1 ? 'var(--fg)' : 'var(--muted)' }}
            >
              {it.label}
              {activeChapter === idx + 1 && (
                <motion.span
                  layoutId="spatial-nav-dot"
                  transition={SPRING_SPATIAL}
                  className="absolute left-0 right-0 -bottom-0.5 h-[2px]"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Right Controls: Enhance/Accessibility/Translate + Light/Dark Circle Wipe */}
        <div className="flex items-center gap-[8px] shrink-0">
          <button
            type="button"
            onClick={() => setEnhanceOpen(true)}
            aria-label={t.a11yTitle}
            title={t.a11yTitle}
            className="inline-flex items-center justify-center gap-1.5 h-[40px] w-[40px] min-h-[40px] min-w-[40px] xl:h-auto xl:w-auto xl:px-3 xl:py-1.5 rounded-full border text-xs font-semibold transition-colors hover:border-[var(--accent)]"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--fg)',
            }}
          >
            <Accessibility className="w-[16px] h-[16px] shrink-0" style={{ color: 'var(--accent)' }} />
            <span className="hidden xl:inline">{t.enhanceBtn}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
            }}
            className="inline-flex items-center justify-center gap-1.5 h-[40px] w-[40px] min-h-[40px] min-w-[40px] xl:h-auto xl:w-auto xl:px-3 xl:py-1.5 rounded-full border text-xs font-semibold transition-colors hover:border-[var(--accent)]"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--fg)',
            }}
            aria-label={themeLabel}
            title={themeLabel}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-[16px] h-[16px] shrink-0" style={{ color: 'var(--accent-gold)' }} />
                <span className="hidden xl:inline">{t.lightLabel}</span>
              </>
            ) : (
              <>
                <Moon className="w-[16px] h-[16px] shrink-0" style={{ color: 'var(--accent-violet)' }} />
                <span className="hidden xl:inline">{t.darkLabel}</span>
              </>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
};

/* Thumb-friendly Mobile & Tablet Web-App Floating Pill Navbar with smooth liquid-glass morphing indicator (lg:hidden) */
export const MobileChapterDock: React.FC = () => {
  const { activeChapter, scrollTo, t } = useWalkthrough();
  const chapters = [
    { id: 'hero', label: t.navIndex, icon: Home },
    { id: 'origin', label: t.navOrigin, icon: Compass },
    { id: 'work', label: t.navProjects, icon: Layers },
    { id: 'craft', label: t.navSkills, icon: Wrench },
    { id: 'contact', label: t.navConnect, icon: Mail },
  ];

  return (
    <nav
      aria-label="Mobile chapter navigation"
      className="lg:hidden fixed left-1/2 -translate-x-1/2 z-[220] w-[min(94vw,460px)] rounded-full p-[6px] mobile-liquid-dock"
      style={{
        bottom: 'calc(10px + var(--safe-bottom))',
      }}
    >
      <div className="grid grid-cols-5 gap-[2px] items-center">
        {chapters.map((ch, idx) => {
          const Icon = ch.icon;
          const active = activeChapter === idx + 1;
          const shortLabel =
            ch.label.length > 9 ? `${ch.label.slice(0, 4)}.` : ch.label.split(' ')[0];
          return (
            <motion.button
              key={ch.id}
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => scrollTo(ch.id)}
              aria-current={active ? 'page' : undefined}
              aria-label={ch.label}
              className="relative flex flex-col items-center justify-center gap-[2px] min-h-[50px] rounded-full px-[4px] py-[4px] text-[9.5px] font-semibold tracking-wide transition-colors duration-200"
              style={{ color: active ? 'var(--accent-fg)' : 'var(--fg)' }}
            >
              {active && (
                <motion.span
                  layoutId="mobile-chapter-liquid-pill"
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 24,
                    mass: 0.88,
                  }}
                  className="absolute inset-0 rounded-full mobile-liquid-active-pill"
                >
                  <span
                    className="pointer-events-none absolute inset-x-2 top-[2px] h-[42%] rounded-full"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 100%)',
                    }}
                  />
                </motion.span>
              )}
              <Icon className="w-[17px] h-[17px] relative z-10 shrink-0" />
              <span className="relative z-10 leading-none truncate max-w-full">
                {shortLabel}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
};
