/* Healing Mind Platform — Clean Web Bundle Builder for Capacitor (Android / iOS)
 * Copies ONLY frontend app files into www/ — excludes node_modules, database, secrets,
 * reports, duplicate folders, and build artifacts so the APK stays small and safe.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const WWW = path.join(ROOT, 'www');

const SKIP_DIRS = new Set([
  'node_modules', 'database', 'android', 'ios', 'www',
  'report_export', 'report_assets', 'scripts', 'New folder',
  'stitch_healing_mind_platform', '.git', '.github', '.vscode'
]);

const SKIP_ROOT_EXT = new Set(['.zip', '.pdf', '.md', '.sql', '.db', '.db-wal', '.db-shm', '.pem', '.key', '.crt', '.log']);
const ROOT_FILES = ['index.html', 'manifest.json', 'sw.js'];

fs.rmSync(WWW, { recursive: true, force: true });
fs.mkdirSync(WWW, { recursive: true });

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, ent.name);
    const d = path.join(dst, ent.name);
    if (ent.isDirectory()) {
      if (SKIP_DIRS.has(ent.name)) continue;
      copyDir(s, d);
    } else if (ent.isFile()) {
      const ext = path.extname(ent.name).toLowerCase();
      if (SKIP_ROOT_EXT.has(ext)) continue;
      fs.copyFileSync(s, d);
    }
  }
}

for (const rf of ROOT_FILES) {
  const s = path.join(ROOT, rf);
  if (fs.existsSync(s)) fs.copyFileSync(s, path.join(WWW, rf));
}

for (const ent of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (!ent.isDirectory()) continue;
  if (SKIP_DIRS.has(ent.name)) continue;
  copyDir(path.join(ROOT, ent.name), path.join(WWW, ent.name));
}

// Compute file count and total size
let count = 0;
let bytes = 0;
function walk(d) {
  for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, ent.name);
    if (ent.isDirectory()) walk(p);
    else { count++; bytes += fs.statSync(p).size; }
  }
}
walk(WWW);
console.log(`Built clean www/ bundle: ${count} files, ${(bytes / 1024).toFixed(1)} KB`);
