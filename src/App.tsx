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
      <Deferred3DStage />
      <DepthDots />
      <SpatialNav />
      <AccessibilityPanel />

      <main className="relative z-10">
        <Hero3D />
        <OriginWalkthrough3D />
        <WorkOrbit3D />
        <CraftLab3D />
        <ContactBay3D />
      </main>

      <footer className="relative z-10 max-w-[1440px] mx-auto px-5 md:px-10 pb-28 md:pb-12">
        <div
          className="border-t pt-6 pb-2 flex flex-wrap items-center justify-between gap-3 font-mono text-xs"
          style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
        >
          <span>© {new Date().getFullYear()} Vishal Rathod DesignPortfolio</span>
          <span>Accessible PWA · Token-Driven Paper &amp; Obsidian</span>
        </div>
      </footer>

      <MobileChapterDock />
      <ToastStack />
    </WalkthroughProvider>
  );
};

export default App;
