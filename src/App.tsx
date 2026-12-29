import React, { Suspense } from 'react';
import { WalkthroughProvider } from './context/WalkthroughContext';
import { AppErrorBoundary } from './components/AppErrorBoundary';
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
    <AppErrorBoundary>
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

        <ToastStack />
      </WalkthroughProvider>
    </AppErrorBoundary>
  );
};

export default App;
