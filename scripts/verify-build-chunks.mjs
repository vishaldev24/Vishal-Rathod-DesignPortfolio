import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const args = process.argv.slice(2);
const distArgIndex = args.indexOf('--dist');
const distDir = path.resolve(
  distArgIndex !== -1 && args[distArgIndex + 1] ? args[distArgIndex + 1] : 'dist'
);
const assetsDir = path.join(distDir, 'assets');
const indexHtmlPath = path.join(distDir, 'index.html');

const errors = [];

const indexHtml = readFileSync(indexHtmlPath, 'utf8');
const assetFiles = readdirSync(assetsDir);

const reactChunks = assetFiles.filter((f) => /^react-[^/]+\.js$/.test(f));
const threeChunks = assetFiles.filter((f) => /^three-[^/]+\.js$/.test(f));

if (reactChunks.length === 0) {
  errors.push('Expected a dedicated react-*.js vendor chunk in dist/assets/, but none was found.');
} else {
  for (const rc of reactChunks) {
    if (statSync(path.join(assetsDir, rc)).size === 0) {
      errors.push(`React vendor chunk is empty: ${rc}`);
    }
  }
}

if (threeChunks.length === 0) {
  errors.push('Expected a lazy three-*.js chunk in dist/assets/, but none was found.');
}

const preloadRegex = /<link\b[^>]*rel=["']modulepreload["'][^>]*href=["']([^"']+)["'][^>]*>/gi;
const preloadHrefs = [];
for (const match of indexHtml.matchAll(preloadRegex)) {
  preloadHrefs.push(match[1]);
}
const preloadHrefFirstRegex = /<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["']modulepreload["'][^>]*>/gi;
for (const match of indexHtml.matchAll(preloadHrefFirstRegex)) {
  if (!preloadHrefs.includes(match[1])) {
    preloadHrefs.push(match[1]);
  }
}

for (const href of preloadHrefs) {
  if (/(?:^|\/)three-[^/]+\.js$/i.test(href)) {
    errors.push(`dist/index.html preloads Three.js chunk via modulepreload: ${href}`);
  }
}

const entryScriptMatch = indexHtml.match(
  /<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*>/i
);
if (!entryScriptMatch) {
  errors.push('Could not locate module entry <script> tag in dist/index.html.');
} else {
  const entryHref = entryScriptMatch[1];
  const entryFilename = path.basename(entryHref);

  if (/^three-[^/]+\.js$/i.test(entryFilename)) {
    errors.push(`Entry script directly points to Three.js chunk: ${entryHref}`);
  }

  // Walk the static import graph starting from the entry chunk to ensure
  // neither the entry chunk nor any of its statically imported chunks pulls in three-*.js.
  const staticImportRegex =
    /(?:^|[;\n])\s*import(?:\s*[^;'"()\n]+?\s*from\s*|\s*)["'](\.\/[^"']+\.js)["']/g;

  const visited = new Set();
  const queue = [{ file: entryFilename, chain: [entryFilename] }];

  while (queue.length > 0) {
    const { file, chain } = queue.shift();
    if (visited.has(file)) continue;
    visited.add(file);

    const filePath = path.join(assetsDir, file);
    const code = readFileSync(filePath, 'utf8');

    for (const match of code.matchAll(staticImportRegex)) {
      const importedFile = path.basename(match[1]);
      if (/^three-[^/]+\.js$/i.test(importedFile)) {
        errors.push(
          `Static import of Three.js chunk detected in startup graph: ${[...chain, importedFile].join(' -> ')}`
        );
      } else if (!visited.has(importedFile) && assetFiles.includes(importedFile)) {
        queue.push({ file: importedFile, chain: [...chain, importedFile] });
      }
    }
  }
}

if (errors.length > 0) {
  console.error('Build chunk isolation check FAILED:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Build chunk isolation check passed: react chunk (${reactChunks.join(', ')}) isolated; lazy three chunk (${threeChunks.join(', ')}) excluded from dist/index.html preloads and startup static imports.`
);
