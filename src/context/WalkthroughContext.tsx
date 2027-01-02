import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, type ProjectRecord } from '../data/portfolio';
import { TRANSLATIONS, type LangCode, type UIStrings } from '../data/translations';

gsap.registerPlugin(ScrollTrigger);

export type ThemeMode = 'dark' | 'light';
export type CvdMode = 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia' | 'grayscale';

export interface ToastItem {
  id: string;
  title: string;
  detail?: string;
}

interface WalkthroughValue {
  theme: ThemeMode;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  lang: LangCode;
  setLang: (l: LangCode) => void;
  t: UIStrings;
  textScale: number;
  setTextScale: (n: number) => void;
  highContrast: boolean;
  setHighContrast: (v: boolean) => void;
  cvdMode: CvdMode;
  setCvdMode: (m: CvdMode) => void;
  dyslexia: boolean;
  setDyslexia: (v: boolean) => void;
  highlightLinks: boolean;
  setHighlightLinks: (v: boolean) => void;
  readingGuide: boolean;
  setReadingGuide: (v: boolean) => void;
  manualReduceMotion: boolean;
  setManualReduceMotion: (v: boolean) => void;
  resetEnhancements: () => void;
  enhanceOpen: boolean;
  setEnhanceOpen: (v: boolean) => void;
  scrollProgress: number;
  activeChapter: number;
  activeProjectIndex: number;
  setActiveProjectIndex: (idx: number) => void;
  activeProject: ProjectRecord;
  phoneOrbitOffset: number;
  setPhoneOrbitOffset: (rad: number) => void;
  phoneAutoOrbit: boolean;
  setPhoneAutoOrbit: (v: boolean) => void;
  activeSkillIndex: number;
  setActiveSkillIndex: (i: number) => void;
  drawerProject: ProjectRecord | null;
  setDrawerProject: (p: ProjectRecord | null) => void;
  reducedMotion: boolean;
  isMobile: boolean;
  toasts: ToastItem[];
  pushToast: (title: string, detail?: string) => void;
  dismissToast: (id: string) => void;
  scrollTo: (id: string) => void;
}

const WalkthroughContext = createContext<WalkthroughValue | null>(null);

export const useWalkthrough = () => {
  const ctx = useContext(WalkthroughContext);
  if (!ctx) throw new Error('useWalkthrough must be used inside WalkthroughProvider');
  return ctx;
};

const CHAPTER_IDS = ['hero', 'origin', 'work', 'craft', 'contact'];

const INDIC_FONT_URLS: Partial<Record<LangCode, string>> = {
  hi: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap',
  kn: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Kannada:wght@400;500;600;700&display=swap',
  ta: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap',
  te: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;500;600;700&display=swap',
};

export const WalkthroughProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Persist user theme choice (defaults cleanly to Light Mode when unset)
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('vr-portfolio-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [lang, setLang] = useState<LangCode>('en');
  const [textScale, setTextScale] = useState(100);
  const [highContrast, setHighContrast] = useState(false);
  const [cvdMode, setCvdMode] = useState<CvdMode>('none');
  const [dyslexia, setDyslexia] = useState(false);
  const [highlightLinks, setHighlightLinks] = useState(false);
  const [readingGuide, setReadingGuide] = useState(false);
  const [manualReduceMotion, setManualReduceMotion] = useState(false);
  const [enhanceOpen, setEnhanceOpen] = useState(false);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeChapter, setActiveChapter] = useState(1);
  const [activeProjectIndex, setActiveProjectIndexState] = useState(0);
  const [phoneOrbitOffset, setPhoneOrbitOffset] = useState(0);
  const [phoneAutoOrbit, setPhoneAutoOrbit] = useState(false);
  const [activeSkillIndex, setActiveSkillIndex] = useState(0);
  const [drawerProject, setDrawerProject] = useState<ProjectRecord | null>(null);
  const [osReducedMotion, setOsReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const lenisRef = useRef<Lenis | null>(null);

  const reducedMotion = osReducedMotion || manualReduceMotion;

  // Apply root HTML attributes cleanly
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.lang = lang;
    root.style.fontSize = `${(16 * textScale) / 100}px`;
    root.dataset.highContrast = highContrast ? 'true' : 'false';
    root.dataset.cvd = cvdMode;
    root.dataset.dyslexia = dyslexia ? 'true' : 'false';
    root.dataset.highlightLinks = highlightLinks ? 'true' : 'false';
    root.dataset.reduceMotion = reducedMotion ? 'true' : 'false';
    try {
      localStorage.setItem('vr-portfolio-theme', theme);
    } catch {
      // ignore storage errors in private browsing
    }
    const metaTheme = document.querySelectorAll('meta[name="theme-color"]');
    metaTheme.forEach((m) => {
      if (!m.getAttribute('media')) {
        m.setAttribute('content', theme === 'dark' ? '#090B10' : '#F8F9FB');
      }
    });
  }, [theme, lang, textScale, highContrast, cvdMode, dyslexia, highlightLinks, reducedMotion]);

  // Lazy-load Indic Noto Sans stylesheet on demand when an Indic language is selected
  useEffect(() => {
    const href = INDIC_FONT_URLS[lang];
    if (!href) return;
    if (document.head.querySelector(`link[data-indic-font="${lang}"]`)) return;

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.indicFont = lang;
    link.onerror = () => {
      // Fall back silently to system-ui, sans-serif if Google Fonts is unreachable
    };
    document.head.appendChild(link);
  }, [lang]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setOsReducedMotion(mq.matches);
    const syncSize = () => setIsMobile(window.innerWidth < 860);
    syncMotion();
    syncSize();
    mq.addEventListener('change', syncMotion);
    window.addEventListener('resize', syncSize);
    return () => {
      mq.removeEventListener('change', syncMotion);
      window.removeEventListener('resize', syncSize);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0);

      let curr = 1;
      for (let i = 0; i < CHAPTER_IDS.length; i++) {
        const el = document.getElementById(CHAPTER_IDS[i]);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.44) {
          curr = i + 1;
        }
      }
      setActiveChapter(curr);
    };

    if (reducedMotion) {
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      return () => window.removeEventListener('scroll', onScroll);
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', () => {
      ScrollTrigger.update();
      onScroll();
    });

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    onScroll();

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Preserve beloved circular ink-drop View Transition theme wipe
  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      const x = origin?.x ?? window.innerWidth - 40;
      const y = origin?.y ?? 28;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (!doc.startViewTransition || reducedMotion) {
        setTheme(next);
        return;
      }

      const tr = doc.startViewTransition(() => {
        document.documentElement.classList.toggle('dark', next === 'dark');
        setTheme(next);
      });

      tr.ready
        .then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            {
              duration: 540,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => setTheme(next));
    },
    [theme, reducedMotion]
  );

  const resetEnhancements = useCallback(() => {
    setLang('en');
    setTextScale(100);
    setHighContrast(false);
    setCvdMode('none');
    setDyslexia(false);
    setHighlightLinks(false);
    setReadingGuide(false);
    setManualReduceMotion(false);
  }, []);

  const setActiveProjectIndex = useCallback((idx: number) => {
    setActiveProjectIndexState(((idx % PROJECTS.length) + PROJECTS.length) % PROJECTS.length);
  }, []);

  const pushToast = useCallback((title: string, detail?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, detail }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -16 });
    else el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <WalkthroughContext.Provider
      value={{
        theme,
        toggleTheme,
        lang,
        setLang,
        t: TRANSLATIONS[lang],
        textScale,
        setTextScale,
        highContrast,
        setHighContrast,
        cvdMode,
        setCvdMode,
        dyslexia,
        setDyslexia,
        highlightLinks,
        setHighlightLinks,
        readingGuide,
        setReadingGuide,
        manualReduceMotion,
        setManualReduceMotion,
        resetEnhancements,
        enhanceOpen,
        setEnhanceOpen,
        scrollProgress,
        activeChapter,
        activeProjectIndex,
        setActiveProjectIndex,
        activeProject: PROJECTS[activeProjectIndex],
        phoneOrbitOffset,
        setPhoneOrbitOffset,
        phoneAutoOrbit,
        setPhoneAutoOrbit,
        activeSkillIndex,
        setActiveSkillIndex,
        drawerProject,
        setDrawerProject,
        reducedMotion,
        isMobile,
        toasts,
        pushToast,
        dismissToast,
        scrollTo,
      }}
    >
      {children}
    </WalkthroughContext.Provider>
  );
};
