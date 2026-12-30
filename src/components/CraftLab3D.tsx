import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Accessibility,
  Blocks,
  Box,
  Bug,
  Code2,
  Compass,
  Cpu,
  Eye,
  Figma,
  FileText,
  Gauge,
  GitBranch,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Rocket,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  Workflow,
  X,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { useWalkthrough } from '../context/WalkthroughContext';
import { SPRING_SPATIAL } from './SpatialPrimitives';

interface SkillItem {
  name: string;
  icon: React.FC<{ className?: string; style?: React.CSSProperties }>;
  /** Real official SVG/brand icon URL (e.g., Simple Icons CDN) */
  iconUrl?: string;
  /** Official website favicon fallback when no brand SVG exists or primary fails */
  faviconUrl?: string;
  /** Invert monochrome dark brand marks automatically in Dark Mode */
  invertInDark?: boolean;
  color: string;
  working: string;
}

const SKILLS: SkillItem[] = [
  {
    name: 'Figma',
    icon: Figma,
    iconUrl: 'https://cdn.simpleicons.org/figma/F24E1E',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=figma.com&sz=64',
    color: '#F24E1E',
    working: 'Build structured screens, interactive flows, component variants, and clean Dev Mode handoff files.',
  },
  {
    name: 'FigJam',
    icon: Compass,
    iconUrl: 'https://cdn.simpleicons.org/figma/A259FF',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=figma.com&sz=64',
    color: '#7C3AED',
    working: 'Map user journeys, run synthesis workshops, and align product assumptions visually before UI starts.',
  },
  {
    name: 'Variables',
    icon: Blocks,
    iconUrl: 'https://cdn.simpleicons.org/figma/0ACF83',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=figma.com&sz=64',
    color: '#007796',
    working: 'Maintain semantic color, spacing, and mode tokens — 62 variables & 2,244+ bindings in Repairo.',
  },
  {
    name: 'Auto Layout',
    icon: LayoutDashboard,
    iconUrl: 'https://cdn.simpleicons.org/figma/1ABCFE',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=figma.com&sz=64',
    color: '#0284C7',
    working: 'Structure responsive frames that resize reliably across small Android phones and wide desktops.',
  },
  {
    name: 'User Flows',
    icon: Workflow,
    color: '#6D28D9',
    working: 'Chart happy paths, dropouts, and recovery paths so engineers never guess missing states.',
  },
  {
    name: 'Interviews',
    icon: Users,
    color: '#6D28D9',
    working: 'Listen for real distrust and friction — like the Aurakshan pivot away from passive tracking.',
  },
  {
    name: 'Edge States',
    icon: Layers,
    color: '#6D28D9',
    working: 'Design empty, offline, loading, and plain-language error screens first, inspired by QA roots.',
  },
  {
    name: 'WCAG 2.2 AA',
    icon: Accessibility,
    iconUrl: 'https://cdn.simpleicons.org/w3c/005A9C',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=w3.org&sz=64',
    invertInDark: true,
    color: '#047857',
    working: 'Verify color contrast (4.5:1+), 44px minimum touch targets, keyboard focus rings, and clear labels.',
  },
  {
    name: 'Root-Cause QA',
    icon: Bug,
    color: '#047857',
    working: 'Apply 3+ years of TV line QA thinking to catch UX defects early before shipping.',
  },
  {
    name: 'Lighthouse',
    icon: Gauge,
    iconUrl: 'https://cdn.simpleicons.org/lighthouse/F44B21',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=developer.chrome.com&sz=64',
    color: '#D9461E',
    working: 'Audit real rendered builds for performance and accessibility — e.g. 98/100 A11y on Aurakshan.',
  },
  {
    name: 'Maze Testing',
    icon: Eye,
    faviconUrl: 'https://www.google.com/s2/favicons?domain=maze.co&sz=64',
    color: '#0F766E',
    working: 'Run unmoderated usability checks to spot hesitation and validate flow clarity.',
  },
  {
    name: 'Blender 4.5',
    icon: Box,
    iconUrl: 'https://cdn.simpleicons.org/blender/F5792A',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=blender.org&sz=64',
    color: '#D9641B',
    working: 'Create clean studio GLB models and turntables for spatial portfolio storytelling.',
  },
  {
    name: 'Spline 3D',
    icon: Sparkles,
    faviconUrl: 'https://www.google.com/s2/favicons?domain=spline.design&sz=64',
    color: '#9A6700',
    working: 'Explore interactive web-ready 3D depth scenes for conceptual product pitches.',
  },
  {
    name: 'Notion',
    icon: FileText,
    iconUrl: 'https://cdn.simpleicons.org/notion/0E1117',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=notion.so&sz=64',
    invertInDark: true,
    color: '#434A59',
    working: 'Document PRDs, checklists, UX decisions, and clear project handoff specs.',
  },
  {
    name: 'Loom',
    icon: Video,
    iconUrl: 'https://cdn.simpleicons.org/loom/625DF5',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=loom.com&sz=64',
    color: '#625DF5',
    working: 'Record crisp async walkthrough videos explaining interaction rationale to teammates.',
  },
  {
    name: 'Jira',
    icon: MessageSquare,
    iconUrl: 'https://cdn.simpleicons.org/jira/0052CC',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=atlassian.com&sz=64',
    color: '#0052CC',
    working: 'Track bug triage tickets (like QA-01 to QA-06), sprint priorities, and design QA reviews.',
  },
  {
    name: 'GitHub',
    icon: GitBranch,
    iconUrl: 'https://cdn.simpleicons.org/github/0E1117',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=github.com&sz=64',
    invertInDark: true,
    color: '#0E1117',
    working: 'Version-control prototypes, review branches, and ship cleanly to preview links.',
  },
  {
    name: 'Vercel',
    icon: Rocket,
    iconUrl: 'https://cdn.simpleicons.org/vercel/0E1117',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=vercel.com&sz=64',
    invertInDark: true,
    color: '#0E1117',
    working: 'Deploy live browser prototypes fast so ideas can be tested directly on real mobile devices.',
  },
  {
    name: 'Claude AI',
    icon: Cpu,
    iconUrl: 'https://cdn.simpleicons.org/claude/D97757',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=claude.ai&sz=64',
    color: '#B4532E',
    working: 'Direct code generation and critique while I own product decisions, layout, and QA verification.',
  },
  {
    name: 'Lovable',
    icon: Code2,
    faviconUrl: 'https://www.google.com/s2/favicons?domain=lovable.dev&sz=64',
    color: '#7C3AED',
    working: 'Rapidly turn validated UX concepts into interactive web showcases for testing.',
  },
];

/** Renders real official image icon → favicon fallback → crisp Lucide fallback (zero broken images ever). */
const SkillBrandIcon: React.FC<{
  skill: SkillItem;
  sizeClass?: string;
  invertOnFilled?: boolean;
  darkMode: boolean;
}> = ({ skill, sizeClass = 'w-5 h-5', invertOnFilled = false, darkMode }) => {
  const [stage, setStage] = useState<'primary' | 'favicon' | 'lucide'>(
    skill.iconUrl ? 'primary' : skill.faviconUrl ? 'favicon' : 'lucide'
  );

  const Icon = skill.icon;
  const imgSrc = stage === 'primary' ? skill.iconUrl : stage === 'favicon' ? skill.faviconUrl : undefined;

  if (stage === 'lucide' || !imgSrc) {
    return (
      <Icon
        className={`${sizeClass} shrink-0`}
        style={{ color: invertOnFilled ? '#FFFFFF' : darkMode ? '#F4F6FA' : skill.color }}
      />
    );
  }

  return (
    <img
      src={imgSrc}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => {
        if (stage === 'primary' && skill.faviconUrl) setStage('favicon');
        else setStage('lucide');
      }}
      className={`${sizeClass} shrink-0 object-contain rounded-[4px] ${
        invertOnFilled
          ? 'brightness-0 invert'
          : darkMode && skill.invertInDark
          ? 'brightness-0 invert'
          : ''
      }`}
    />
  );
};

export const CraftLab3D: React.FC = () => {
  const { t, theme, reducedMotion } = useWalkthrough();
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);
  const [fanHovered, setFanHovered] = useState(false);
  const [fanPinned, setFanPinned] = useState(false);
  const [swipePct, setSwipePct] = useState(55);
  const swipeRef = useRef<HTMLDivElement>(null);
  const darkMode = theme === 'dark';
  const isFanOpen = fanHovered || fanPinned;

  const coreFanTools = [
    'Figma',
    'FigJam',
    'Notion',
    'Maze Testing',
    'Blender 4.5',
    'Spline 3D',
    'Loom',
    'Jira',
    'GitHub',
    'Vercel',
  ]
    .map((n) => SKILLS.find((s) => s.name === n))
    .filter((s): s is SkillItem => Boolean(s));

  const updateSwipe = (clientX: number) => {
    const el = swipeRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setSwipePct(Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <section
      id="craft"
      className="relative z-10 max-w-[1440px] mx-auto px-5 md:px-10 py-20 flex flex-col gap-8 overflow-hidden"
    >
      {/* Compact Header */}
      <div className="max-w-[680px] border-b pb-5" style={{ borderColor: 'var(--border)' }}>
        <span
          className="font-mono text-xs font-semibold tracking-[0.14em] uppercase block mb-2"
          style={{ color: 'var(--accent)' }}
        >
          {t.skillsEyebrow}
        </span>
        <h2 className="mb-1.5">{t.skillsTitle}</h2>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
          Click any icon to view how I work with it across every project.
        </p>
      </div>

      {/* Compact Left-to-Right Moving Skills Marquee (Real Icon/Favicon + Title ONLY!) */}
      <div
        className="marquee-shell relative w-full py-3 -mx-5 px-5 md:-mx-10 md:px-10 overflow-hidden"
        aria-label="Skills moving left to right"
      >
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-16 z-10"
          style={{ background: 'linear-gradient(90deg, var(--bg), transparent)' }}
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-16 z-10"
          style={{ background: 'linear-gradient(270deg, var(--bg), transparent)' }}
        />

        <div className="kinetic-row-right gap-3.5 items-center">
          {[...SKILLS, ...SKILLS].map((sk, idx) => {
            const active = selectedSkill?.name === sk.name;
            return (
              <motion.button
                key={`${sk.name}-${idx}`}
                type="button"
                whileHover={{ y: -4, scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setSelectedSkill(active ? null : sk)}
                className="inline-flex items-center gap-3 rounded-2xl border px-4 py-3 shrink-0 shadow-sm transition-colors hover:border-[var(--accent)]"
                style={{
                  backgroundColor: active ? 'var(--surface)' : 'var(--surface-elevated)',
                  borderColor: active ? sk.color : 'var(--border)',
                  borderBottomWidth: 3,
                  borderBottomColor: sk.color,
                }}
              >
                <SkillBrandIcon skill={sk} sizeClass="w-5 h-5" darkMode={darkMode} />
                <span className="text-sm font-bold whitespace-nowrap" style={{ color: 'var(--fg)' }}>
                  {sk.name}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Expanded Compact Explorer: Opens cleanly on click showing Real Icon + Skill Working + ALL 20 skills */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            key="skill-explorer"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={SPRING_SPATIAL}
            className="rounded-3xl border p-6 md:p-7 shadow-xl flex flex-col gap-6"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: selectedSkill.color,
            }}
          >
            {/* Active Skill Real Icon + How It Works */}
            <div
              className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b pb-5"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-start gap-4">
                <div
                  className="h-14 w-14 rounded-2xl flex items-center justify-center shrink-0 shadow-md border"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: `${selectedSkill.color}55`,
                  }}
                >
                  <SkillBrandIcon
                    key={`hero-${selectedSkill.name}`}
                    skill={selectedSkill}
                    sizeClass="w-8 h-8"
                    darkMode={darkMode}
                  />
                </div>
                <div>
                  <h3 className="text-2xl mb-1">{selectedSkill.name}</h3>
                  <p
                    className="text-[15px] leading-relaxed max-w-[680px]"
                    style={{ color: 'var(--muted)' }}
                  >
                    {selectedSkill.working}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                aria-label="Close skill details"
                className="h-9 w-9 rounded-full border flex items-center justify-center shrink-0 hover:border-[var(--accent)]"
                style={{ borderColor: 'var(--border)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* All 20 Skills — Real Icon/Favicon + Title Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
              {SKILLS.map((sk) => {
                const isSel = selectedSkill.name === sk.name;
                return (
                  <button
                    key={sk.name}
                    type="button"
                    onClick={() => setSelectedSkill(sk)}
                    className="inline-flex items-center gap-2 sm:gap-2.5 rounded-xl border px-2.5 sm:px-3 py-2 text-left transition-colors hover:border-[var(--accent)]"
                    style={{
                      backgroundColor: isSel ? 'var(--surface)' : 'transparent',
                      borderColor: isSel ? sk.color : 'var(--border)',
                    }}
                  >
                    <SkillBrandIcon skill={sk} sizeClass="w-4 h-4" darkMode={darkMode} />
                    <span className="text-[11px] sm:text-xs font-semibold whitespace-nowrap truncate">{sk.name}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Balanced Row: Wireframe <-> Production UI Slider + Responsive Tool Fan + My Honest Workflow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          className="lg:col-span-6 rounded-2xl border p-6 flex flex-col gap-4"
          style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <h4>{t.compareTitle}</h4>
            <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>
              {Math.round(swipePct)}% UI · ←/→
            </span>
          </div>

          <div
            ref={swipeRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              updateSwipe(e.clientX);
            }}
            onPointerMove={(e) => e.buttons === 1 && updateSwipe(e.clientX)}
            onKeyDown={(e) => {
              const stepAmt = e.shiftKey ? 15 : 5;
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                setSwipePct((p) => Math.min(92, p + stepAmt));
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                setSwipePct((p) => Math.max(8, p - stepAmt));
              } else if (e.key === 'Home') {
                e.preventDefault();
                setSwipePct(8);
              } else if (e.key === 'End') {
                e.preventDefault();
                setSwipePct(92);
              }
            }}
            className="relative flex-1 min-h-[175px] rounded-xl border overflow-hidden cursor-ew-resize select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
            role="slider"
            aria-label="Compare wireframe and production UI"
            aria-valuemin={8}
            aria-valuemax={92}
            aria-valuenow={Math.round(swipePct)}
            tabIndex={0}
          >
            <div className="absolute inset-0 spatial-grid p-5 flex flex-col justify-between">
              <span className="font-mono text-xs uppercase" style={{ color: 'var(--muted)' }}>
                Wireframe Layout
              </span>
              <div
                className="h-12 rounded-lg border-2 border-dashed flex items-center justify-center font-mono text-xs"
                style={{ borderColor: 'var(--muted)', color: 'var(--muted)' }}
              >
                8pt Grid · 44px Targets
              </div>
              <span className="font-mono text-xs" style={{ color: 'var(--muted)' }}>
                Drag ↔ or use arrow keys
              </span>
            </div>

            <div
              className="absolute inset-0 p-5 flex flex-col justify-between"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                clipPath: `inset(0 ${100 - swipePct}% 0 0)`,
              }}
            >
              <span
                className="font-mono text-xs font-semibold uppercase"
                style={{ color: 'var(--accent)' }}
              >
                Production UI
              </span>
              <div
                className="h-12 rounded-lg px-4 flex items-center text-sm font-semibold"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                WCAG AA+ Contrast Verified
              </div>
              <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent-success)' }}>
                ✓ Ready for handoff
              </span>
            </div>

            <div
              className="absolute top-0 bottom-0 w-[2px] pointer-events-none"
              style={{ left: `${swipePct}%`, backgroundColor: 'var(--accent)' }}
            >
              <div
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full flex items-center justify-center font-mono text-xs font-bold shadow-lg"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                ↔
              </div>
            </div>
          </div>
        </div>

        <div
          className="lg:col-span-6 rounded-2xl border p-6 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--accent)',
          }}
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div
                className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3>{t.honestHeading}</h3>
            </div>
            <p className="text-sm md:text-[15px] leading-relaxed" style={{ color: 'var(--fg)' }}>
              {PROFILE.aiHonestyStatement}
            </p>
          </div>

          {/* Responsive Interactive Tool Stack Fan (arc spring on toggle/hover, clean wrapping grid on narrow mobile) */}
          <div
            className="pt-3 border-t flex flex-col gap-3"
            style={{ borderColor: 'var(--border)' }}
            onMouseEnter={() => setFanHovered(true)}
            onMouseLeave={() => setFanHovered(false)}
          >
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setFanPinned((v) => !v)}
                aria-expanded={isFanOpen}
                aria-pressed={fanPinned}
                className="inline-flex items-center gap-2 min-h-[38px] rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-colors hover:border-[var(--accent)]"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: isFanOpen ? 'var(--accent)' : 'var(--border)',
                  color: 'var(--fg)',
                }}
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                <span>
                  {fanPinned
                    ? 'Pinned · Core Tool Stack (10)'
                    : isFanOpen
                    ? 'Pin Core Tool Stack (10)'
                    : 'Fan Out Core Tool Stack (10)'}
                </span>
              </button>
              <span className="hidden sm:inline font-mono text-[10px]" style={{ color: 'var(--muted)' }}>
                Tap any icon to inspect
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(isFanOpen ? coreFanTools : coreFanTools.slice(0, 6)).map((tool, idx) => (
                <motion.button
                  key={tool.name}
                  type="button"
                  layout
                  initial={reducedMotion ? undefined : { opacity: 0, scale: 0.78, rotate: -6 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    rotate: isFanOpen && !reducedMotion ? (idx - 4.5) * 1.4 : 0,
                  }}
                  whileHover={reducedMotion ? undefined : { y: -4, scale: 1.08, rotate: 0 }}
                  transition={{ ...SPRING_SPATIAL, delay: isFanOpen ? idx * 0.025 : 0 }}
                  onClick={() => setSelectedSkill(tool)}
                  title={tool.name}
                  aria-label={`Inspect ${tool.name}`}
                  className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border px-2.5 py-1.5 shadow-sm hover:border-[var(--accent)]"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: selectedSkill?.name === tool.name ? tool.color : 'var(--border)',
                  }}
                >
                  <SkillBrandIcon skill={tool} sizeClass="w-4 h-4" darkMode={darkMode} />
                  {isFanOpen && (
                    <span className="text-[11px] font-semibold whitespace-nowrap">{tool.name}</span>
                  )}
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
