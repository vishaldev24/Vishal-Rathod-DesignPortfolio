export interface ThemeAccentPair {
  light: string;
  dark: string;
}

export interface ProjectRecord {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  ownershipType: 'ux-led' | 'ai-directed';
  ownershipLabel: string;
  role: string;
  timeline: string;
  summary: string;
  context: string;
  tradeoffs: string;
  craft: string;
  problem: string;
  solution: string;
  impact: string;
  skills: string[];
  accent: ThemeAccentPair;
  coverImage?: string;
  caseStudyUrl?: string;
  prototypeUrl?: string;
  githubUrl?: string;
  screenSubtitle: string;
  screenStat: string;
}

export interface OriginStop {
  id: string;
  index: string;
  period: string;
  title: string;
  subtitle: string;
  metric: string;
  detail: string;
  accent: string;
}

export const PROFILE = {
  name: 'Vishal Rathod',
  roleTitle: 'Product Designer (UI/UX)',
  headline: 'I design what doesn’t break.',
  tagline:
    'Product Designer bringing 3+ years of TV manufacturing QA leadership to digital products — directing UX strategy, accessible Figma systems, and AI-assisted prototypes.',
  ratio: '80% Product / UI/UX Design · 20% UI Engineering',
  location: 'Hyderabad, India · Onsite, Hybrid & Remote',
  availability: 'Available Immediately',
  email: 'vishaldev2401@gmail.com',
  phone: '+91 63032 04956',
  linkedin: 'https://linkedin.com/in/vishal-rathod-productdesigner',
  github: 'https://github.com/vishaldev24',
  resumeUrl: '/assets/vishal-rathod-resume.pdf',
  portraitUrl: '/assets/vishal-profile.jpg',
  aiHonestyStatement:
    'Full transparency: my core craft is product thinking, UX flows, Figma systems, accessibility, and quality review. For code-heavy web and 3D builds (including this portfolio, Fruit Counter, and Zaheerabad Explorer), I direct the product decisions, critique, and testing while AI tools (Figma AI, Claude, Lovable, Stitch, Antigravity) handle the engineering execution.',
  stats: [
    { value: '30% → 10%', label: 'Defect rate reduced in QA leadership' },
    { value: '85', label: 'System screens designed (Repairo)' },
    { value: '2,244+', label: 'Figma token-referenced bindings' },
    { value: '98/100', label: 'Lighthouse A11y (Aurakshan)' },
  ],
};

export const ORIGIN_STOPS: OriginStop[] = [
  {
    id: 'civil',
    index: '01',
    period: 'FEB 2019',
    title: 'Civil Engineering Diploma',
    subtitle: 'Ratnapuri Institutions of Technology',
    metric: '80% Distinction',
    detail:
      'First Class with Distinction — trained my eye for blueprints, tolerances, structural clarity, and disciplined documentation.',
    accent: '#FF4D00',
  },
  {
    id: 'qa',
    index: '02',
    period: '2020 — 2023',
    title: 'QA Inspector & Sub-Leader',
    subtitle: 'Radiant Appliances · 35+ Inspectors',
    metric: '30% → 10%',
    detail:
      'TV manufacturing lines for Samsung, Xiaomi, OnePlus, Nokia, Motorola, Panasonic, Itel & Lloyd. Cut defect rates with my team and trained 40+ inspectors.',
    accent: '#38BDF8',
  },
  {
    id: 'ux',
    index: '03',
    period: '2023 — 2025',
    title: 'UX & Frontend Foundations',
    subtitle: 'Google UX · Skillshare Figma · freeCodeCamp',
    metric: '5 Certifications',
    detail:
      'Structured career transition into product design, Figma systems, WCAG accessibility standards, and basic web literacy to collaborate clearly with engineers.',
    accent: '#10B981',
  },
  {
    id: 'present',
    index: '04',
    period: '2025 — 2026',
    title: 'UX & AI-Directed Builds',
    subtitle: 'Case Studies + 3D Interactive Prototypes',
    metric: '7 Featured Works',
    detail:
      'Leading UX strategy and Figma systems directly, while directing AI tools and Blender 4.5 assets to bring ambitious interactive concepts to life and QA-test every detail.',
    accent: '#A855F7',
  },
];

export const PROJECTS: ProjectRecord[] = [
  {
    id: 'repairo',
    index: '01',
    title: 'Repairo',
    subtitle: 'Low-Literacy Local Repair Gig Ecosystem',
    category: 'B2B SaaS · Core UX Case Study',
    ownershipType: 'ux-led',
    ownershipLabel: 'UX & Figma System (Hands-On)',
    role: 'Product & Design Systems Designer',
    timeline: '2026',
    summary:
      'An 85-screen mobile workflow connecting customers, independent technicians, and local hardware vendors — built so workers with limited reading comfort can log jobs using photos, visual icons, and a numeric cost pad.',
    context:
      'Independent repair technicians operate on noisy, sunlit shop floors using low-end Android phones. Existing text-heavy job sheets caused frequent logging friction and missed warranty documentation.',
    tradeoffs:
      'Cut multi-step free-text diagnosis notes and complex chart analytics from v1 in favor of rapid photo-first capture and a thumb-sized numpad — prioritizing 10-second entry speed over exhaustive metadata.',
    craft:
      'Architected 85 documented Figma screens backed by 62 semantic Variables, 175+ reusable assets, and 2,244+ token-referenced fill bindings structured for clean Dev Mode handoff.',
    problem:
      'Text-heavy job tracking forms created high friction on noisy, sunlit shop floors for workers with limited reading comfort.',
    solution:
      'Designed photo-first capture, clear hardware icon tiles, and a large-key numpad cost entry across 85 documented Figma screens.',
    impact:
      '62 Figma variables, 175+ reusable assets, and 2,244+ token-referenced fill bindings structured for Dev Mode handoff.',
    skills: ['Low-Literacy UX', 'Figma Variables', 'Auto Layout', 'Dev Mode Specs'],
    caseStudyUrl: 'https://repairo-case-showcase.lovable.app',
    prototypeUrl: 'https://action-flee-78878932.figma.site/',
    accent: { light: '#0369A1', dark: '#38BDF8' },
    screenSubtitle: 'Customers · Technicians · Vendors',
    screenStat: '85 Screens · 2,244+ Tokens',
  },
  {
    id: 'aurakshan',
    index: '02',
    title: 'Aurakshan & Drishti',
    subtitle: 'Consent-Gated Personal Safety & Deepfake Protection',
    category: 'Safety Ecosystem · Core UX Case Study',
    ownershipType: 'ux-led',
    ownershipLabel: 'UX Research & UI (Hands-On)',
    role: 'Lead UX/UI Designer',
    timeline: '2026',
    summary:
      'Personal safety app for urban Indian women redesigned after 8 informal conversations exposed distrust of always-on AI tracking — pivoting to consent-gated check-ins, a calm 12-second cancel SOS window, and Drishti guided deepfake reporting.',
    context:
      'Urban Indian women navigating late commutes and rising digital harassment need fast safety tools without feeling surveilled by background tracking.',
    tradeoffs:
      'Pivoted away from the initial "always-on AI risk monitor" after 8 informal interviews surfaced distrust. Replaced flashy panic alerts with a calm, reversible 12-second cancel buffer to reduce accidental triggers and stress.',
    craft:
      'Designed 32 high-stress screens with large accessible hit targets, clear plain-language confirmation states, and step-by-step Drishti digital-abuse evidence flows checked against WCAG 2.2 AA.',
    problem:
      'Women needed a trustworthy safety tool without feeling constantly monitored by background surveillance.',
    solution:
      'Replaced passive tracking with explicit consent states, one-tap SOS with a 12-second cancel buffer, and calm step-by-step Drishti abuse reporting across 32 high-stress screens.',
    impact: '98/100 Lighthouse accessibility score on the live prototype (automated check).',
    skills: ['User Interviews', 'Trauma-Informed UX', 'High-Stress UI', 'WCAG 2.2 AA'],
    caseStudyUrl: 'https://aurakshan-cs-safe.lovable.app/',
    prototypeUrl: 'https://memory-vary-27909173.figma.site/',
    accent: { light: '#4338CA', dark: '#818CF8' },
    screenSubtitle: 'Drishti Deepfake Shield · Safe SOS',
    screenStat: '98/100 Lighthouse A11y',
  },
  {
    id: 'tarang',
    index: '03',
    title: 'Tarang',
    subtitle: 'Intent-First Peaceful Social Platform',
    category: 'B2C Social · Core UX Case Study',
    ownershipType: 'ux-led',
    ownershipLabel: 'UX Strategy & Figma System (Hands-On)',
    role: 'End-to-End Product Designer',
    timeline: '2025',
    summary:
      'Mobile-first social networking concept consolidating multiple social functions to prevent doomscrolling — featuring explicit intent modes, Shield content filters, separate Eco Mode & Calm Mode toggles, and balanced ad filtering.',
    context:
      'Conventional feeds reward passive endless scrolling and notification urgency. Tarang explores an intent-first mobile social model built around user control.',
    tradeoffs:
      'Removed infinite-scroll autoplay hooks and buried ad preferences in favor of upfront Shield filters and natural session end-points — trading raw session duration for calmer, deliberate usage.',
    craft:
      'Built 20+ mobile-first screens and 80+ reusable Figma components with documented spacing scales, Eco Mode / Calm Mode toggles, and explicit empty/paused feed states.',
    problem:
      'Conventional feeds optimize for passive scrolling and badge urgency instead of user wellbeing or original intent.',
    solution:
      'Elevated Shield controls out of buried settings into primary navigation alongside natural session boundaries and reduced-motion states.',
    impact: '20+ mobile-first screens and 80+ reusable Figma components with documented spacing scales.',
    skills: ['Product Strategy', 'Design System', 'Mobile-First UI', 'Documented Pivot'],
    coverImage: '/assets/tarang-home.png',
    caseStudyUrl: 'https://tarang-case-study.vercel.app',
    prototypeUrl: 'https://revamp-shush-22720965.figma.site/',
    githubUrl: 'https://github.com/vishaldev24/tarang-case-study',
    accent: { light: '#B83700', dark: '#FF4D00' },
    screenSubtitle: 'Eco Mode · Calm Mode · Shield',
    screenStat: '20+ Screens · 80+ Components',
  },
  {
    id: 'fruit-counter',
    index: '04',
    title: 'Fruit Counter',
    subtitle: 'Indian Fresh Fruit Market & Motion System',
    category: 'E-Commerce Concept · AI-Assisted Build',
    ownershipType: 'ai-directed',
    ownershipLabel: 'UX Direction · AI-Assisted Build',
    role: 'Product Direction, UX Decisions & QA',
    timeline: 'Dec 2026',
    summary:
      'Fresh produce ordering concept featuring 30 Indian fruits, whole/cut visual previews, rotary dial navigation, and demo UPI/Card checkout. I directed the product flows, aesthetic, and QA review while AI tools handled the web & 3D code.',
    context:
      'Quick-commerce grocery apps treat produce like identical flat SKU tiles, hiding ripeness, cut interiors, and seasonal variety from shoppers.',
    tradeoffs:
      'Kept checkout purely simulated (demo UPI/Card) and focused iteration time on visual inspection, whole/cut comparison, and color contrast rather than backend inventory plumbing.',
    craft:
      'Directed product flows, mood tokens across 30 Indian fruits, rotary browsing, and structured QA bug triage tickets (QA-01–QA-06) with AI tools executing the implementation.',
    problem:
      'Quick-commerce apps present fresh produce like flat SKU grids, hiding ripeness, cut views, and seasonal context.',
    solution:
      'Directed a visual-first browsing experience with whole/cut photo comparisons, dynamic fruit color moods, and a complete checkout flow with contrast checks.',
    impact:
      'Live interactive demo with documented flows, PRD, and QA bug triage (QA-01–QA-06). Code executed with AI assistance.',
    skills: ['Product Direction', 'E-Commerce UX', 'QA Review', 'AI-Assisted Prototyping'],
    coverImage: '/assets/fruit-alphonso.jpg',
    prototypeUrl: 'https://fruitcounter-project.vercel.app',
    githubUrl: 'https://github.com/vishaldev24/Fruitcounter-project',
    accent: { light: '#92400E', dark: '#F59E0B' },
    screenSubtitle: '30 Fruits · Whole/Cut Preview',
    screenStat: 'Interactive Checkout · QA-01–06',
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
    context:
      'A focused rapid-validation sprint testing how fast clear personal finance hierarchy can move from prompt to live, auditable browser UI.',
    tradeoffs:
      'Skipped multi-currency wallets, bank OAuth linking, and custom reporting builders to ship a razor-sharp single-screen daily spend & budget triage view within 15 minutes.',
    craft:
      'Directed information architecture, scannable budget progress states, and semantic contrast tokens, then audited the live build with Lighthouse.',
    problem:
      'Exploring how quickly clear financial hierarchy can move from idea to testable browser UI.',
    solution:
      'Directed clean spending summaries, budget progress bars, and itemized transaction layouts using AI-assisted prototyping.',
    impact: 'Lighthouse: 98 Performance · 94 Accessibility · 100 Best Practices · 100 SEO.',
    skills: ['Fintech IA', 'Rapid Validation', 'Lighthouse Audit', 'AI-Assisted Prototyping'],
    prototypeUrl: 'https://meridian-sage-six.vercel.app/',
    accent: { light: '#0F766E', dark: '#2DD4BF' },
    screenSubtitle: 'Daily Spend · Budgets · History',
    screenStat: 'Lighthouse 98 / 94 / 100 / 100',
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
    context:
      'Flat 2D map pins strip away the everyday scale, routes, and recognizable landmarks of smaller Indian towns.',
    tradeoffs:
      'Chose stylized lightweight browser geometry and simplified touch controls over photorealistic city meshes so the concept loads quickly on mid-range mobile devices.',
    craft:
      'Guided local landmark storytelling, spatial camera ergonomics, and iterative mobile control QA testing while AI tools authored the WebGL build.',
    problem:
      'Standard 2D maps flatten the everyday character, scale, and landmarks of smaller Indian towns.',
    solution:
      'Guided an explorable browser concept highlighting real local landmarks, road corridors, and simplified mobile touch controls.',
    impact: 'Live interactive experiment showcasing creative direction and product QA. Code built with AI assistance.',
    skills: ['Creative Direction', 'Spatial UX Ideas', 'Mobile Controls QA', 'AI-Assisted Prototyping'],
    prototypeUrl: 'https://zhb-gta.vercel.app',
    githubUrl: 'https://github.com/vishaldev24/zhb-gta',
    accent: { light: '#9A3412', dark: '#FB923C' },
    screenSubtitle: 'Hometown 3D Landmark Guide',
    screenStat: 'Interactive Browser Concept',
  },
  {
    id: 'crunchystore',
    index: '07',
    title: 'Crunchystore',
    subtitle: 'Anime E-Commerce Partner Store Concept',
    category: 'Retail Concept · Responsive UI',
    ownershipType: 'ux-led',
    ownershipLabel: 'UI/UX Concept (Hands-On)',
    role: 'UI/UX Designer · Responsive Retail',
    timeline: '2024',
    summary:
      'A responsive desktop and mobile anime e-commerce partner store concept blending bold editorial merchandising with clean, fast catalog filtering.',
    context:
      'Collectible storefronts often cram dense promo banners and ungrouped grids onto narrow phones, hurting browsing clarity.',
    tradeoffs:
      'Separated editorial hero merchandising (desktop) from thumb-first filter rails (mobile) rather than shrinking one rigid desktop layout onto small screens.',
    craft:
      'Structured a disciplined 12-column desktop / 4-column mobile grid with consistent spacing tokens, clear product hierarchy, and clean filter states.',
    problem:
      'Collectible storefronts often overwhelm shoppers with dense, cluttered grids across mobile viewports.',
    solution:
      'Created a dual-viewport architecture separating desktop editorial discovery from thumb-first mobile filtering and checkout.',
    impact: 'Consistent 12-col / 4-col responsive retail system reducing visual clutter.',
    skills: ['Responsive Grids', 'E-Commerce UI', 'Collection Filters', 'Merchandising'],
    accent: { light: '#7E22CE', dark: '#C084FC' },
    screenSubtitle: 'Desktop & Mobile Merch Store',
    screenStat: '12-Col / 4-Col Retail System',
  },
];

export const SKILL_PILLARS = [
  {
    index: '01',
    title: 'Product & UX Design',
    accent: '#FF4D00',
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
    accent: '#38BDF8',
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
    accent: '#10B981',
    items: [
      'WCAG 2.2 AA contrast & focus practice',
      'Root-cause analysis & golden samples',
      'Structured QA testing & bug triage',
      'Usability checks (Maze) & Lighthouse',
      'Training teams (40+ QA inspectors)',
    ],
  },
  {
    id: 'ai',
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

export const TOOL_STACK = [
  { name: 'Figma', tag: 'Core' },
  { name: 'FigJam', tag: 'Flows' },
  { name: 'Notion', tag: 'Specs' },
  { name: 'Maze', tag: 'Tests' },
  { name: 'Blender 4.5', tag: '3D Assets' },
  { name: 'Spline 3D', tag: 'Spatial' },
  { name: 'Loom', tag: 'Async' },
  { name: 'Jira', tag: 'Agile' },
  { name: 'GitHub', tag: 'Repo' },
  { name: 'Vercel', tag: 'Deploy' },
];
