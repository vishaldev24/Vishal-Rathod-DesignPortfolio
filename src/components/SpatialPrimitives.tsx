import React, { useMemo, useState } from 'react';
import clsx from 'clsx';
import { AnimatePresence, motion, type MotionStyle } from 'framer-motion';
import { X } from 'lucide-react';
import { useWalkthrough } from '../context/WalkthroughContext';
import { PROFILE } from '../data/portfolio';

export const SPRING_SPATIAL = {
  type: 'spring' as const,
  stiffness: 330,
  damping: 26,
  mass: 0.9,
};

type InteractiveButtonCommonProps = {
  pressed?: boolean;
  expanded?: boolean;
  controlsId?: string;
  className?: string;
  children: React.ReactNode;
};

export type InteractiveButtonProps =
  | (InteractiveButtonCommonProps & {
      as?: 'button';
    } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'>)
  | (InteractiveButtonCommonProps & {
      as: 'a';
    } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'children'>);

/* Shared accessible button/link primitive with 32x32px minimum hit target and explicit ARIA state props */
export const InteractiveButton: React.FC<InteractiveButtonProps> = (props) => {
  if (props.as === 'a') {
    const {
      as: _as,
      pressed,
      expanded,
      controlsId,
      className,
      children,
      ...anchorProps
    } = props;
    return (
      <a
        {...anchorProps}
        aria-pressed={pressed ?? anchorProps['aria-pressed']}
        aria-expanded={expanded ?? anchorProps['aria-expanded']}
        aria-controls={controlsId ?? anchorProps['aria-controls']}
        className={clsx('inline-flex items-center min-h-8 min-w-8 shrink-0', className)}
      >
        {children}
      </a>
    );
  }

  const {
    as: _as,
    pressed,
    expanded,
    controlsId,
    className,
    children,
    type = 'button',
    ...buttonProps
  } = props;
  return (
    <button
      type={type}
      {...buttonProps}
      aria-pressed={pressed ?? buttonProps['aria-pressed']}
      aria-expanded={expanded ?? buttonProps['aria-expanded']}
      aria-controls={controlsId ?? buttonProps['aria-controls']}
      className={clsx('min-h-8 min-w-8 shrink-0', className)}
    >
      {children}
    </button>
  );
};

export interface ToggleSwatchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'aria-pressed' | 'aria-label' | 'color'> {
  color: string;
  pressed: boolean;
  label: string;
  activeBorderColor?: string;
  inactiveBorderColor?: string;
  swatchClassName?: string;
}

/* Shared accessible color swatch button with 32x32px hit area and required pressed/label props */
export const ToggleSwatch: React.FC<ToggleSwatchProps> = ({
  color,
  pressed,
  label,
  activeBorderColor = '#F5C451',
  inactiveBorderColor = 'var(--border)',
  className,
  swatchClassName,
  ...buttonProps
}) => (
  <button
    type="button"
    aria-pressed={pressed}
    aria-label={label}
    className={clsx(
      'inline-flex items-center justify-center min-h-8 min-w-8 h-8 w-8 shrink-0 rounded-full',
      className
    )}
    {...buttonProps}
  >
    <span
      aria-hidden="true"
      className={clsx('block h-6 w-6 rounded-full border-2 transition-transform', swatchClassName)}
      style={{
        backgroundColor: color,
        borderColor: pressed ? activeBorderColor : inactiveBorderColor,
      }}
    />
  </button>
);

type AccessibleRangeLabelProps =
  | { label: string; labelledBy?: string }
  | { label?: string; labelledBy: string };

export type AccessibleRangeProps = AccessibleRangeLabelProps &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'aria-label' | 'aria-labelledby'>;

/* Shared accessible range slider with required accessible name and 32px minimum pointer height */
export const AccessibleRange: React.FC<AccessibleRangeProps> = ({
  label,
  labelledBy,
  className,
  ...inputProps
}) => (
  <input
    type="range"
    aria-label={label}
    aria-labelledby={labelledBy}
    className={clsx('min-h-8 py-1 cursor-pointer', className)}
    {...inputProps}
  />
);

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
  const { theme, toggleTheme, scrollProgress, activeChapter, scrollTo } = useWalkthrough();
  const items = [
    { id: 'hero', label: 'INDEX' },
    { id: 'origin', label: 'ORIGIN' },
    { id: 'work', label: 'PROJECTS' },
    { id: 'craft', label: 'CRAFT' },
    { id: 'contact', label: 'CONNECT' },
  ];
  const deg = Math.round(scrollProgress * 360);

  return (
    <header className="fixed top-0 left-0 right-0 z-[200] pointer-events-none">
      <div className="h-[2.5px] w-full" style={{ backgroundColor: 'var(--border)' }}>
        <div
          className="h-full origin-left bg-gradient-to-r from-[#18B8D8] via-[#8B5CF6] to-[#F5C451]"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <nav
        aria-label="Primary"
        className="pointer-events-auto mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 md:px-10 backdrop-blur-xl border-b"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 76%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        {/* Small tasteful profile avatar badge + name + 360° angle */}
        <button
          type="button"
          onClick={() => scrollTo('hero')}
          className="flex items-center gap-2.5 text-left group"
        >
          <img
            src="/assets/vishal-profile.jpg"
            alt={PROFILE.name}
            className="h-8 w-8 rounded-full object-cover object-top border-2 border-[#18B8D8] transition-transform group-hover:scale-105"
          />
          <span className="font-bold text-sm tracking-tight">
            {PROFILE.name} <span className="hidden sm:inline font-medium opacity-80">DesignPortfolio</span>
          </span>
          <span
            className="hidden sm:inline font-mono text-[10px] tracking-widest border-l pl-2.5"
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

        <button
          type="button"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
          }}
          className="rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-widest transition-colors hover:border-[#18B8D8]"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--fg)',
          }}
          aria-label="Toggle Light and Dark studio mode"
        >
          {theme === 'dark' ? 'PAPER LIGHT' : 'OBSIDIAN DARK'}
        </button>
      </nav>
    </header>
  );
};
