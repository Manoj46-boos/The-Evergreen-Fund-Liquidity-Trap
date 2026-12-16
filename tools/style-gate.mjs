/**
 * style-gate.mjs — U4/U5 upgrade: automated STYLE + MOTION gate for CI.
 * Renders sampled frames per scene beat from the compiled engine and fails
 * the build on: (1) near-empty frames, (2) content clipped at frame edges,
 * (3) near-static beats (per-frame diff below the motion floor).
 *
 * Run: node tools/style-gate.mjs [--cut full|first] [--step 3] [--motion]
 * Exit 1 if any gate fails. Free deps only (node-canvas, already installed).
 */
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCanvas, registerFont } from 'canvas';

const require = createRequire(import.meta.url);
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = path.join(REPO, '.render-check-build');

for (const [f, fam, w] of [
  ['Inter-400.ttf', 'Inter', 400], ['Inter-600.ttf', 'Inter', 600], ['Inter-700.ttf', 'Inter', 700],
  ['Fraunces-400.ttf', 'Fraunces', 400], ['Fraunces-600.ttf', 'Fraunces', 600], ['Fraunces-700.ttf', 'Fraunces', 700],
]) registerFont(path.join(REPO, 'public', 'fonts', f), { family: fam, weight: String(w) });
globalThis.document = { createElement: () => createCanvas(192, 192) };
globalThis.OffscreenCanvas = class { constructor(w, h) { return createCanvas(w, h); } };

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : d; };
const CUT = arg('cut', 'full');
const sd = require(path.join(BUILD, 'script-data.js'));
let manifestFile = 'manifest.json';
if (CUT === 'first' && sd.FIRST_UPLOAD_CUT) {
  sd.SCRIPT = sd.FIRST_UPLOAD_CUT;
  manifestFile = 'manifest-first.json';
}
const manifest = JSON.parse(fs.readFileSync(path.join(REPO, '.render-assets', manifestFile), 'utf8'));
const { buildTimeline } = require(path.join(BUILD, 'timeline.js'));
const { drawFrame } = require(path.join(BUILD, 'director.js'));
const tl = buildTimeline(manifest, 24);
const OPTS = { captions: 'karaoke', channelName: 'The Data Desk',
  nextVideoTitle: 'NAV Lag Explained: Who Pays When the Mark Is Wrong (With the Math)',
  watermark: true, progressBar: true };

const W = 1920, H = 1080;
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');
ctx.imageSmoothingQuality = 'high';

// design-grid background tones (the vault navy) — pixels outside these bands
// near the frame edge mean content is being clipped by the camera
const BG_MIN = 8, BG_MAX = 95;

function analyze(tMs) {
  drawFrame(ctx, tl, tMs, OPTS);
  const small = { w: 320, h: 180 };
  const tmp = createCanvas(small.w, small.h);
  const tctx = tmp.getContext('2d');
  tctx.imageSmoothingQuality = 'high';
  tctx.drawImage(canvas, 0, 0, small.w, small.h);
  const img = tctx.getImageData(0, 0, small.w, small.h).data;
  const lum = (i) => 0.2126 * img[i] + 0.7152 * img[i + 1] + 0.0722 * img[i + 2];
  let ink = 0, edge = 0;
  for (let y = 0; y < small.h; y++) {
    for (let x = 0; x < small.w; x++) {
      const i = (y * small.w + x) * 4;
      const L = lum(i);
      if (L > BG_MAX) ink++;
      // edge-clip check: LEFT/RIGHT 2px columns only. The top 4px (watermark
      // row) and bottom 4px (progress bar) are BY-DESIGN fixed furniture —
      // never treat them as clipping.
      const onEdge = (x < 2 || x >= small.w - 2) && y > 4 && y < small.h - 4;
      if (onEdge && L > BG_MAX + 30) edge++;
    }
  }
  return { inkPct: (ink / (small.w * small.h)) * 100, edgePx: edge, canvas };
}

function frameDiff(t1, t2) {
  const a = createCanvas(480, 270), b = createCanvas(480, 270);
  const actx = a.getContext('2d'), bctx = b.getContext('2d');
  actx.imageSmoothingQuality = bctx.imageSmoothingQuality = 'high';
  drawFrame(ctx, tl, t1, OPTS); actx.drawImage(ctx.canvas, 0, 0, 480, 270);
  drawFrame(ctx, tl, t2, OPTS); bctx.drawImage(ctx.canvas, 0, 0, 480, 270);
  const ia = actx.getImageData(0, 0, 480, 270).data;
  const ib = bctx.getImageData(0, 0, 480, 270).data;
  let s = 0;
  for (let i = 0; i < ia.length; i += 4) {
    s += Math.abs(0.2126 * ia[i] + 0.7152 * ia[i + 1] + 0.0722 * ia[i + 2]
        - 0.2126 * ib[i] - 0.7152 * ib[i + 1] - 0.0722 * ib[i + 2]);
  }
  return s / (480 * 270);
}

const stepS = Number(arg('step', 3));
const fails = [];
const rows = [];
for (const b of tl.beats) {
  // PLAYBOOK D1 — statement plates are STILL BY DESIGN: the same
  // classification the motion floor uses governs the ink floor too.
  // A quoteCard / stampCard / bigText hold is one serif line + kicker
  // on the vault plate — measured 3.0–3.9% ink on the shipped cut
  // (this gate's own calibration run), which the flat 4% floor
  // convicted as EMPTY. A false red here forces --skip-gates on every
  // legitimate render — the exact "gates that can fail but do not
  // block are decoration" failure the review convicted (E-37),
  // inverted. Statement plates floor at 2.5% (a true empty — a bare
  // background frame — sits at 0–1% and still fails); every other
  // family keeps the calibrated 4%.
  const stmtInk = ['bigText', 'stampCard', 'quoteCard'].includes(b.beat.scene.type);
  const mid = b.startMs + (b.endMs - b.startMs) * 0.5;
  const { inkPct, edgePx } = analyze(mid);
  const tag = `${(mid / 1000).toFixed(1)}s ${b.beat.scene.type}/${b.beat.scene.sceneKey}`;
  const inkFloor = stmtInk ? 2.5 : 4.0;
  if (inkPct < inkFloor) fails.push(`EMPTY  ${tag} ink ${inkPct.toFixed(1)}% (floor ${inkFloor})`);
  if (edgePx > 40) fails.push(`CLIP   ${tag} ${edgePx} bright edge px`);
  // motion floor: 1/12s apart inside the beat. Statement beats (bigText /
  // stampCard / quoteCard) are STILL BY DESIGN (PLAYBOOK D1) — floor 0.15;
  // every other family must show living motion (floor 0.35).
  if (process.argv.includes('--motion') && b.endMs - b.startMs > 6000) {
    const t1 = b.startMs + (b.endMs - b.startMs) * 0.45;
    const d = frameDiff(t1, t1 + 1000 / 12);
    const stmt = stmtInk;
    const floor = stmt ? 0.15 : 0.35;
    rows.push({ tag, d });
    if (d < floor) fails.push(`STATIC ${tag} diff ${d.toFixed(2)}/frame (floor ${floor})`);
  }
  void stepS;
}
console.log(`style-gate: ${tl.beats.length} beats checked, ${fails.length} failures`);
for (const f of fails.slice(0, 40)) console.log('  !! ' + f);
if (rows.length) {
  const worst = rows.sort((a, b2) => a.d - b2.d).slice(0, 10);
  console.log('\nleast-motion beats (diff per 1/12s):');
  for (const r of worst) console.log(`  ${r.d.toFixed(2)}  ${r.tag}`);
}
process.exit(fails.length ? 1 : 0);
