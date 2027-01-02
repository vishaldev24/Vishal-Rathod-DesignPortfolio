import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 3002, host: '0.0.0.0' },
  preview: { port: 3002, host: '0.0.0.0' },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    // Keep Vite from hoisting lazy-only heavy chunks into <link rel="modulepreload">
    modulePreload: {
      resolveDependencies: (_filename, deps) =>
        deps.filter(
          (d) =>
            !d.includes('BlenderStage3D') &&
            !d.includes('three') &&
            !d.includes('gsap') &&
            !d.includes('ScrollTrigger') &&
            !d.includes('lenis')
        ),
    },
  },
});
