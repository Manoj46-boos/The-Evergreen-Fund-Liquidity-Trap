/**
 * rig.js — REUSABLE STICK-FIGURE RIG (Part 4 / U3 upgrade)
 * Self-contained: named pose grammar + 2-bone IK + walk cycle + viseme mouth.
 * Renders with node-canvas exactly like the repo's engine (no browser needed).
 *
 * Usage:
 *   const { drawFigure } = require('./rig.js');
 *   drawFigure(ctx, x, groundY, scale, tMs, { pose: 'present', talk: 0.6,
 *              wordTimes: [...], wordTexts: [...], contact: {x,y}, flip: false });
 *
 * Design laws (mirror the repo's): ink limbs 3.5px @ rig 1.0, one shadow,
 * symmetric-at-rest is forbidden, hand lands ON targets via IK.
 */
const INK = '#EAF2FF';          // porcelain ink on navy (the film's ink)
const INK_DIM = 'rgba(234,242,255,0.55)';
const ACCENT = '#D9AE45';       // brass
const HEAD_FILL = '#F5EFE2';    // porcelain egg
const SUIT = '#7A5D10';         // THE ONE OWNED COLOR (brass mass, per the repo's own law)

// ── named pose grammar: one entry per gesture family, blends via lerp ──────
// angles in degrees from DOWN axis; +x = screen right. U/L = upper/lower.
const BASE = { lean: 0, headTilt: 0, lLU: -4, lLL: 2, rLU: 6, rLL: -3, lAU: -14, lAL: -24, rAU: 14, rAL: 30, smile: 0.3 };
const POSES = {
  rest:    { ...BASE },
  talkA:   { ...BASE, lAU: -18, lAL: -14, rAU: 34, rAL: 46, lean: 3 },
  talkB:   { ...BASE, rAU: 39, rAL: 84, lAU: -13, lAL: -10, lean: -2 },
  talkC:   { ...BASE, lAU: -26, lAL: -36, rAU: 69, rAL: 90, lean: 4 },
  point:   { ...BASE, rAU: 78, rAL: 96, lAU: -8, lAL: -6, rHand: 'point' },
  present: { ...BASE, rAU: 54, rAL: 76, lAU: -26, lAL: -32, smile: 0.5 },
  shock:   { ...BASE, lean: -6, lAU: -102, lAL: -124, rAU: -26, rAL: -70, smile: 0.02, rootY: 7 },
  wry:     { ...BASE, lean: 5, headTilt: 7, rAU: 38, rAL: 96, smile: 0.45 },
  cheer:   { ...BASE, rAU: 96, rAL: 140, lAU: -40, lAL: -60, smile: 0.6 },
};
// the talk cycle: gestures swap mid-sentence so one sentence = two gestures
function poseFor(t, speaking, sentenceT) {
  if (!speaking) return POSES.rest;
  const idx = Math.floor((sentenceT ?? t) / 2600) % 3;
  return [POSES.talkA, POSES.talkB, POSES.talkC][idx];
}
const lerp = (a, b, k) => a + (b - a) * k;
const blend = (A, B, k) => { const o = {}; for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) o[key] = (typeof A[key] === 'number' && typeof B[key] === 'number') ? lerp(A[key], B[key], k) : (B[key] ?? A[key]); return o; };

// ── 2-bone IK (closed form, same math class as the repo's armIk) ───────────
function armIk(sx, sy, tx, ty, lenU, lenL, bend) {
  const dx = tx - sx, dy = ty - sy;
  const d = Math.max(12, Math.min(lenU + lenL - 2, Math.hypot(dx, dy)));
  const base = Math.atan2(dx, dy);
  const cosA = Math.max(-1, Math.min(1, (lenU * lenU + d * d - lenL * lenL) / (2 * lenU * d)));
  const A = Math.acos(cosA);
  const aU = base + bend * A;
  const ex = sx + Math.sin(aU) * lenU, ey = sy + Math.cos(aU) * lenU;
  return { aU: aU * 180 / Math.PI, aL: Math.atan2(tx - ex, ty - ey) * 180 / Math.PI };
}
const rad = (d) => d * Math.PI / 180;
function seg(ctx, x, y, angDeg, len, w) {
  const x2 = x + Math.sin(rad(angDeg)) * len, y2 = y + Math.cos(rad(angDeg)) * len;
  ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
  return [x2, y2];
}

// ── talk envelope + viseme (4 registers that survive 320px) ────────────────
function talkAt(t, wordTimes) {
  let open = 0;
  for (const wt of wordTimes ?? []) {
    const a = t - wt;
    if (a >= -20 && a <= 260) open = Math.max(open, Math.sin(Math.PI * Math.min(1, Math.max(0, a) / 260 * 1.35)));
    if (wt > t + 300) break;
  }
  return open;
}

/**
 * drawFigure — one door for every host draw (film, shorts, thumbnail).
 * pointAt/contact make the hand LAND on data; flip mirrors the staging.
 */
function drawFigure(ctx, cx, groundY, scale, t, o = {}) {
  const P = blend(POSES.rest, o.pose ?? POSES.present, 1);
  const s = scale, U = 34 * s, L = 30 * s;           // upper/lower arm lengths
  const legU = 40 * s, legL = 38 * s;
  const flip = o.flip ? -1 : 1;
  const talk = o.talk ?? talkAt(t, o.wordTimes);
  const bob = Math.sin(t / 900) * 1.2 * s;           // idle breath
  const rootY = groundY - (legU + legL) * 0.94 + bob + (P.rootY ?? 0) * s;
  // flip = a canvas transform about the figure's own axis — angles stay in
  // pose space, so no mirroring math can drift. contact/pointAt targets are
  // SCREEN-space: convert with x' = 2*cx - x when flip = -1 (see below).
  ctx.save();
  ctx.translate(cx, 0); ctx.scale(flip, 1); ctx.translate(-cx, 0);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.fillStyle = INK;
  ctx.lineWidth = 3.5 * s;
  // legs (weight leg straight, free leg easy — never a symmetric A)
  const hipX0 = cx + Math.sin(rad(P.lean)) * -6 * s;
  seg(ctx, hipX0, rootY, P.lLU, legU, 3.5 * s);
  seg(ctx, hipX0 + Math.sin(rad(P.lLU)) * legU, rootY + Math.cos(rad(P.lLU)) * legU, P.lLU + P.lLL, legL, 3.5 * s);
  seg(ctx, hipX0 + 3 * s, rootY, P.rLU, legU, 3.5 * s);
  seg(ctx, hipX0 + 3 * s + Math.sin(rad(P.rLU)) * legU, rootY + Math.cos(rad(P.rLU)) * legU, P.rLU + P.rLL, legL, 3.5 * s);
  // torso (the owned brass mass = the silhouette a viewer can name)
  const shoulderY = rootY - 58 * s;
  const shX = cx + Math.sin(rad(P.lean)) * 10 * s;
  ctx.strokeStyle = SUIT; ctx.lineWidth = 16 * s;
  ctx.beginPath(); ctx.moveTo(hipX0, rootY); ctx.lineTo(shX, shoulderY); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5 * s;
  // far arm first (depth by overlap, not by color)
  let ex = seg(ctx, shX - 5 * s, shoulderY + 4 * s, P.lAU, U, 3.5 * s);
  seg(ctx, ex[0], ex[1], P.lAU + P.lAL, L, 3.5 * s);
  // near arm — IK contact wins over the pose key
  let hand;
  if (o.contact) {
    const tx = flip < 0 ? 2 * cx - o.contact.x : o.contact.x;   // screen→pose space
    const ik = armIk(shX + 5 * s, shoulderY + 4 * s, tx, o.contact.y, U, L, 1);
    ex = seg(ctx, shX + 5 * s, shoulderY + 4 * s, ik.aU, U, 3.5 * s);
    hand = seg(ctx, ex[0], ex[1], ik.aL, L, 3.5 * s);
  } else {
    ex = seg(ctx, shX + 5 * s, shoulderY + 4 * s, P.rAU, U, 3.5 * s);
    hand = seg(ctx, ex[0], ex[1], P.rAL, L, 3.5 * s);
  }
  // hand glyph
  ctx.beginPath(); ctx.arc(hand[0], hand[1], 4.2 * s, 0, Math.PI * 2);
  ctx.fillStyle = HEAD_FILL; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * s; ctx.stroke();
  ctx.fillStyle = INK;
  // head: porcelain egg + ink contour + glasses (the 320px signature)
  const headR = 15.5 * s, headX = shX + Math.sin(rad(P.lean)) * 6 * s * flip, headY = shoulderY - headR * 1.15;
  ctx.beginPath(); ctx.ellipse(headX, headY, headR * 0.92, headR, rad(P.headTilt), 0, Math.PI * 2);
  ctx.fillStyle = HEAD_FILL; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6 * s; ctx.stroke();
  // glasses
  ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.arc(headX - 5.5 * s, headY - 2 * s, 4.2 * s, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(headX + 5.5 * s, headY - 2 * s, 4.2 * s, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(headX - 1.3 * s, headY - 2 * s); ctx.lineTo(headX + 1.3 * s, headY - 2 * s); ctx.stroke();
  // mouth: 4 registers (closed / slot / jaw / O) driven by the talk envelope
  if (talk > 0.15) {
    const w = Math.max(5.5 * s, 3 * s + talk * 2.5 * s), h = (1.6 + talk * 3.4) * s;
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.ellipse(headX, headY + 7 * s, w, h, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.lineWidth = 1.8 * s; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.arc(headX, headY + 4.5 * s, 5 * s * (0.4 + P.smile * 0.6), 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // one soft ground shadow (screen-space, one light) — outside the flip
  ctx.restore();
  ctx.save();
  ctx.fillStyle = 'rgba(1,4,12,0.5)';
  ctx.beginPath(); ctx.ellipse(cx, groundY + 2 * s, 26 * s, 5.5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
module.exports = { drawFigure, POSES, poseFor, armIk, talkAt };
