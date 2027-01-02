import React, { Suspense, useEffect, useRef, useState } from 'react';
import { WalkthroughProvider, useWalkthrough } from './context/WalkthroughContext';
import { DepthDots, MobileChapterDock, SpatialNav, ToastStack } from './components/SpatialPrimitives';
import { Hero3D } from './components/Hero3D';

// Code-split every below-the-fold section, drawer, and the heavy Three.js stage
const OriginWalkthrough3D = React.lazy(() =>
  import('./components/OriginWalkthrough3D').then((m) => ({ default: m.OriginWalkthrough3D }))
);
const AccessibilityPanel = React.lazy(() =>
  import('./components/AccessibilityPanel').then((m) => ({ default: m.AccessibilityPanel }))
);
const BlenderStage3D = React.lazy(() =>
  import('./components/BlenderStage3D').then((m) => ({ default: m.BlenderStage3D }))
);

const loadWorkOrbit3D = () =>
  import('./components/WorkOrbit3D').then((m) => ({ default: m.WorkOrbit3D }));
const loadCraftLab3D = () =>
  import('./components/CraftLab3D').then((m) => ({ default: m.CraftLab3D }));
const loadContactBay3D = () =>
  import('./components/ContactBay3D').then((m) => ({ default: m.ContactBay3D }));

const WorkOrbit3D = React.lazy(loadWorkOrbit3D);
const CraftLab3D = React.lazy(loadCraftLab3D);
const ContactBay3D = React.lazy(loadContactBay3D);

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

const SectionFallback: React.FC<{ id: string; height?: string }> = ({ id, height = 'min-h-[420px]' }) => (
  <section id={id} className={`max-w-[1440px] mx-auto px-5 md:px-10 py-16 ${height}`} aria-busy="true" />
);

/** Mounts AccessibilityPanel lazily only once Enhance drawer, reading guide, or a CVD filter is activated. */
const DeferredAccessibilityPanel: React.FC = () => {
  const { enhanceOpen, readingGuide, cvdMode } = useWalkthrough();
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    if (!activated && (enhanceOpen || readingGuide || cvdMode !== 'none')) {
      setActivated(true);
    }
  }, [activated, enhanceOpen, readingGuide, cvdMode]);

  if (!activated) return null;
  return (
    <Suspense fallback={null}>
      <AccessibilityPanel />
    </Suspense>
  );
};

/** Dispatches a layout-refresh event once a lazy section hydrates so Lenis & ScrollTrigger re-measure. */
const SectionHydrationNotifier: React.FC = () => {
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('portfolio:layout-refresh'));
  }, []);
  return null;
};

interface LazySectionProps {
  id: string;
  preload: () => Promise<unknown>;
  idleTimeout: number;
  children: React.ReactNode;
}

/** Anchor-safe container that keeps #work/#craft/#contact in initial DOM and loads its chunk on approach, scrollTo, or idle. */
const LazySection: React.FC<LazySectionProps> = ({ id, preload, idleTimeout, children }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (shouldLoad) return;

    const triggerLoad = () => {
      void preload();
      setShouldLoad(true);
    };

    const el = containerRef.current;
    let observer: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            triggerLoad();
            observer?.disconnect();
          }
        },
        { rootMargin: '600px 0px' }
      );
      observer.observe(el);
    }

    const onPrefetch = (event: Event) => {
      const detail = (event as CustomEvent<{ id?: string }>).detail;
      if (detail?.id === id) {
        triggerLoad();
      }
    };
    window.addEventListener('portfolio:prefetch-section', onPrefetch);

    const win = window as IdleWindow;
    let idleId: number | undefined;
    let timeoutId: number | undefined;
    if (win.requestIdleCallback) {
      idleId = win.requestIdleCallback(triggerLoad, { timeout: idleTimeout });
    } else {
      timeoutId = window.setTimeout(triggerLoad, Math.min(idleTimeout, 800));
    }

    return () => {
      observer?.disconnect();
      window.removeEventListener('portfolio:prefetch-section', onPrefetch);
      if (idleId !== undefined) win.cancelIdleCallback?.(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [id, preload, idleTimeout, shouldLoad]);

  return (
    <div ref={containerRef} id={id} className="min-h-[100svh]">
      {shouldLoad ? (
        <Suspense fallback={<div className="min-h-[100svh]" aria-busy="true" />}>
          {children}
          <SectionHydrationNotifier />
        </Suspense>
      ) : null}
    </div>
  );
};

const AppShell: React.FC = () => {
  const { webglActive } = useWalkthrough();

  return (
    <>
      {/* Mount WebGL 3D stage ONLY on desktop after real user interaction (zero TBT hit on load/mobile!) */}
      {webglActive && (
        <Suspense fallback={null}>
          <BlenderStage3D />
        </Suspense>
      )}
      <DepthDots />
      <SpatialNav />
      <DeferredAccessibilityPanel />

      <main className="relative z-10 pb-24 md:pb-0">
        <Hero3D />
        <Suspense fallback={<SectionFallback id="origin" height="min-h-[540px]" />}>
          <OriginWalkthrough3D />
          <SectionHydrationNotifier />
        </Suspense>
        <LazySection id="work" preload={loadWorkOrbit3D} idleTimeout={1200}>
          <WorkOrbit3D />
        </LazySection>
        <LazySection id="craft" preload={loadCraftLab3D} idleTimeout={1600}>
          <CraftLab3D />
        </LazySection>
        <LazySection id="contact" preload={loadContactBay3D} idleTimeout={2000}>
          <ContactBay3D />
        </LazySection>
      </main>

      <MobileChapterDock />
      <ToastStack />
    </>
  );
};

export const App: React.FC = () => (
  <WalkthroughProvider>
    <AppShell />
  </WalkthroughProvider>
);

export default App;
