import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist-executables', 'offline-web');

fs.mkdirSync(DIST, { recursive: true });

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const child of fs.readdirSync(src)) {
      copyRecursive(path.join(src, child), path.join(dest, child));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

const folders = ['Warriors_Of_Multiverse', 'WOM', 'public'];
for (const folder of folders) {
  const src = path.join(ROOT, folder);
  if (fs.existsSync(src)) {
    copyRecursive(src, path.join(DIST, folder));
  }
}

const files = ['index.html', 'package.json', 'README.md'];
for (const file of files) {
  const src = path.join(ROOT, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(DIST, file));
  }
}

const readmeOffline = `WARRIORS OF MULTIVERSE - OFFLINE BUNDLE
========================================

How to Play:
1. Simply double-click 'index.html' or open 'Warriors_Of_Multiverse/warriors_of_multiverse.html' in Google Chrome, Microsoft Edge, Firefox, or Safari.
2. No internet connection is required.
3. PC Controls: WASD/Arrows to move, J/K/L for attacks, Space to jump, ESC to pause / skip win timer.
4. Mobile Controls: Toggled on automatically on Android/iOS, or enable via Options in Settings.
`;
fs.writeFileSync(path.join(DIST, 'README_OFFLINE.txt'), readmeOffline, 'utf8');

console.log(`Offline Web package assembled successfully in ${DIST}`);
