import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 3002, host: '0.0.0.0' },
  preview: { port: 3002, host: '0.0.0.0' },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('vite/preload-helper')) {
            return 'react';
          }
          if (!id.includes('node_modules')) return undefined;
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) {
            return 'react';
          }
          if (/[\\/]node_modules[\\/](three|@react-three[\\/](?:fiber|drei))[\\/]/.test(id)) {
            return 'three';
          }
          if (/[\\/]node_modules[\\/](framer-motion|gsap|lenis)[\\/]/.test(id)) {
            return 'motion';
          }
          return undefined;
        },
      },
    },
  },
});
