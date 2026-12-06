// Render-cost benchmark: draws N frames spread across the film, prints ms/frame.
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCanvas, registerFont } from 'canvas';

const require2 = createRequire(import.meta.url);
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = path.join(REPO, '.render-check-build');
for (const [f, family, weight] of [
  ['Inter-400.ttf', 'Inter', 400], ['Inter-600.ttf', 'Inter', 600], ['Inter-700.ttf', 'Inter', 700],
  ['Fraunces-400.ttf', 'Fraunces', 400], ['Fraunces-600.ttf', 'Fraunces', 600], ['Fraunces-700.ttf', 'Fraunces', 700],
]) registerFont(path.join(REPO, 'public', 'fonts', f), { family, weight: String(weight) });
globalThis.document = { createElement: () => createCanvas(192, 192) };
globalThis.OffscreenCanvas = class { constructor(w, h) { return createCanvas(w, h); } };

const manifest = { lines: {} };
try {
  const realPath = path.join(REPO, '.render-assets', 'manifest.json');
  if (fs.existsSync(realPath)) {
    const real = JSON.parse(fs.readFileSync(realPath, 'utf8'));
    for (const [id, line] of Object.entries(real.lines)) manifest.lines[id] = line;
  }
} catch {}
if (!Object.keys(manifest.lines).length) {
  const { SCRIPT } = require2(path.join(BUILD, 'script-data.js'));
  for (const [ci, ch] of (SCRIPT.chapters || []).entries()) {
    (ch.beats || []).forEach((beat, bi) => {
      const words = (beat.vo || '').split(/\s+/).filter(Boolean);
      let t = 0; const out = [];
      for (const w of words) { const d = Math.min(650, 180 + w.length * 38); out.push({ t: Math.round(t), d: Math.round(d), w }); t += d + 45; }
      manifest.lines[`${ci}-${bi}-0`] = { key: `s-${ci}-${bi}`, durationMs: Math.round(t), words: out };
    });
  }
}
const { buildTimeline } = require2(path.join(BUILD, 'timeline.js'));
const { drawFrame } = require2(path.join(BUILD, 'director.js'));
const tl = buildTimeline(manifest, 30);
const canvas = createCanvas(1920, 1080);
const ctx = canvas.getContext('2d');
const N = Number(process.argv[2] || 240);
const step = Math.max(1000, Math.floor(tl.durationMs / N));
const t0 = Date.now();
let n = 0;
for (let t = 0; t < tl.durationMs && n < N; t += step, n++) {
  drawFrame(ctx, tl, t, {});
}
const ms = (Date.now() - t0) / Math.max(1, n);
console.log(`frames ${n} · ${ms.toFixed(1)} ms/frame · est full-film (47.5k frames): ${(ms * 47500 / 3600000).toFixed(1)} h`);
