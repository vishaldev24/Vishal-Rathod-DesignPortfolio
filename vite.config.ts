import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const SW_BUILD_ID_PLACEHOLDER = '__SW_BUILD_ID__';

function stampServiceWorkerVersion(): Plugin {
  let outDir = 'dist';
  return {
    name: 'stamp-sw-version',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const swPath = path.join(outDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;
      const source = fs.readFileSync(swPath, 'utf8');
      if (!source.includes(SW_BUILD_ID_PLACEHOLDER)) {
        throw new Error(`Expected ${SW_BUILD_ID_PLACEHOLDER} placeholder in ${swPath}`);
      }
      const buildId = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
      fs.writeFileSync(swPath, source.replaceAll(SW_BUILD_ID_PLACEHOLDER, buildId), 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), stampServiceWorkerVersion()],
  server: { port: 3002, host: '0.0.0.0' },
  preview: { port: 3002, host: '0.0.0.0' },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          motion: ['framer-motion', 'gsap', 'lenis'],
        },
      },
    },
  },
});
