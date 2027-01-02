export type LangCode = 'en' | 'hi' | 'te' | 'ta' | 'kn' | 'es' | 'fr';

export const LANGUAGES: Array<{ code: LangCode; label: string; native: string }> = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'fr', label: 'French', native: 'Français' },
];

export interface UIStrings {
  navIndex: string;
  navOrigin: string;
  navProjects: string;
  navSkills: string;
  navConnect: string;
  enhanceBtn: string;
  darkLabel: string;
  lightLabel: string;
  available: string;
  heroHeadline: string;
  heroTagline: string;
  walkthroughCta: string;
  resumeCta: string;
  copyEmail: string;
  copied: string;
  originTitle: string;
  originSub: string;
  projectsEyebrow: string;
  projectsTitle: string;
  projectsSub: string;
  filterAll: string;
  filterUx: string;
  filterAi: string;
  viewShowcase: string;
  viewList: string;
  openCaseStudy: string;
  liveLink: string;
  skillsEyebrow: string;
  skillsTitle: string;
  skillsSub: string;
  honestHeading: string;
  compareTitle: string;
  toolsTitle: string;
  connectEyebrow: string;
  connectTitle: string;
  sendMessage: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  msgPlaceholder: string;
  topicPrompt: string;
  a11yTitle: string;
  a11yLang: string;
  a11yTextSize: string;
  a11yVision: string;
  a11yHighContrast: string;
  a11yDyslexia: string;
  a11yReduceMotion: string;
  a11yLinks: string;
  a11yReadingGuide: string;
  a11yReset: string;
}

export const EN_STRINGS: UIStrings = {
  navIndex: 'INDEX',
  navOrigin: 'ORIGIN',
  navProjects: 'PROJECTS',
  navSkills: 'SKILLS',
  navConnect: 'CONNECT',
  enhanceBtn: 'Enhance',
  darkLabel: 'Dark',
  lightLabel: 'Light',
  available: 'Available Immediately',
  heroHeadline: 'I design what doesn’t break.',
  heroTagline:
    'Product Designer bringing 3+ years of TV manufacturing QA leadership to digital products — directing UX strategy, accessible Figma systems, and AI-assisted prototypes.',
  walkthroughCta: 'Walk Through 360°',
  resumeCta: 'Resume',
  copyEmail: 'Copy Email',
  copied: 'Copied',
  originTitle: 'Quality Systems → Digital Products',
  originSub: 'Scroll through every chapter from civil engineering & QA leadership into product design.',
  projectsEyebrow: '03 / 05 · SELECTED WORK',
  projectsTitle: 'Projects & Case Studies',
  projectsSub: 'Clean editorial breakdown of all 7 works. Select any project to inspect it on the framed 3D stage.',
  filterAll: 'All',
  filterUx: 'UX Hands-On',
  filterAi: 'AI-Directed',
  viewShowcase: 'Showcase',
  viewList: 'Index List',
  openCaseStudy: 'Read Case Study',
  liveLink: 'Open Live',
  skillsEyebrow: '04 / 05 · CAPABILITIES & CRAFT',
  skillsTitle: 'Skills & Working System',
  skillsSub: 'No fake percentage bars — clear capability pillars, real tools, and transparent process.',
  honestHeading: 'My Honest Workflow',
  compareTitle: 'Wireframe ↔ Production UI',
  toolsTitle: 'Tools & Ecosystem',
  connectEyebrow: '05 / 05 · LET’S TALK',
  connectTitle: 'Build something lasting.',
  sendMessage: 'Send Message',
  namePlaceholder: 'Your name',
  emailPlaceholder: 'Your email',
  msgPlaceholder: 'Share a quick brief or role details...',
  topicPrompt: 'What are we talking about?',
  a11yTitle: 'Enhance & Accessibility',
  a11yLang: 'Language',
  a11yTextSize: 'Text Size',
  a11yVision: 'Color Vision Filter',
  a11yHighContrast: 'High Contrast',
  a11yDyslexia: 'Dyslexia Reading Spacing',
  a11yReduceMotion: 'Reduce Motion',
  a11yLinks: 'Highlight Links & Focus',
  a11yReadingGuide: 'Reading Guide Ruler',
  a11yReset: 'Reset All Defaults',
};

const LOCALE_LOADERS: Record<Exclude<LangCode, 'en'>, () => Promise<{ default: UIStrings }>> = {
  hi: () => import('./locales/hi'),
  te: () => import('./locales/te'),
  ta: () => import('./locales/ta'),
  kn: () => import('./locales/kn'),
  es: () => import('./locales/es'),
  fr: () => import('./locales/fr'),
};

export async function loadLocale(lang: LangCode): Promise<UIStrings> {
  if (lang === 'en') return EN_STRINGS;
  const mod = await LOCALE_LOADERS[lang]();
  return mod.default;
}
