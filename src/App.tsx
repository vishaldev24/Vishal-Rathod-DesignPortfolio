import React, { Suspense, useEffect, useState } from 'react';
import { WalkthroughProvider } from './context/WalkthroughContext';
import { DepthDots, MobileChapterDock, SpatialNav, ToastStack } from './components/SpatialPrimitives';
import { AccessibilityPanel } from './components/AccessibilityPanel';
import { Hero3D } from './components/Hero3D';
import { OriginWalkthrough3D } from './components/OriginWalkthrough3D';
import { WorkOrbit3D } from './components/WorkOrbit3D';
import { CraftLab3D } from './components/CraftLab3D';
import { ContactBay3D } from './components/ContactBay3D';

const BlenderStage3D = React.lazy(() =>
  import('./components/BlenderStage3D').then((m) => ({ default: m.BlenderStage3D }))
);

/** Defers heavy Three.js chunk download until after first paint / browser idle for instant FCP. */
const Deferred3DStage: React.FC = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(() => setReady(true), { timeout: 900 });
      return () => win.cancelIdleCallback?.(id);
    }
    const tid = window.setTimeout(() => setReady(true), 220);
    return () => window.clearTimeout(tid);
  }, []);

  if (!ready) return null;
  return (
    <Suspense fallback={null}>
      <BlenderStage3D />
    </Suspense>
  );
};

export const App: React.FC = () => {
  return (
    <WalkthroughProvider>
      <a
        href="#main-content"
        onClick={() => {
          document.getElementById('main-content')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[300] focus:rounded-lg focus:border focus:px-4 focus:py-2.5 focus:font-mono focus:text-xs focus:font-semibold focus:tracking-wider focus:shadow-xl"
        style={{
          backgroundColor: 'var(--surface-elevated)',
          color: 'var(--fg)',
          borderColor: 'var(--accent)',
        }}
      >
        Skip to main content
      </a>
      <Deferred3DStage />
      <DepthDots />
      <SpatialNav />
      <AccessibilityPanel />

      <main id="main-content" tabIndex={-1} className="relative z-10 pb-24 md:pb-0">
        <Hero3D />
        <OriginWalkthrough3D />
        <WorkOrbit3D />
        <CraftLab3D />
        <ContactBay3D />
      </main>

      <MobileChapterDock />
      <ToastStack />
    </WalkthroughProvider>
  );
};

export default App;
