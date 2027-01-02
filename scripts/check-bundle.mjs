import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const DIST_HTML = path.join(DIST_DIR, 'index.html');
const DIST_ASSETS = path.join(DIST_DIR, 'assets');
const BASELINE_ENTRY_GZIP9_KB = 57.86;
const MIN_REDUCTION_KB = 20.0;
const MAX_ENTRY_GZIP9_KB = BASELINE_ENTRY_GZIP9_KB - MIN_REDUCTION_KB;

if (!fs.existsSync(DIST_ASSETS) || !fs.existsSync(DIST_HTML)) {
  console.error('FAIL: dist/index.html or dist/assets not found. Run `npm run build` first.');
  process.exit(1);
}

const files = fs.readdirSync(DIST_ASSETS);
const jsFiles = files.filter((f) => f.endsWith('.js'));

const html = fs.readFileSync(DIST_HTML, 'utf8');
const entryMatch = html.match(/<script[^>]+src="\/assets\/(index-[^"]+\.js)"/);
const entryFile = entryMatch?.[1];
if (!entryFile || !jsFiles.includes(entryFile)) {
  console.error('FAIL: Entry chunk index-*.js referenced by dist/index.html not found in dist/assets.');
  process.exit(1);
}

const requiredAsyncChunks = [
  'WorkOrbit3D',
  'CraftLab3D',
  'ContactBay3D',
  'AccessibilityPanel',
  'hi',
  'te',
  'ta',
  'kn',
  'es',
  'fr',
];

const failures = [];

for (const name of requiredAsyncChunks) {
  const regex = new RegExp(`^${name}-[^.]+\\.js$`);
  if (!jsFiles.some((f) => regex.test(f))) {
    failures.push(`Missing async chunk for "${name}" (expected ${name}-*.js in dist/assets)`);
  }
}

const entryPath = path.join(DIST_ASSETS, entryFile);
const entryBuf = fs.readFileSync(entryPath);
const entryText = entryBuf.toString('utf8');
const entryRawKb = entryBuf.length / 1024;
const entryGzip9Kb = zlib.gzipSync(entryBuf, { level: 9 }).length / 1024;

// Guard against deferred locales or components re-entering the initial entry chunk
const forbiddenEntryMarkers = [
  { label: 'Hindi locale (hi)', marker: 'मैं वही डिज़ाइन करता हूँ' },
  { label: 'Telugu locale (te)', marker: 'విరిగిపోని డిజైన్‌ను' },
  { label: 'Tamil locale (ta)', marker: 'உடையாதவற்றையே' },
  { label: 'Kannada locale (kn)', marker: 'ಮುರಿಯದ ವಿನ್ಯಾಸವನ್ನು' },
  { label: 'Spanish locale (es)', marker: 'Diseño lo que no se rompe.' },
  { label: 'French locale (fr)', marker: 'Je conçois ce qui ne casse pas.' },
  { label: 'AccessibilityPanel', marker: 'cvd-deuteranopia' },
  { label: 'WorkOrbit3D', marker: 'lens-clip-left' },
  { label: 'CraftLab3D', marker: 'Skills moving left to right' },
  { label: 'ContactBay3D', marker: 'Vishal Rathod illustrated avatar' },
];

for (const { label, marker } of forbiddenEntryMarkers) {
  if (entryText.includes(marker)) {
    failures.push(`Deferred module "${label}" leaked back into entry chunk ${entryFile}`);
  }
}

if (entryGzip9Kb > MAX_ENTRY_GZIP9_KB) {
  failures.push(
    `Entry chunk ${entryFile} gzip9 size (${entryGzip9Kb.toFixed(2)} KB) exceeds budget (${MAX_ENTRY_GZIP9_KB.toFixed(2)} KB, at least ${MIN_REDUCTION_KB} KB below ${BASELINE_ENTRY_GZIP9_KB} KB baseline)`
  );
}

console.log(
  `Entry chunk: ${entryFile} — ${entryRawKb.toFixed(2)} KB raw, ${entryGzip9Kb.toFixed(2)} KB gzip9 (baseline: ${BASELINE_ENTRY_GZIP9_KB} KB, reduction: ${(BASELINE_ENTRY_GZIP9_KB - entryGzip9Kb).toFixed(2)} KB)`
);

if (failures.length > 0) {
  for (const msg of failures) {
    console.error(`FAIL: ${msg}`);
  }
  process.exit(1);
}

console.log('PASS: All 10 deferred modules are code-split and entry bundle meets size budget.');
