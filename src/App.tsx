import React, { Suspense, useEffect, useState } from 'react';
import { WalkthroughProvider } from './context/WalkthroughContext';
import { AppErrorBoundary } from './components/AppErrorBoundary';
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
    <AppErrorBoundary>
      <WalkthroughProvider>
        <Deferred3DStage />
        <DepthDots />
        <SpatialNav />
        <AccessibilityPanel />

        <main className="relative z-10 pb-24 md:pb-0">
          <Hero3D />
          <OriginWalkthrough3D />
          <WorkOrbit3D />
          <CraftLab3D />
          <ContactBay3D />
        </main>

        <MobileChapterDock />
        <ToastStack />
      </WalkthroughProvider>
    </AppErrorBoundary>
  );
};

export default App;
