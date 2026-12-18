// Copies the static site into www/, the folder Capacitor ships inside the Android app and GitHub Pages serves.
import { cpSync, mkdirSync, rmSync } from 'node:fs';

const OUT = 'www';
const FILES = ['index.html', 'privacy.html', 'style.css', 'units.js', 'script.js', 'sw.js', 'manifest.webmanifest', 'paymana.mobileconfig'];
const DIRS = ['icons', 'fonts'];

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const f of FILES) cpSync(f, `${OUT}/${f}`);
for (const d of DIRS) cpSync(d, `${OUT}/${d}`, { recursive: true });
console.log(`Built ${OUT}/`);
