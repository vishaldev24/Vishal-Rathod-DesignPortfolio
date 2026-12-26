export interface StudioProject {
  id:
    | 'repairo'
    | 'aurakshan'
    | 'tarang'
    | 'fruit-counter'
    | 'meridian'
    | 'zhb-gta';
  index: string;
  title: string;
  subtitle: string;
  category: string;
  ownershipType: 'ux-led' | 'ai-directed';
  ownershipLabel: string;
  role: string;
  timeline: string;
  summary: string;
  problem: string;
  solution: string;
  impact: string;
  skills: string[];
  coverImageUrl?: string;
  caseStudyUrl?: string;
  prototypeUrl?: string;
  githubUrl?: string;
  accentColor: string;
}

export interface TimelineChapter {
  id: string;
  index: string;
  period: string;
  title: string;
  subtitle: string;
  metric: string;
  detail: string;
}

export const RESUME_PDF_URL = '/assets/aistudio/vishal_rathod_2k26R_1204ed82.pdf';

export const PORTFOLIO_PROFILE = {
  name: 'Vishal Rathod',
  roleTitle: 'Product Designer (UI/UX)',
  headline: 'I design what doesn’t break.',
  tagline:
    'Product Designer bringing 3+ years of TV manufacturing QA leadership to digital products — directing UX strategy, accessible Figma systems, and AI-assisted prototypes.',
  location: 'Hyderabad, India · Onsite, Hybrid & Remote',
  availability: 'Available Immediately',
  email: 'vishaldev2401@gmail.com',
  phone: '+91 63032 04956',
  linkedin: 'https://linkedin.com/in/vishal-rathod-productdesigner',
  github: 'https://github.com/vishaldev24',
  portfolioUrl: 'https://portfolio-26-azure-five.vercel.app',
  aiHonestyStatement:
    'Full transparency: my core craft is product thinking, UX flows, Figma systems, accessibility, and quality review. For code-heavy web and 3D builds (including this portfolio, Fruit Counter, and ZHB GTA), I direct the product decisions, critique, and testing while AI tools (Figma AI, Claude, Lovable, Stitch, Antigravity) handle the engineering execution.',
  stats: [
    { value: '30% → 10%', label: 'Defect rate reduced in QA leadership' },
    { value: '85', label: 'System screens designed (Repairo)' },
    { value: '2,244+', label: 'Figma token-referenced fill bindings' },
    { value: '98/100', label: 'Lighthouse A11y (Aurakshan)' },
  ],
};

export const HONEST_SKILLS = [
  {
    index: '01',
    title: 'Product & UX Design',
    accent: '#3B82F6',
    items: [
      'Problem framing & user flows',
      'Information architecture & wireframing',
      'Informal user interviews & empathy maps',
      'Low-literacy & high-stress UX patterns',
      'Edge-case, empty & error state design',
    ],
  },
  {
    index: '02',
    title: 'Design Systems & Figma',
    accent: '#6366F1',
    items: [
      'Figma Variables & Auto Layout',
      '62+ variables / 2,244+ token bindings',
      'Reusable component libraries (80–175+)',
      'Figma Dev Mode specs & annotations',
      'Responsive breakpoint planning',
    ],
  },
  {
    index: '03',
    title: 'Quality & Accessibility',
    accent: '#06B6D4',
    items: [
      'WCAG 2.2 AA contrast & focus practice',
      'Root-cause analysis & golden samples',
      'Structured QA testing & bug triage',
      'Usability checks (Maze) & Lighthouse',
      'Training teams (40+ QA inspectors)',
    ],
  },
  {
    index: '04',
    title: 'AI-Directed Prototyping',
    accent: '#F59E0B',
    items: [
      'Product direction, critique & iteration',
      'Prompt-guided prototyping (not hand-coding)',
      'Figma AI, Claude, Lovable, Stitch & Antigravity',
      'Verifying AI outputs against real sources',
      'Testing live builds on mobile & desktop',
    ],
  },
];

export const ORIGIN_CHAPTERS: TimelineChapter[] = [
  {
    id: 'civil',
    index: '01',
    period: 'FEB 2019',
    title: 'Civil Engineering Diploma',
    subtitle: 'Ratnapuri Institutions of Technology',
    metric: '80% Distinction',
    detail: 'First Class with Distinction — trained my eye for blueprints, tolerances, and structural clarity.',
  },
  {
    id: 'qa',
    index: '02',
    period: '2020 — 2023',
    title: 'QA Inspector & Sub-Leader',
    subtitle: 'Radiant Appliances · 35+ Inspectors',
    metric: '30% → 10%',
    detail:
      'TV lines for Samsung, Xiaomi, OnePlus, Nokia, Motorola, Panasonic, Itel & Lloyd. Cut defect rates and trained 40+ inspectors.',
  },
  {
    id: 'ux',
    index: '03',
    period: '2023 — 2025',
    title: 'UX & Frontend Foundations',
    subtitle: 'Google UX · Skillshare Figma · freeCodeCamp',
    metric: '5 Certifications',
    detail:
      'Structured transition into product design, Figma systems, accessibility standards, and basic web literacy to collaborate clearly with engineers.',
  },
  {
    id: 'present',
    index: '04',
    period: '2025 — 2026',
    title: 'UX & AI-Directed Builds',
    subtitle: 'Case Studies + Interactive Prototypes',
    metric: '6 Featured Works',
    detail:
      'Leading UX strategy and Figma systems directly, while directing AI tools to bring ambitious interactive concepts to life and QA-testing every detail.',
  },
];

export const PROJECTS: StudioProject[] = [
  {
    id: 'repairo',
    index: '01',
    title: 'Repairo',
    subtitle: 'Low-Literacy Local Repair Job Management',
    category: 'B2B SaaS · Core UX Case Study',
    ownershipType: 'ux-led',
    ownershipLabel: 'UX & Figma System (Hands-On)',
    role: 'Product & Design Systems Designer',
    timeline: '2026',
    summary:
      'An 85-screen mobile workflow built so local repair technicians with limited reading comfort can log jobs using photos, visual icons, and a numeric cost pad instead of typing.',
    problem:
      'Text-heavy job tracking forms created high friction on noisy, sunlit shop floors for workers with limited reading comfort.',
    solution:
      'Designed photo-first capture, clear hardware icon tiles, and a large-key numpad cost entry across 85 documented Figma screens.',
    impact:
      '62 Figma variables, 175+ reusable assets, and 2,244+ token-referenced fill bindings structured for Dev Mode handoff.',
    skills: ['Low-Literacy UX', 'Figma Variables', 'Auto Layout', 'Dev Mode Specs'],
    caseStudyUrl: 'https://repairo-case-showcase.lovable.app',
    prototypeUrl: 'https://action-flee-78878932.figma.site/',
    accentColor: '#38BDF8',
  },
  {
    id: 'aurakshan',
    index: '02',
    title: 'Aurakshan & Drishti',
    subtitle: 'Consent-Gated Personal Safety Ecosystem',
    category: 'Safety Ecosystem · Core UX Case Study',
    ownershipType: 'ux-led',
    ownershipLabel: 'UX Research & UI (Hands-On)',
    role: 'Lead UX/UI Designer',
    timeline: '2026',
    summary:
      'Personal safety app for urban Indian women redesigned after 8 informal conversations exposed distrust of always-on AI tracking — pivoting to consent-gated check-ins, a 12-second cancel SOS window, and guided deepfake reporting (Drishti).',
    problem:
      'Women needed a trustworthy safety tool without feeling constantly monitored by background surveillance.',
    solution:
      'Replaced passive tracking with explicit consent states, one-tap SOS with a 12-second cancel buffer, and calm step-by-step Drishti abuse reporting across 32 high-stress screens.',
    impact: '98/100 Lighthouse accessibility score on the live prototype (automated check).',
    skills: ['User Interviews', 'Trauma-Informed UX', 'High-Stress UI', 'WCAG 2.2 AA'],
    caseStudyUrl: 'https://aurakshan-cs-safe.lovable.app/',
    prototypeUrl: 'https://memory-vary-27909173.figma.site/',
    accentColor: '#818CF8',
  },
  {
    id: 'tarang',
    index: '03',
    title: 'Tarang',
    subtitle: 'Intent-First Ethical Social Concept',
    category: 'B2C Social · Core UX Case Study',
    ownershipType: 'ux-led',
    ownershipLabel: 'UX Strategy & Figma System (Hands-On)',
    role: 'End-to-End Product Designer',
    timeline: '2025',
    summary:
      'Mobile-first social networking concept replacing infinite algorithmic noise with explicit intent modes, Shield content filters, Calm Mode, and Eco Mode.',
    problem:
      'Conventional feeds optimize for passive scrolling and badge urgency instead of user wellbeing or original intent.',
    solution:
      'Elevated Shield controls out of buried settings into primary navigation alongside natural session boundaries and reduced-motion states.',
    impact: '20+ mobile-first screens and 80+ reusable Figma components with documented spacing scales.',
    skills: ['Product Strategy', 'Design System', 'Mobile-First UI', 'Documented Pivot'],
    coverImageUrl: '/projects/tarang-home.png',
    caseStudyUrl: 'https://tarang-case-study.vercel.app',
    prototypeUrl: 'https://revamp-shush-22720965.figma.site/',
    githubUrl: 'https://github.com/vishaldev24/tarang-case-study',
    accentColor: '#3B82F6',
  },
  {
    id: 'fruit-counter',
    index: '04',
    title: 'Fruit Counter',
    subtitle: 'Indian Fresh Fruit Market Concept & Checkout Flow',
    category: 'E-Commerce Concept · AI-Assisted Build',
    ownershipType: 'ai-directed',
    ownershipLabel: 'UX Direction · AI-Assisted Build',
    role: 'Product Direction, UX Decisions & QA',
    timeline: 'Dec 2026',
    summary:
      'Fresh produce ordering concept featuring 30 Indian fruits, whole/cut visual previews, rotary dial navigation, and demo UPI/Card checkout. I directed the product flows, aesthetic, and QA review while AI tools handled the web & 3D code.',
    problem:
      'Quick-commerce apps present fresh produce like flat SKU grids, hiding ripeness, cut views, and seasonal context.',
    solution:
      'Directed a visual-first browsing experience with whole/cut photo comparisons, dynamic fruit color moods, and a complete checkout flow with contrast checks.',
    impact:
      'Live interactive demo with documented flows, PRD, and QA bug triage (QA-01–QA-06). Code executed with AI assistance.',
    skills: ['Product Direction', 'E-Commerce UX', 'QA Review', 'AI-Assisted Prototyping'],
    coverImageUrl: '/projects/fruit-alphonso.jpg',
    prototypeUrl: 'https://fruitcounter-project.vercel.app',
    githubUrl: 'https://github.com/vishaldev24/Fruitcounter-project',
    accentColor: '#F59E0B',
  },
  {
    id: 'meridian',
    index: '05',
    title: 'Meridian',
    subtitle: 'Rapid Fintech Dashboard Sprint',
    category: 'Fintech Concept · AI-Assisted Sprint',
    ownershipType: 'ai-directed',
    ownershipLabel: 'UX Direction · v0 Sprint',
    role: 'Product Designer (Sprint Direction)',
    timeline: '2026',
    summary:
      'Personal finance dashboard exploring daily spend tracking, category budgets, and transaction history — built in a 15-minute v0 → Vercel sprint to test rapid concept validation.',
    problem:
      'Exploring how quickly clear financial hierarchy can move from idea to testable browser UI.',
    solution:
      'Directed clean spending summaries, budget progress bars, and itemized transaction layouts using AI-assisted prototyping.',
    impact: 'Lighthouse: 98 Performance · 94 Accessibility · 100 Best Practices · 100 SEO.',
    skills: ['Fintech IA', 'Rapid Validation', 'Lighthouse Audit', 'AI-Assisted Prototyping'],
    prototypeUrl: 'https://meridian-sage-six.vercel.app/',
    accentColor: '#2DD4BF',
  },
  {
    id: 'zhb-gta',
    index: '06',
    title: 'Zaheerabad Explorer',
    subtitle: 'Local Town Spatial Exploration Concept',
    category: 'Interactive Exploration · AI-Assisted Build',
    ownershipType: 'ai-directed',
    ownershipLabel: 'Creative Direction · AI-Assisted Build',
    role: 'Creative Direction, Testing & Feedback',
    timeline: 'Dec 2026',
    summary:
      'An interactive 3D exploration concept of my hometown Zaheerabad, Telangana. I directed the landmark choices, camera feel, and mobile control feedback while AI tools executed the 3D/web implementation.',
    problem:
      'Standard 2D maps flatten the everyday character, scale, and landmarks of smaller Indian towns.',
    solution:
      'Guided an explorable browser concept highlighting real local landmarks, road corridors, and simplified mobile touch controls.',
    impact: 'Live interactive experiment showcasing creative direction and product QA. Code built with AI assistance.',
    skills: ['Creative Direction', 'Spatial UX Ideas', 'Mobile Controls QA', 'AI-Assisted Prototyping'],
    prototypeUrl: 'https://zhb-gta.vercel.app',
    githubUrl: 'https://github.com/vishaldev24/zhb-gta',
    accentColor: '#FB923C',
  },
];

export const CINEMA_CHAPTERS = [
  { id: 'reveal', num: '01', label: 'Reveal', hint: 'Drag to unveil · Scroll to orbit 360°' },
  { id: 'origin', num: '02', label: 'Origin', hint: 'Quality Systems → Digital Products' },
  { id: 'work', num: '03', label: 'Work', hint: 'Orbit & inspect 6 verified projects' },
  { id: 'craft', num: '04', label: 'Craft', hint: 'Real UX skills + honest AI workflow' },
  { id: 'contact', num: '05', label: 'Connect', hint: 'Available immediately · Hyderabad' },
] as const;

export type CinemaChapterId = (typeof CINEMA_CHAPTERS)[number]['id'];
