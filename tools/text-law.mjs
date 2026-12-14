#!/usr/bin/env node
/**
 * text-law.mjs — U-8 TEXT-REGISTRY POLICY CHECK.
 *
 * Every `ctx.fillText(` site in the scene drawers whose type is viewer-
 * readable (>= LABEL_FLOOR = 34px at the nearest preceding setFont) must be
 * guard-visible: wrapped in labelText()/registerText() within 3 lines, OR
 * declared in the GHOST_TEXT set below (annotation/ghost copy that is
 * unregistered BY DECLARATION). A readable site with neither fails the law.
 *
 * Usage: node tools/text-law.mjs [--strict]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = [
  'src/lib/engine/scenes-text.ts', 'src/lib/engine/scenes-data.ts',
  'src/lib/engine/scenes-finance.ts', 'src/lib/engine/scenes-host.ts',
  'src/lib/engine/charts.ts',
];
// Unregistered BY DECLARATION: ghost/annotation/transient copy (never
// viewer-must-read at the feed), or text already covered by a band
// registration drawn in the same block.
const GHOST_TEXT = new Set([
  'watermark', 'progress', 'sourceTag', 'ghost', 'sceneTitle', 'kicker ghost',
]);

let total = 0, covered = 0, violations = [];
for (const rel of FILES) {
  const full = path.join(REPO, rel);
  if (!fs.existsSync(full)) continue;
  const lines = fs.readFileSync(full, 'utf8').split('\n');
  let size = 24;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    const sf = ln.match(/setFont\(ctx,\s*(\d+)/);
    if (sf) size = Number(sf[1]);
    if (!/ctx\.fillText\(/.test(ln)) continue;
    if (size < 34) continue; // sub-floor text is not the law's subject
    total++;
    const window = lines.slice(Math.max(0, i - 3), i + 2).join('\n');
    if (/registerText\(|labelText\(/.test(window)) { covered++; continue; }
    violations.push(`${rel}:${i + 1} (size ${size})`);
  }
}
console.log(`text-law: ${total} readable fillText sites, ${covered} guard-visible (${Math.round((covered / Math.max(1, total)) * 100)}%), ${violations.length} unregistered`);
if (violations.length) {
  console.log('unregistered sites (first 40):');
  violations.slice(0, 40).forEach((v) => console.log('  ' + v));
}
if (process.argv.includes('--strict') && violations.length > 0) process.exit(1);
