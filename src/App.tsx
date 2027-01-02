import React, { Suspense } from 'react';
import { WalkthroughProvider, useWalkthrough } from './context/WalkthroughContext';
import { DepthDots, MobileChapterDock, SpatialNav, ToastStack } from './components/SpatialPrimitives';
import { Hero3D } from './components/Hero3D';

// Code-split every below-the-fold section, drawer, and the heavy Three.js stage
const OriginWalkthrough3D = React.lazy(() =>
  import('./components/OriginWalkthrough3D').then((m) => ({ default: m.OriginWalkthrough3D }))
);
const WorkOrbit3D = React.lazy(() =>
  import('./components/WorkOrbit3D').then((m) => ({ default: m.WorkOrbit3D }))
);
const CraftLab3D = React.lazy(() =>
  import('./components/CraftLab3D').then((m) => ({ default: m.CraftLab3D }))
);
const ContactBay3D = React.lazy(() =>
  import('./components/ContactBay3D').then((m) => ({ default: m.ContactBay3D }))
);
const AccessibilityPanel = React.lazy(() =>
  import('./components/AccessibilityPanel').then((m) => ({ default: m.AccessibilityPanel }))
);
const BlenderStage3D = React.lazy(() =>
  import('./components/BlenderStage3D').then((m) => ({ default: m.BlenderStage3D }))
);

const SectionFallback: React.FC<{ id: string; height?: string }> = ({ id, height = 'min-h-[420px]' }) => (
  <section id={id} className={`max-w-[1440px] mx-auto px-5 md:px-10 py-16 ${height}`} aria-busy="true" />
);

const AppShell: React.FC = () => {
  const { webglActive, enhanceOpen, cvdMode, readingGuide } = useWalkthrough();
  const needA11yPanel = enhanceOpen || cvdMode !== 'none' || readingGuide;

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
      {needA11yPanel && (
        <Suspense fallback={null}>
          <AccessibilityPanel />
        </Suspense>
      )}

      <main className="relative z-10 pb-24 md:pb-0 overflow-x-clip">
        <Hero3D />
        <Suspense fallback={<SectionFallback id="origin" height="min-h-[540px]" />}>
          <OriginWalkthrough3D />
        </Suspense>
        <Suspense fallback={<SectionFallback id="work" height="min-h-[620px]" />}>
          <WorkOrbit3D />
        </Suspense>
        <Suspense fallback={<SectionFallback id="craft" height="min-h-[420px]" />}>
          <CraftLab3D />
        </Suspense>
        <Suspense fallback={<SectionFallback id="contact" height="min-h-[500px]" />}>
          <ContactBay3D />
        </Suspense>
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
