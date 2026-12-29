/* Idempotent Cross-Platform PWA & Responsive Tag Injector
 * Adds manifest, theme-color, iOS/Android standalone tags, favicon, apple-touch-icon,
 * shared/responsive.css, and shared/pwa.js into every active HTML page.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SKIP_DIRS = new Set(['node_modules', 'report_export', 'report_assets', 'database', 'New folder', '.git']);
const START_MARK = '<!-- HM-PWA-START -->';
const END_MARK = '<!-- HM-PWA-END -->';

function collectHtml(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.isDirectory()) {
      if (SKIP_DIRS.has(ent.name)) continue;
      // Avoid nested duplicate snapshot directory
      if (dir === ROOT && ent.name === 'stitch_healing_mind_platform') continue;
      collectHtml(path.join(dir, ent.name), out);
    } else if (ent.isFile() && ent.name.toLowerCase().endsWith('.html')) {
      out.push(path.join(dir, ent.name));
    }
  }
  return out;
}

function getPrefix(filePath) {
  const relDir = path.relative(ROOT, path.dirname(filePath));
  if (!relDir || relDir === '.') return '';
  const depth = relDir.split(path.sep).length;
  return '../'.repeat(depth);
}

const files = collectHtml(ROOT);
let updated = 0;

for (const file of files) {
  let html = fs.readFileSync(file, 'utf8');
  if (!/<\/head>/i.test(html)) continue;

  const prefix = getPrefix(file);
  const block = [
    START_MARK,
    `  <meta name="theme-color" content="#003d7e"/>`,
    `  <meta name="mobile-web-app-capable" content="yes"/>`,
    `  <meta name="apple-mobile-web-app-capable" content="yes"/>`,
    `  <meta name="apple-mobile-web-app-status-bar-style" content="default"/>`,
    `  <meta name="apple-mobile-web-app-title" content="Healing Mind"/>`,
    `  <link rel="manifest" href="${prefix}manifest.json"/>`,
    `  <link rel="icon" type="image/png" sizes="32x32" href="${prefix}icons/favicon-32.png"/>`,
    `  <link rel="apple-touch-icon" sizes="180x180" href="${prefix}icons/apple-touch-icon.png"/>`,
    `  <link rel="stylesheet" href="${prefix}shared/responsive.css"/>`,
    `  <script src="${prefix}shared/pwa.js" defer></script>`,
    `  ${END_MARK}`
  ].join('\n');

  // Ensure viewport meta includes viewport-fit=cover (for iPhone/Android notch safe areas)
  html = html.replace(/<meta\b([^>]*name=["']viewport["'][^>]*)>/i, (full, attrs) => {
    if (/viewport-fit\s*=/i.test(attrs)) return full;
    if (/content=(["'])(.*?)\1/i.test(attrs)) {
      return full.replace(/content=(["'])(.*?)\1/i, (_, q, val) => `content=${q}${val}, viewport-fit=cover${q}`);
    }
    return full;
  });

  // Replace previous block if re-running, else insert before </head>
  const re = new RegExp(`\\s*${START_MARK}[\\s\\S]*?${END_MARK}`, 'i');
  if (re.test(html)) {
    html = html.replace(re, '\n  ' + block);
  } else {
    html = html.replace(/<\/head>/i, `  ${block}\n</head>`);
  }

  fs.writeFileSync(file, html, 'utf8');
  updated++;
}

console.log(`PWA & Responsive layer injected into ${updated} / ${files.length} HTML pages.`);
