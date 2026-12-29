import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, type ProjectRecord } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export type ThemeMode = 'dark' | 'light';

export interface ToastItem {
  id: string;
  title: string;
  detail?: string;
}

interface WalkthroughValue {
  theme: ThemeMode;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  scrollProgress: number;
  activeChapter: number;
  activeProjectIndex: number;
  setActiveProjectIndex: (idx: number) => void;
  activeProject: ProjectRecord;
  phoneOrbitOffset: number;
  setPhoneOrbitOffset: (rad: number) => void;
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

export const WalkthroughProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeChapter, setActiveChapter] = useState(1);
  const [activeProjectIndex, setActiveProjectIndexState] = useState(0);
  const [phoneOrbitOffset, setPhoneOrbitOffset] = useState(0);
  const [drawerProject, setDrawerProject] = useState<ProjectRecord | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const lenisRef = useRef<Lenis | null>(null);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mq.matches);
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

  const setActiveProjectIndex = useCallback((idx: number) => {
    setActiveProjectIndexState(((idx % PROJECTS.length) + PROJECTS.length) % PROJECTS.length);
  }, []);

  const pushToast = useCallback((title: string, detail?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, detail }]);
    const existingTimer = toastTimersRef.current.get(id);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
    }
    const timerId = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
    toastTimersRef.current.set(id, timerId);
  }, []);

  const dismissToast = useCallback((id: string) => {
    const timerId = toastTimersRef.current.get(id);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      toastTimersRef.current.delete(id);
    }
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
        scrollProgress,
        activeChapter,
        activeProjectIndex,
        setActiveProjectIndex,
        activeProject: PROJECTS[activeProjectIndex],
        phoneOrbitOffset,
        setPhoneOrbitOffset,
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
