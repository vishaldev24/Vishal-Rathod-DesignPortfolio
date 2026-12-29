import React, { Suspense } from 'react';
import { WalkthroughProvider } from './context/WalkthroughContext';
import { DepthDots, SpatialNav, ToastStack } from './components/SpatialPrimitives';
import { Hero3D } from './components/Hero3D';
import { OriginWalkthrough3D } from './components/OriginWalkthrough3D';
import { WorkOrbit3D } from './components/WorkOrbit3D';
import { CraftLab3D } from './components/CraftLab3D';
import { ContactBay3D } from './components/ContactBay3D';

const BlenderStage3D = React.lazy(() =>
  import('./components/BlenderStage3D').then((m) => ({ default: m.BlenderStage3D }))
);

export const App: React.FC = () => {
  return (
    <WalkthroughProvider>
      <Suspense fallback={null}>
        <BlenderStage3D />
      </Suspense>
      <DepthDots />
      <SpatialNav />

      <main className="relative z-10">
        <Hero3D />
        <OriginWalkthrough3D />
        <WorkOrbit3D />
        <CraftLab3D />
        <ContactBay3D />
      </main>

      <footer className="relative z-10 max-w-[1440px] mx-auto px-5 md:px-10 pb-12">
        <div
          className="border-t pt-6 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px]"
          style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
        >
          <span>© {new Date().getFullYear()} Vishal Rathod DesignPortfolio</span>
          <span>Blender 4.5 GLB · Three.js · GSAP · Lenis · Framer Motion</span>
        </div>
      </footer>

      <ToastStack />
    </WalkthroughProvider>
  );
};

export default App;
