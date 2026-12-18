#!/usr/bin/env node
/**
 * cadence-gate.mjs — R4 upgrade tool (retention pacing gate).
 * Renders the film at ~1 frame per step and flags the longest VISUALLY
 * STATIC stretches (mean absolute pixel delta below threshold for N
 * consecutive samples). Premium retention grammar: something must change
 * on screen at least every ~3s; a static stretch > 6s is a retention leak.
 *
 * Usage: node tools/cadence-gate.mjs [--step 1500] [--limit 20] [--min 6000]
 * Works headless on Kaggle (same build recipe as frame-dump.mjs).
 */
import path from 'node:path';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCanvas, registerFont } from 'canvas';

const require = createRequire(import.meta.url);
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = path.join(REPO, '.render-check-build');

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? Number(process.argv[i + 1]) : d; };
const flag = (n) => process.argv.includes('--' + n);
const STEP = arg('step', 1500);       // ms between sampled frames
const MINRUN = arg('min', 6000);      // flag static stretches >= 6s
const LIMIT = arg('limit', 20);       // report the N worst

// U4 (review Part 3 — THE CADENCE LAW): `--law` runs the report's hard
// rule the master renderer honors — RED when any window has no
// scene-level visual change for >8s inside the first 10 minutes, or >12s
// later; AMBER when a single beat exceeds 20s (reported, not fatal). The
// worst windows print with timestamps so fixes are targeted.
const LAW = flag('law');

if (!fs.existsSync(path.join(BUILD, 'director.js'))) {
  const files = ['theme','easing','effects','stickman','stickman-v2','charts','textfx','collision','scene-context','scene-props','scenes-host','scenes-data','scenes-text','analytics','script-data','timeline','director','thumbnail','shorts']
    .map(f => path.join(REPO, 'src/lib/engine', f + '.ts')).filter(f => fs.existsSync(f));
  execSync(['node_modules/.bin/tsc', ...files, '--outDir', BUILD, '--module', 'commonjs',
    '--moduleResolution', 'node', '--target', 'es2022', '--skipLibCheck', '--esModuleInterop',
    '--resolveJsonModule'].join(' '), { stdio: 'inherit', cwd: REPO });
}
for (const [f, fam, w] of [
  ['Inter-400.ttf','Inter',400],['Inter-600.ttf','Inter',600],['Inter-700.ttf','Inter',700],
  ['Fraunces-400.ttf','Fraunces',400],['Fraunces-600.ttf','Fraunces',600],['Fraunces-700.ttf','Fraunces',700],
]) registerFont(path.join(REPO, 'public/fonts', f), { family: fam, weight: String(w) });
globalThis.document = { createElement: () => createCanvas(192, 192) };
globalThis.OffscreenCanvas = class { constructor(w, h) { return createCanvas(w, h); } };

const { SCRIPT } = require(path.join(BUILD, 'script-data.js'));
const { splitSentences } = require(path.join(BUILD, 'easing.js'));
const { buildTimeline } = require(path.join(BUILD, 'timeline.js'));
const { drawFrame } = require(path.join(BUILD, 'director.js'));

function estWords(text) {
  const words = text.split(/\s+/).filter(Boolean); const out = []; let t = 0;
  for (const w of words) { const d = Math.min(650, 180 + w.length * 38); out.push({ t: Math.round(t), d: Math.round(d), w }); t += d + 45; }
  return { words: out, durMs: Math.round(t) };
}
const manifest = { lines: {} };
SCRIPT.forEach((c, ci) => c.beats.forEach((b, bi) => splitSentences(b.vo).forEach((tx, si) => {
  const { words, durMs } = estWords(tx);
  manifest.lines[`${ci}-${bi}-${si}`] = { key: `s-${ci}-${bi}-${si}`, durationMs: durMs, words };
})));
const tl = buildTimeline(manifest, 30);
const OPTS = { captions: 'karaoke', channelName: 'The Data Desk', nextVideoTitle: 'NAV Lag Explained', watermark: true, progressBar: true };

// sample at 480x270 — cadence is a macro property, not a pixel one
const W = 480, H = 270;
const cv = createCanvas(W, H);
const ctx = cv.getContext('2d');
ctx.imageSmoothingQuality = 'high';
const full = createCanvas(1920, 1080);
const fctx = full.getContext('2d');

let prev = null;
let runStart = null;
const stretches = [];
const beats = tl.beats.map(b => ({ ch: b.chapter, bi: b.beatIndex, type: b.beat.scene.type, key: b.beat.scene.sceneKey, start: b.startMs, end: b.endMs }));
const label = (t) => {
  const b = beats.find(x => t >= x.start && t < x.end) || beats[0];
  return `ch${b.ch + 1} ${b.type} (${b.key})`;
};
// U4 — the act-aware limits: the first 10 minutes hold the tight floor
// (8s), the back half relaxes to 12s; a beat over 20s is amber.
const EARLY_MS = 600000, EARLY_LIMIT = arg('early', 8000), LATE_LIMIT = arg('late', 12000);
const staticLimitAt = (t) => (t < EARLY_MS ? EARLY_LIMIT : LATE_LIMIT);
// U4 amber — single beats over 20s (the report's amber class)
const amber = beats.filter(b => b.end - b.start > 20000);
for (let t = 0; t < tl.durationMs; t += STEP) {
  drawFrame(fctx, tl, t, OPTS);
  ctx.drawImage(full, 0, 0, W, H);
  const cur = ctx.getImageData(0, 0, W, H).data;
  if (prev) {
    let sum = 0;
    for (let i = 0; i < cur.length; i += 16) sum += Math.abs(cur[i] - prev[i]) + Math.abs(cur[i + 1] - prev[i + 1]) + Math.abs(cur[i + 2] - prev[i + 2]);
    const mad = sum / (cur.length / 16) / 3; // 0..255 mean abs channel delta
    const staticFrame = mad < 4.5;           // < ~1% channel motion = static
    if (staticFrame && runStart === null) runStart = t - STEP;
    if (!staticFrame && runStart !== null) {
      const dur = t - runStart;
      if (dur >= (LAW ? staticLimitAt(runStart) : MINRUN)) stretches.push({ from: runStart, to: t, dur });
      runStart = null;
    }
  }
  prev = cur;
}
if (runStart !== null) {
  const dur = tl.durationMs - runStart;
  if (dur >= (LAW ? staticLimitAt(runStart) : MINRUN)) stretches.push({ from: runStart, to: tl.durationMs, dur });
}
stretches.sort((a, b) => b.dur - a.dur);
console.log(`cadence-gate${LAW ? ' [LAW: red > 8s early / > 12s late]' : ''}: ${stretches.length} static stretch(es) >= ${(LAW ? 8 : MINRUN / 1000)}s (step ${STEP}ms)`);
for (const s of stretches.slice(0, LIMIT)) {
  console.log(`  ${(s.dur / 1000).toFixed(1)}s  ${(s.from / 1000).toFixed(0)}s → ${(s.to / 1000).toFixed(0)}s   ${label(s.from + 100)} → ${label(s.to - 100)}`);
}
if (amber.length) {
  console.log(`amber — ${amber.length} beat(s) over 20s (reported, not fatal):`);
  for (const b of amber.slice(0, LIMIT)) console.log(`  ${((b.end - b.start) / 1000).toFixed(1)}s  ${(b.start / 1000).toFixed(0)}s  ch${b.ch + 1} ${b.type} (${b.key})`);
}
if (stretches.length) process.exit(1);
