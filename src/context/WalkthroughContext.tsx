import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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

export type ScrollProgressListener = (progress: number) => void;

interface ChapterBound {
  id: string;
  chapter: number;
  top: number;
  bottom: number;
}

interface LayoutMetrics {
  maxScroll: number;
  viewportHeight: number;
  chapterBounds: ChapterBound[];
  workBound: ChapterBound | null;
}

interface WalkthroughValue {
  theme: ThemeMode;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  scrollProgressRef: React.MutableRefObject<number>;
  subscribeScrollProgress: (listener: ScrollProgressListener) => () => void;
  activeChapter: number;
  activeProjectIndex: number;
  setActiveProjectIndex: (idx: number) => void;
  activeProject: ProjectRecord;
  phoneOrbitOffsetRef: React.MutableRefObject<number>;
  setPhoneOrbitOffset: (rad: number) => void;
  workVisibleRef: React.MutableRefObject<boolean>;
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
  const [activeChapter, setActiveChapter] = useState(1);
  const [activeProjectIndex, setActiveProjectIndexState] = useState(0);
  const [drawerProject, setDrawerProject] = useState<ProjectRecord | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const lenisRef = useRef<Lenis | null>(null);
  const scrollProgressRef = useRef(0);
  const phoneOrbitOffsetRef = useRef(0);
  const workVisibleRef = useRef(false);
  const activeChapterRef = useRef(1);
  const scrollListenersRef = useRef<Set<ScrollProgressListener>>(new Set());
  const layoutMetricsRef = useRef<LayoutMetrics>({
    maxScroll: 0,
    viewportHeight: 0,
    chapterBounds: [],
    workBound: null,
  });

  const subscribeScrollProgress = useCallback((listener: ScrollProgressListener) => {
    scrollListenersRef.current.add(listener);
    return () => {
      scrollListenersRef.current.delete(listener);
    };
  }, []);

  const setPhoneOrbitOffset = useCallback((rad: number) => {
    phoneOrbitOffsetRef.current = rad;
  }, []);

  const syncScrollTelemetry = useCallback((scrollY: number) => {
    const { maxScroll, viewportHeight, chapterBounds, workBound } = layoutMetricsRef.current;
    const progress = maxScroll > 0 ? Math.max(0, Math.min(1, scrollY / maxScroll)) : 0;

    if (progress !== scrollProgressRef.current) {
      scrollProgressRef.current = progress;
      scrollListenersRef.current.forEach((listener) => listener(progress));
    }

    const threshold = scrollY + viewportHeight * 0.44;
    let curr = 1;
    for (let i = 0; i < chapterBounds.length; i++) {
      if (chapterBounds[i].top <= threshold) {
        curr = chapterBounds[i].chapter;
      }
    }
    if (curr !== activeChapterRef.current) {
      activeChapterRef.current = curr;
      setActiveChapter(curr);
    }

    if (workBound) {
      const top = workBound.top - scrollY;
      const bottom = workBound.bottom - scrollY;
      workVisibleRef.current = top < viewportHeight * 0.45 && bottom > viewportHeight * 0.42;
    } else {
      workVisibleRef.current = false;
    }
  }, []);

  const measureLayout = useCallback(() => {
    const scrollY = window.scrollY;
    const viewportHeight = window.innerHeight;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - viewportHeight);
    const chapterBounds: ChapterBound[] = [];
    let workBound: ChapterBound | null = null;

    for (let i = 0; i < CHAPTER_IDS.length; i++) {
      const id = CHAPTER_IDS[i];
      const el = document.getElementById(id);
      if (el) {
        const rect = el.getBoundingClientRect();
        const bound: ChapterBound = {
          id,
          chapter: i + 1,
          top: rect.top + scrollY,
          bottom: rect.bottom + scrollY,
        };
        chapterBounds.push(bound);
        if (id === 'work') {
          workBound = bound;
        }
      }
    }

    layoutMetricsRef.current = {
      maxScroll,
      viewportHeight,
      chapterBounds,
      workBound,
    };

    syncScrollTelemetry(scrollY);
  }, [syncScrollTelemetry]);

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
    let rafId: number | null = null;
    const scheduleMeasure = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        measureLayout();
      });
    };

    measureLayout();
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    window.addEventListener('load', scheduleMeasure);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(document.documentElement);
      if (document.body) {
        ro.observe(document.body);
      }
    }

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) scheduleMeasure();
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('load', scheduleMeasure);
      if (ro) ro.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [measureLayout]);

  useEffect(() => {
    const onNativeScroll = () => {
      syncScrollTelemetry(window.scrollY);
    };

    if (reducedMotion) {
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      syncScrollTelemetry(window.scrollY);
      return () => window.removeEventListener('scroll', onNativeScroll);
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e: { scroll?: number }) => {
      ScrollTrigger.update();
      syncScrollTelemetry(typeof e?.scroll === 'number' ? e.scroll : window.scrollY);
    });

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    syncScrollTelemetry(window.scrollY);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion, syncScrollTelemetry]);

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

  const contextValue = useMemo<WalkthroughValue>(
    () => ({
      theme,
      toggleTheme,
      scrollProgressRef,
      subscribeScrollProgress,
      activeChapter,
      activeProjectIndex,
      setActiveProjectIndex,
      activeProject: PROJECTS[activeProjectIndex],
      phoneOrbitOffsetRef,
      setPhoneOrbitOffset,
      workVisibleRef,
      drawerProject,
      setDrawerProject,
      reducedMotion,
      isMobile,
      toasts,
      pushToast,
      dismissToast,
      scrollTo,
    }),
    [
      theme,
      toggleTheme,
      subscribeScrollProgress,
      activeChapter,
      activeProjectIndex,
      setActiveProjectIndex,
      setPhoneOrbitOffset,
      drawerProject,
      reducedMotion,
      isMobile,
      toasts,
      pushToast,
      dismissToast,
      scrollTo,
    ]
  );

  return (
    <WalkthroughContext.Provider value={contextValue}>
      {children}
    </WalkthroughContext.Provider>
  );
};
