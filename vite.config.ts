import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const FORBIDDEN_DIST_ASSET_RE = /\.blend\d*$/i;

function collectForbiddenDistAssets(dir: string, baseDir: string): string[] {
  if (!fs.existsSync(dir)) return [];

  const forbidden: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      forbidden.push(...collectForbiddenDistAssets(fullPath, baseDir));
    } else if (FORBIDDEN_DIST_ASSET_RE.test(entry.name)) {
      forbidden.push(path.relative(baseDir, fullPath));
    }
  }
  return forbidden;
}

function guardDistAgainstBlendFiles(): Plugin {
  let outDir = 'dist';

  return {
    name: 'guard-dist-against-blend-files',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const offendingFiles = collectForbiddenDistAssets(outDir, outDir);
      if (offendingFiles.length > 0) {
        throw new Error(
          `Build failed: forbidden Blender source/backup files (.blend/.blend1) found in build output (${outDir}):\n` +
            offendingFiles.map((file) => `  - ${file}`).join('\n') +
            '\nMove editable .blend files to assets-src/models/ and keep only exported .glb assets in public/models/.',
        );
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), guardDistAgainstBlendFiles()],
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
