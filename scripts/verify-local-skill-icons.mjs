import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const targetPath = resolve('src/components/CraftLab3D.tsx');
const content = readFileSync(targetPath, 'utf8');

const forbiddenPatterns = [
  { label: 'cdn.simpleicons.org URL', pattern: /cdn\.simpleicons\.org/i },
  { label: 'google.com/s2/favicons URL', pattern: /google\.com\/s2\/favicons/i },
  { label: 'iconUrl property', pattern: /\biconUrl\b/ },
  { label: 'faviconUrl property', pattern: /\bfaviconUrl\b/ },
];

const violations = forbiddenPatterns.filter(({ pattern }) => pattern.test(content));

if (violations.length > 0) {
  console.error(
    `FAIL: ${targetPath} must use local SVG skill icons only. Found forbidden references:`
  );
  for (const { label } of violations) {
    console.error(`  - ${label}`);
  }
  process.exit(1);
}

console.log('PASS: src/components/CraftLab3D.tsx contains no external skill icon URLs.');
