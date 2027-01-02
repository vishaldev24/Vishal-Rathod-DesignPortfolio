import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Accessibility,
  BarChart3,
  Blocks,
  Code2,
  Compass,
  Cpu,
  Figma,
  FileCode2,
  FileText,
  Gauge,
  GitBranch,
  Layers,
  LayoutDashboard,
  Palette,
  Rocket,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { useWalkthrough } from '../context/WalkthroughContext';
import { useSectionActive } from '../hooks/useSectionActive';
import { SPRING_SPATIAL } from './SpatialPrimitives';

type SkillCategoryKey = 'Design' | 'UX Process' | 'Systems & Accessibility' | 'Code & AI';

interface SkillItem {
  name: string;
  category: SkillCategoryKey;
  icon: React.FC<{ className?: string; style?: React.CSSProperties }>;
  iconUrl?: string;
  faviconUrl?: string;
  invertInDark?: boolean;
  color: string;
  working: string;
}

const CATEGORY_META: Record<
  SkillCategoryKey,
  { color: string; desc: string }
> = {
  Design: {
    color: '#006E8B',
    desc: 'Visual UI systems, prototyping, and interaction craft.',
  },
  'UX Process': {
    color: '#6222C4',
    desc: 'Research, journey mapping, wireframes, and edge states.',
  },
  'Systems & Accessibility': {
    color: '#046C4E',
    desc: 'Variables, WCAG 2.2 AA compliance, audits, and dev handoff.',
  },
  'Code & AI': {
    color: '#8A5A00',
    desc: 'Frontend literacy, AI-assisted workflows, deployment, and analytics.',
  },
};

const CATEGORY_ORDER: SkillCategoryKey[] = [
  'Design',
  'UX Process',
  'Systems & Accessibility',
  'Code & AI',
];

/* Organized directly from original portfolio_26 git commits (80ebe48 / ab0a3c1)
   with Blender, Spline, Maze, Root-Cause QA, Jira, and Loom removed per request. */
const SKILLS: SkillItem[] = [
  // 1. Design
  {
    name: 'Figma',
    category: 'Design',
    icon: Figma,
    iconUrl: 'https://cdn.simpleicons.org/figma/F24E1E',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=figma.com&sz=64',
    color: '#F24E1E',
    working: 'Components, variants, Auto Layout, interactive prototypes, and clean Dev Mode handoff files.',
  },
  {
    name: 'FigJam',
    category: 'Design',
    icon: Compass,
    iconUrl: 'https://cdn.simpleicons.org/figma/A259FF',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=figma.com&sz=64',
    color: '#7C3AED',
    working: 'Map user journeys, synthesize research clusters, and align product assumptions visually before UI starts.',
  },
  {
    name: 'Figma AI',
    category: 'Design',
    icon: Sparkles,
    iconUrl: 'https://cdn.simpleicons.org/figma/1ABCFE',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=figma.com&sz=64',
    color: '#0284C7',
    working: 'Use Figma AI (Agent, Make) to accelerate early layout scaffolding while keeping final design judgment hands-on.',
  },
  {
    name: 'Auto Layout',
    category: 'Design',
    icon: LayoutDashboard,
    color: '#006E8B',
    working: 'Build responsive frames and reusable component libraries that resize smoothly across phone and desktop.',
  },
  {
    name: 'Prototyping & Motion',
    category: 'Design',
    icon: Palette,
    color: '#006E8B',
    working: 'Validate interaction flows, transitions, and micro-states before engineering starts.',
  },

  // 2. UX Process
  {
    name: 'User Research',
    category: 'UX Process',
    icon: Users,
    color: '#6222C4',
    working: 'Conduct informal user interviews to uncover real distrust and friction — like the Aurakshan tracking pivot.',
  },
  {
    name: 'Empathy Mapping',
    category: 'UX Process',
    icon: Layers,
    color: '#6222C4',
    working: 'Organize user pain points, motivations, and environmental constraints before framing solutions.',
  },
  {
    name: 'User Flows',
    category: 'UX Process',
    icon: Workflow,
    color: '#6222C4',
    working: 'Map happy paths, journey steps, dropouts, and recovery paths so engineers never guess missing states.',
  },
  {
    name: 'Wireframing',
    category: 'UX Process',
    icon: FileText,
    color: '#6222C4',
    working: 'Structure low-to-mid fidelity layouts fast to test hierarchy and task clarity before visual polish.',
  },
  {
    name: 'Info Architecture',
    category: 'UX Process',
    icon: Blocks,
    color: '#6222C4',
    working: 'Keep navigation shallow, logical, and predictable — critical on mobile and low-literacy workflows.',
  },

  // 3. Systems & Accessibility
  {
    name: 'Design Tokens',
    category: 'Systems & Accessibility',
    icon: Blocks,
    iconUrl: 'https://cdn.simpleicons.org/figma/0ACF83',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=figma.com&sz=64',
    color: '#046C4E',
    working: 'Structure semantic color, spacing, and mode variables — 62 variables & 2,244+ bindings in Repairo.',
  },
  {
    name: 'WCAG 2.2 AA',
    category: 'Systems & Accessibility',
    icon: Accessibility,
    iconUrl: 'https://cdn.simpleicons.org/w3c/005A9C',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=w3.org&sz=64',
    invertInDark: true,
    color: '#046C4E',
    working: 'Check color contrast (4.5:1+), 44px touch targets, keyboard focus rings, and plain-language labels.',
  },
  {
    name: 'Lighthouse',
    category: 'Systems & Accessibility',
    icon: Gauge,
    iconUrl: 'https://cdn.simpleicons.org/lighthouse/F44B21',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=developer.chrome.com&sz=64',
    color: '#D9461E',
    working: 'Audit live builds for accessibility and performance — e.g. 98/100 A11y on Aurakshan.',
  },
  {
    name: 'Dev Handoff',
    category: 'Systems & Accessibility',
    icon: FileCode2,
    color: '#046C4E',
    working: 'Document spacing, component specs, annotations, and edge states cleanly inside Figma Dev Mode.',
  },
  {
    name: 'Notion',
    category: 'Systems & Accessibility',
    icon: FileText,
    iconUrl: 'https://cdn.simpleicons.org/notion/0E1117',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=notion.so&sz=64',
    invertInDark: true,
    color: '#434A59',
    working: 'Maintain PRDs, design checklists, UX decision logs, and clear collaboration specs.',
  },

  // 4. Code & AI
  {
    name: 'React.js',
    category: 'Code & AI',
    icon: Code2,
    iconUrl: 'https://cdn.simpleicons.org/react/087EA4',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=react.dev&sz=64',
    color: '#087EA4',
    working: 'Frontend literacy for reading component props, inspecting live UI, and collaborating smoothly with engineers.',
  },
  {
    name: 'HTML / CSS',
    category: 'Code & AI',
    icon: FileCode2,
    iconUrl: 'https://cdn.simpleicons.org/html5/E34F26',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=developer.mozilla.org&sz=64',
    color: '#E34F26',
    working: 'Semantic markup, responsive layouts, CSS tokens, and accessible focus states.',
  },
  {
    name: 'Tailwind CSS',
    category: 'Code & AI',
    icon: Palette,
    iconUrl: 'https://cdn.simpleicons.org/tailwindcss/06B6D4',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=tailwindcss.com&sz=64',
    color: '#0891B2',
    working: 'Translate spacing scales, typography tokens, and responsive breakpoints consistently in web prototypes.',
  },
  {
    name: 'JavaScript',
    category: 'Code & AI',
    icon: Code2,
    iconUrl: 'https://cdn.simpleicons.org/javascript/C9A500',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=developer.mozilla.org&sz=64',
    color: '#8A5A00',
    working: 'Basic web literacy for validating interactive states and reviewing AI-generated prototype behavior.',
  },
  {
    name: 'GitHub',
    category: 'Code & AI',
    icon: GitBranch,
    iconUrl: 'https://cdn.simpleicons.org/github/0E1117',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=github.com&sz=64',
    invertInDark: true,
    color: '#0E1117',
    working: 'Version-control prototypes, manage branches cleanly, and connect deployments to Vercel.',
  },
  {
    name: 'Vercel',
    category: 'Code & AI',
    icon: Rocket,
    iconUrl: 'https://cdn.simpleicons.org/vercel/0E1117',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=vercel.com&sz=64',
    invertInDark: true,
    color: '#0E1117',
    working: 'Deploy live prototypes quickly so flows can be tested directly on real mobile devices.',
  },
  {
    name: 'Claude AI',
    category: 'Code & AI',
    icon: Cpu,
    iconUrl: 'https://cdn.simpleicons.org/claude/D97757',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=claude.ai&sz=64',
    color: '#B4532E',
    working: 'AI-assisted synthesis, critique, and code execution while I own product judgment and QA review.',
  },
  {
    name: 'Lovable',
    category: 'Code & AI',
    icon: Code2,
    faviconUrl: 'https://www.google.com/s2/favicons?domain=lovable.dev&sz=64',
    color: '#7C3AED',
    working: 'Turn validated UX concepts into interactive web showcases fast for testing and review.',
  },
  {
    name: 'Google Analytics',
    category: 'Code & AI',
    icon: BarChart3,
    iconUrl: 'https://cdn.simpleicons.org/googleanalytics/E37400',
    faviconUrl: 'https://www.google.com/s2/favicons?domain=analytics.google.com&sz=64',
    color: '#C25E00',
    working: 'Track basic page views and case study link clicks to understand how visitors navigate portfolio work.',
  },
];

/** Renders real official image icon → favicon fallback → crisp Lucide fallback (zero broken images ever). */
const SkillBrandIcon: React.FC<{
  skill: SkillItem;
  sizeClass?: string;
  darkMode: boolean;
}> = ({ skill, sizeClass = 'w-5 h-5', darkMode }) => {
  const [stage, setStage] = useState<'primary' | 'favicon' | 'lucide'>(
    skill.iconUrl ? 'primary' : skill.faviconUrl ? 'favicon' : 'lucide'
  );

  const Icon = skill.icon;
  const imgSrc =
    stage === 'primary' ? skill.iconUrl : stage === 'favicon' ? skill.faviconUrl : undefined;

  if (stage === 'lucide' || !imgSrc) {
    return (
      <Icon
        className={`${sizeClass} shrink-0`}
        style={{ color: darkMode ? '#F4F6FA' : skill.color }}
      />
    );
  }

  return (
    <img
      src={imgSrc}
      alt=""
      aria-hidden="true"
      width={20}
      height={20}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => {
        if (stage === 'primary' && skill.faviconUrl) setStage('favicon');
        else setStage('lucide');
      }}
      className={`${sizeClass} shrink-0 object-contain rounded-[4px] ${
        darkMode && skill.invertInDark ? 'brightness-0 invert' : ''
      }`}
    />
  );
};

export const CraftLab3D: React.FC = () => {
  const { t, theme, reducedMotion } = useWalkthrough();
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<SkillCategoryKey | 'All'>('All');
  const [swipePct, setSwipePct] = useState(55);
  const swipeRef = useRef<HTMLDivElement>(null);
  const craftRef = useRef<HTMLElement>(null);
  const isCraftActive = useSectionActive(craftRef);
  const darkMode = theme === 'dark';

  const updateSwipe = (clientX: number) => {
    const el = swipeRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setSwipePct(Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100)));
  };

  const visibleCategories =
    activeCategory === 'All' ? CATEGORY_ORDER : [activeCategory];

  return (
    <section
      ref={craftRef}
      id="craft"
      className={`relative z-10 max-w-[1440px] mx-auto px-5 md:px-10 py-20 flex flex-col gap-8 overflow-hidden${isCraftActive ? '' : ' section-paused'}`}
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
          Click any icon to explore your organized skills across Design, UX Process, Systems &amp; Accessibility, and Code &amp; AI.
        </p>
      </div>

      {/* Compact Left-to-Right Moving Skills Marquee (Real Icon/Favicon + Title ONLY) */}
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
                whileHover={reducedMotion ? undefined : { y: -4, scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  if (active) {
                    setSelectedSkill(null);
                  } else {
                    setSelectedSkill(sk);
                    setActiveCategory('All');
                  }
                }}
                className="inline-flex items-center gap-3 min-h-[46px] rounded-2xl border px-4 py-2.5 shrink-0 shadow-sm transition-colors hover:border-[var(--accent)]"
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

      {/* Expanded Classified Explorer: Grouped into the 4 original portfolio_26 categories! */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            key="skill-explorer"
            initial={{ opacity: 0, y: -12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.985 }}
            transition={SPRING_SPATIAL}
            className="rounded-3xl border p-5 sm:p-7 shadow-xl flex flex-col gap-6"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: selectedSkill.color,
            }}
          >
            {/* Active Skill Detail Header */}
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
                  <span
                    className="font-mono text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--accent)' }}
                  >
                    {selectedSkill.category}
                  </span>
                  <h3 className="text-2xl mb-1">{selectedSkill.name}</h3>
                  <p
                    className="text-sm sm:text-[15px] leading-relaxed max-w-[680px]"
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
                className="h-10 w-10 rounded-full border flex items-center justify-center shrink-0 hover:border-[var(--accent)]"
                style={{ borderColor: 'var(--border)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Skill categories">
              {(['All', ...CATEGORY_ORDER] as const).map((cat) => {
                const isAct = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isAct}
                    onClick={() => setActiveCategory(cat)}
                    className="min-h-[36px] rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-colors"
                    style={{
                      backgroundColor: isAct ? 'var(--accent)' : 'var(--surface)',
                      borderColor: isAct ? 'var(--accent)' : 'var(--border)',
                      color: isAct ? 'var(--accent-fg)' : 'var(--muted)',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* 4 Classified Skill Groups (Design · UX Process · Systems & Accessibility · Code & AI) */}
            <div
              className={`grid grid-cols-1 ${
                activeCategory === 'All' ? 'md:grid-cols-2 xl:grid-cols-4' : 'grid-cols-1'
              } gap-4`}
            >
              {visibleCategories.map((cat) => {
                const meta = CATEGORY_META[cat];
                const items = SKILLS.filter((s) => s.category === cat);
                return (
                  <div
                    key={cat}
                    className="rounded-2xl border p-4 flex flex-col gap-3"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <div>
                      <h4 className="text-xs font-mono font-bold uppercase tracking-[0.12em]" style={{ color: 'var(--accent)' }}>
                        {cat} ({items.length})
                      </h4>
                      <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                        {meta.desc}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {items.map((sk) => {
                        const isSel = selectedSkill.name === sk.name;
                        return (
                          <button
                            key={sk.name}
                            type="button"
                            onClick={() => setSelectedSkill(sk)}
                            className="inline-flex items-center gap-2 min-h-[38px] rounded-xl border px-3 py-1.5 text-left transition-colors hover:border-[var(--accent)]"
                            style={{
                              backgroundColor: isSel ? 'var(--surface-elevated)' : 'transparent',
                              borderColor: isSel ? sk.color : 'var(--border)',
                              boxShadow: isSel ? `0 0 0 1px ${sk.color}44` : undefined,
                            }}
                          >
                            <SkillBrandIcon skill={sk} sizeClass="w-4 h-4" darkMode={darkMode} />
                            <span className="text-xs font-semibold whitespace-nowrap">{sk.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Balanced Row: Wireframe <-> Production UI Slider + My Honest Workflow */}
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
          className="lg:col-span-6 rounded-2xl border p-6 flex flex-col justify-center gap-3"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--accent)',
          }}
        >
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
      </div>
    </section>
  );
};
