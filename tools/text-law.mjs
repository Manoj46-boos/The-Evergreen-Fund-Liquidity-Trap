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

// ── U8 (report Part 3 — FEED-SCALE BODY FLOORS): the per-scene minimum
// body floors (design px @1080p) the report's floor table prescribes. Any
// setFont in a scene's drawer below its floor (outside the GHOST_TEXT
// annotations, which the law already excludes) turns the tool RED — the
// 320px feed's body copy must be readable, not just the headline.
const FLOORS = {
  systemMap: { label: 26, pill: 24 },
  wrapperMatrix: { cardBody: 30, queueLabel: 28 },
  auditChecklist: { listRow: 26, cardBody: 28 },
  caseFiles: { chip: 24 },
};
const SCENE_SIZE_FLOOR = {
  systemMap: Math.min(FLOORS.systemMap.label, FLOORS.systemMap.pill),          // 24
  wrapperMatrix: Math.min(FLOORS.wrapperMatrix.cardBody, FLOORS.wrapperMatrix.queueLabel), // 28
  auditChecklist: Math.min(FLOORS.auditChecklist.listRow, FLOORS.auditChecklist.cardBody), // 26
  caseFiles: FLOORS.caseFiles.chip,                                            // 24
};
const SCENE_FILES = {
  systemMap: 'src/lib/engine/scenes-finance.ts',
  wrapperMatrix: 'src/lib/engine/scenes-finance.ts',
  auditChecklist: 'src/lib/engine/scenes-finance.ts',
  caseFiles: 'src/lib/engine/scenes-finance.ts',
};
const floorViolations = [];
for (const [scene, floor] of Object.entries(SCENE_SIZE_FLOOR)) {
  const full = path.join(REPO, SCENE_FILES[scene]);
  if (!fs.existsSync(full)) continue;
  const src = fs.readFileSync(full, 'utf8');
  const fn = src.indexOf(`function ${scene === 'caseFiles' ? 'caseFilesScene' : scene + 'Scene'}`);
  if (fn < 0) { floorViolations.push(`${scene}: drawer not found`); continue; }
  // the drawer's body: to the next top-level 'export function' / 'function '
  const next = src.slice(fn + 1).search(/\nexport function |\nfunction /);
  const body = src.slice(fn, next < 0 ? undefined : fn + 1 + next);
  const re = /setFont\(ctx,\s*(\d+)/g;
  let m;
  while ((m = re.exec(body))) {
    const size = Number(m[1]);
    if (size < floor) {
      const lineNo = src.slice(0, fn + m.index).split('\n').length;
      floorViolations.push(`${scene} sets ${size}px (floor ${floor}) at ${SCENE_FILES[scene]}:${lineNo}`);
    }
  }
}
if (floorViolations.length) {
  console.log(`text-law U8 FLOORS: ${floorViolations.length} below-floor sites:`);
  floorViolations.forEach((v) => console.log('  ' + v));
} else {
  console.log('text-law U8 FLOORS: every per-scene body floor holds (systemMap 24 · wrapperMatrix 28 · auditChecklist 26 · caseFiles 24)');
}
if (process.argv.includes('--strict') && (violations.length > 0 || floorViolations.length > 0)) process.exit(1);
