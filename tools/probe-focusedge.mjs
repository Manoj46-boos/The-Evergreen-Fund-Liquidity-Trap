// Probe: wrapperMatrix fingertip vs the declared focusEdge rect.
import path from 'node:path';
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
const guard = require2(path.join(BUILD, 'collision.js'));
const { buildTimeline } = require2(path.join(BUILD, 'timeline.js'));
const { drawFrame } = require2(path.join(BUILD, 'director.js'));
const canvas = createCanvas(1920, 1080);
const ctx = canvas.getContext('2d');
guard.collisionGuard.enabled = true;
const { SCRIPT } = require2(path.join(BUILD, 'script-data.js'));
const manifest = { lines: {} };
for (const [ci, ch] of (SCRIPT.chapters || []).entries()) {
  (ch.beats || []).forEach((beat, bi) => {
    const text = beat.vo || '';
    const words = text.split(/\s+/).filter(Boolean);
    let t = 0; const out = [];
    for (const w of words) { const d = Math.min(650, 180 + w.length * 38); out.push({ t: Math.round(t), d: Math.round(d), w }); t += d + 45; }
    manifest.lines[`${ci}-${bi}-0`] = { key: `s-${ci}-${bi}`, durationMs: Math.round(t), words: out };
  });
}
const tl = buildTimeline(manifest, 30);
const wm = tl.beats.filter((b) => b.beat.scene.sceneKey === 'c9-map');
console.log('c9-map beats:', wm.length, wm.map((b) => `${b.beat.scene.sceneKey} type=${b.beat.scene.type}@${Math.round(b.startMs)}-${Math.round(b.endMs)} stage=${b.beat.scene.stage}`));
const b = wm[2];
const tS = Math.round(b.startMs + (b.endMs - b.startMs) * 0.55);
guard.resetGuard('probe');
drawFrame(ctx, tl, tS, {});
const rects = guard.guardRects();
console.log('point rects:', rects.filter((r) => r.id.startsWith('point@')).map((r) => `${r.id} [${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.w)},${Math.round(r.h)}] cls=${r.cls}`));
console.log('exitNode:', rects.filter((r) => r.id === 'systemMap:exitNode').map((r) => `[${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.w)},${Math.round(r.h)}]`));
console.log('manager:', rects.filter((r) => r.id === 'systemMap:manager').map((r) => `[${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.w)},${Math.round(r.h)}]`));
console.log('contactIds:', guard.guardContactIds());
