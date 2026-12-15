/**
 * Pair-frame — render ONE evidence frame at an exact film timestamp from the
 * REAL TTS manifest (the 28.2-minute timeline the review timestamps use).
 * Companion to frame-dump.mjs, but manifest-true and feed-aware.
 *
 * Usage:
 *   node tools/pair-frame.mjs --at 120.5 --out /path/BEFORE_F03_bars.png
 *   node tools/pair-frame.mjs --at 120.5 --out f.png --feed   (adds -feed320.png)
 *   node tools/pair-frame.mjs --at 120.5 --out f.png --rebuild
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

const arg = (name, def = undefined) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : def;
};
const flag = (name) => process.argv.includes(`--${name}`);

if (flag('rebuild') || !fs.existsSync(path.join(BUILD, 'director.js'))) {
  const files = [
    'theme', 'easing', 'effects', 'stickman', 'stickman-v2', 'charts', 'textfx',
    'collision', 'scene-context', 'scene-props', 'scenes-host', 'scenes-data', 'scenes-text',
    'analytics', 'script-data', 'timeline', 'director', 'thumbnail', 'shorts',
  ].map((f) => path.join(REPO, 'src', 'lib', 'engine', f + '.ts'));
  const list = files.filter((f) => fs.existsSync(f));
  execSync(
    ['node_modules/.bin/tsc', ...list,
     '--outDir', BUILD, '--module', 'commonjs', '--moduleResolution', 'node',
     '--target', 'es2022', '--skipLibCheck', '--esModuleInterop', '--resolveJsonModule'].join(' '),
    { stdio: 'inherit', cwd: REPO }
  );
}

for (const [f, family, weight] of [
  ['Inter-400.ttf', 'Inter', 400], ['Inter-600.ttf', 'Inter', 600], ['Inter-700.ttf', 'Inter', 700],
  ['Fraunces-400.ttf', 'Fraunces', 400], ['Fraunces-600.ttf', 'Fraunces', 600], ['Fraunces-700.ttf', 'Fraunces', 700],
]) {
  registerFont(path.join(REPO, 'public', 'fonts', f), { family, weight: String(weight) });
}
globalThis.document = { createElement: () => createCanvas(192, 192) };
globalThis.OffscreenCanvas = class { constructor(w, h) { return createCanvas(w, h); } };

const { SCRIPT } = require(path.join(BUILD, 'script-data.js'));
const { buildTimeline } = require(path.join(BUILD, 'timeline.js'));
const { drawFrame } = require(path.join(BUILD, 'director.js'));
const manifest = JSON.parse(fs.readFileSync(path.join(REPO, '.render-assets', 'manifest.json'), 'utf8'));

const OPTS = {
  captions: 'karaoke',
  channelName: 'The Data Desk',
  nextVideoTitle: 'NAV Lag Explained: Who Pays When the Mark Is Wrong (With the Math)',
  watermark: true,
  progressBar: true,
};

const FPS = 30;
const tl = buildTimeline(manifest, FPS);
const atMs = Math.round(Number(arg('at', 0)) * 1000);
const out = arg('out', '/tmp/pair-frame.png');
const W = 1920, H = 1080;

const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');
ctx.imageSmoothingQuality = 'high';
drawFrame(ctx, tl, atMs, OPTS);
fs.writeFileSync(out, canvas.toBuffer('image/png'));
console.log(`saved ${out} @ ${atMs}ms (timeline: ${(tl.durationMs / 60000).toFixed(1)} min)`);

if (flag('feed')) {
  const sharp = require('sharp');
  const feed = out.replace(/\.png$/, '-feed320.png');
  await sharp(out).resize({ width: 320 }).png().toFile(feed);
  console.log(`saved ${feed} (320px phone gate)`);
}

// which scene group is on screen at this ms (for naming/evidence sheets)
const groups = tl.groups ?? tl.sceneGroups ?? [];
if (Array.isArray(groups)) {
  for (const g of groups) {
    if (atMs >= g.startMs && atMs < g.endMs) {
      console.log(`scene: ${g.scene ?? g.key ?? '?'} [${(g.startMs / 1000).toFixed(1)}s → ${(g.endMs / 1000).toFixed(1)}s] beat ${g.beatId ?? g.beat ?? '?'}`);
      break;
    }
  }
}
