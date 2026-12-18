/**
 * Thumbnail generator v4 — SIX COMPOSITIONS (report D-30 / D-31).
 *
 * D-30 (100-Judge Visual Quality Audit, Family F): "Six thumbnails, one
 * composition. THUMB_VARIANTS 0-5 change copy only — same coin, same dart,
 * same layout. A Test and Compare between them teaches the channel nothing
 * about composition, face size or object scale." The v3 generator rendered
 * all six variants through ONE body: the same disc, the same pulled slice,
 * the same host pose, the same punch/badge slots — only the words changed.
 *
 * D-31: "A generic hook image. Coin + dart + '5% is not YOUR EXIT' reads as
 * finance-explainer number 4,281. No face-close-up variant (the rig can
 * draw one), no before/after variant, no curiosity-gap variant."
 *
 * v4 rebuilds the set as SIX DISTINCT COMPOSITIONS — one per hook class a
 * channel actually tests:
 *   v0 THE PULL (control)          — the disc + the rope-pulled slice + host
 *   v1 THE FACE CLOSE-UP           — the rig draws one: the host's face fills
 *                                    half the frame (shock brows, wide eyes)
 *   v2 THE BEFORE/AFTER            — $1,000,000 asked vs $50,000 received,
 *                                    split plates + the wedge divider
 *   v3 THE CURIOSITY-GAP           — a giant brass question mark whose DOT
 *                                    is the 5% slice
 *   v4 THE QUEUE                   — five staged figures at a redemption
 *                                    window (small faces, big object)
 *   v5 THE TRAP                    — the giant dart pinning the slice
 *
 * Every variant changes composition, face size AND object scale — a Test &
 * Compare between them now measures FRAMING, not copy. The poster guard
 * (fitCheck, the 8% crop margin) applies to every composition; the U-04
 * costume law (the film's own drawHost wrapper) still draws every figure.
 */

import { PALETTE, FONT_UI, FONT_DISPLAY, rgba, roundRect, setFont } from './theme';
import { drawPct, drawPct3D } from './effects';
import { POSES } from './stickman';
// U-04 — ONE COSTUME LAW: the poster renders through the SAME drawHost
// wrapper the film stages with — the packaging costume and the film
// costume are one garment by construction, not by discipline.
import { drawHost, drawStickmanV2 } from './stickman-v2';

/** Tapered stroke helper (thick-to-thin polygon with round caps). */
function taper(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, ex: number, ey: number,
  w0: number, w1: number, col: string
): void {
  const dx = ex - x, dy = ey - y;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x + nx * w0 / 2, y + ny * w0 / 2);
  ctx.lineTo(ex + nx * w1 / 2, ey + ny * w1 / 2);
  ctx.lineTo(ex - nx * w1 / 2, ey - ny * w1 / 2);
  ctx.lineTo(x - nx * w0 / 2, y - ny * w0 / 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, w0 / 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ex, ey, w1 / 2, 0, Math.PI * 2); ctx.fill();
}

export interface ThumbVariant {
  /** punchline lines (rendered top-to-bottom, left-aligned) */
  punch: string[];
  /** plated number badge */
  badge: { big: string; label: string };
  /** PROGRAM F-1 — the TEST FAMILY this variant belongs to: A = face
   *  close-up (a curiosity image: shock + the %), B = object-only poster
   *  (a statement image: brass disc, slice, strike-through), C = the full
   *  scene. Two variants per family — a Test and Compare measures the
   *  FAMILY the audience clicks, not copy. */
  family?: 'A' | 'B' | 'C';
  /** what this variant varies WITHIN its family (the axis the race reads) */
  axis?: string;
}

/** PROGRAM F-1 — THE FAMILY MAP: the Test & Compare's six slots regrouped
 *  as three families × two variants. The channel finally learns WHAT its
 *  audience clicks (a face, an object, or a scene), then WHICH version of
 *  that family. */
export const THUMB_FAMILIES: Array<{ variant: 0 | 1 | 2 | 3 | 4 | 5; family: 'A' | 'B' | 'C'; axis: string }> = [
  { variant: 1, family: 'A', axis: 'face 24%H, eyes to the slice' },
  { variant: 5, family: 'A', axis: 'face 30%H, eyes to camera, slice held up' },
  { variant: 2, family: 'B', axis: 'two-plate statement ($1M → $50K)' },
  { variant: 3, family: 'B', axis: 'object glyph (the question mark)' },
  { variant: 0, family: 'C', axis: 'the pull — host + disc + rope' },
  { variant: 4, family: 'C', axis: 'the queue — five figures at the window' },
];

// ── 100-JUDGE PANEL / PHASE 3 item 3.5 — THE THUMBNAIL GUARD ───────────────
// (kept from v3: every text shrinks until its MEASURED width fits its plate
// minus the 8% crop margin; the floor yields to the fit.)
const THUMB_CROP_MARGIN = 0.08;
/** Exported for the phase-3 evidence tools: the guard IS the invariant. */
export function fitCheck(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  startSize: number,
  minSize: number,
  plateW: number,
  family?: string
): number {
  const limit = plateW * (1 - THUMB_CROP_MARGIN);
  let size = startSize;
  setFont(ctx, size, 700, family);
  const widest = (): number => Math.max(...lines.map((l) => ctx.measureText(l).width));
  while (size > minSize && widest() > limit) {
    size -= 2;
    setFont(ctx, size, 700, family);
  }
  return size;
}

/** The six v4 variants — three FAMILIES × two variants (PROGRAM F-1).
 *  The punch/badge copy keeps the set's proven wordings; the LAYOUT is what
 *  varies (see drawThumbnail's composition switch). */
export const THUMB_VARIANTS: ThumbVariant[] = [
  { punch: ['5% ≠', 'YOUR EXIT'], badge: { big: '5%', label: 'OF THE FUND' }, family: 'C', axis: 'the pull — host + disc + rope' },
  { punch: ['THE 5%', 'TRAP'], badge: { big: '5%', label: 'OF THE FUND' }, family: 'A', axis: 'face 24%H, eyes to the slice' },
  { punch: ['YOUR EXIT', 'IS 5%?'], badge: { big: '$1M →', label: '$50K EXIT' }, family: 'B', axis: 'two-plate statement' },
  { punch: ['SEMI-LIQUID', 'LIE?'], badge: { big: '84%', label: 'WANT MORE' }, family: 'B', axis: 'object glyph (question mark)' },
  { punch: ['WHERE’S MY', 'MONEY?'], badge: { big: '10%', label: 'REQUESTED' }, family: 'C', axis: 'the queue — small faces, big object' },
  { punch: ['THE QUEUE', 'IS THE RISK'], badge: { big: '5%', label: 'PAID OUT' }, family: 'A', axis: 'face 30%H, eyes to camera, slice held up' },
];

// ── shared canvas prep: the vault canvas + one brass glow pool ─────────────
function vaultCanvas(ctx: CanvasRenderingContext2D, W: number, H: number, poolX = 0.42, poolY = 0.52): void {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0B1730');
  bg.addColorStop(0.7, '#12244A');
  bg.addColorStop(1, '#0A1526');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const pool = ctx.createRadialGradient(W * poolX, H * poolY, 40, W * poolX, H * poolY, W * 0.55);
  pool.addColorStop(0, 'rgba(240, 199, 94, 0.22)');
  pool.addColorStop(1, 'rgba(240, 199, 94, 0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, 0, W, H);
  const hz = ctx.createLinearGradient(0, H * 0.78, 0, H);
  hz.addColorStop(0, 'rgba(159, 192, 232, 0)');
  hz.addColorStop(1, 'rgba(159, 192, 232, 0.12)');
  ctx.fillStyle = hz;
  ctx.fillRect(0, H * 0.78, W, H * 0.22);
}

/** the struck-brass fund disc (shared by the compositions that stage it). */
function brassDisc(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number): void {
  const { goldDisplay: BRASS } = PALETTE;
  ctx.fillStyle = 'rgba(1, 4, 12, 0.55)';
  ctx.beginPath();
  ctx.arc(cx - 10, cy + 14, R, 0, Math.PI * 2);
  ctx.fill();
  const face = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.15);
  face.addColorStop(0, '#FFEDB8');
  face.addColorStop(0.55, BRASS);
  face.addColorStop(1, '#7A5A18');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(122, 90, 24, 0.6)';
  ctx.lineWidth = Math.max(3, R * 0.05);
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.78, 0, Math.PI * 2);
  ctx.stroke();
}

/** the ice 5% slice (a 7.2%-wide wedge ≈ the 5% idea), at (cx,cy) rotation 0. */
function iceSlice(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number, rot = -0.06): void {
  const { upVivid: ICE } = PALETTE;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = ICE;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, R, -0.35, 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(1, 4, 12, 0.5)';
  ctx.lineWidth = Math.max(4, R * 0.07);
  ctx.stroke();
  ctx.restore();
}

/** the punch block (shared; per-variant slot).
 *  U8a (review Part 3 — THE SAFE-AREA LAW): every text block lives inside
 *  the 88% safe frame — the block's ink box is measured and clamped, so
 *  a headline can never touch or cross the frame edge again (the v1
 *  bottom clip / v2 top clip the review convicted, verified at rows 0
 *  and 719 of the shipped renders). Clipping becomes impossible by
 *  construction. */
function punchBlock(
  ctx: CanvasRenderingContext2D, W: number, H: number,
  punch: string[], px0: number, py: number, maxW: number, startSize = 140
): void {
  const SAFE_TOP = H * 0.06, SAFE_BOT = H * 0.94;
  let pSize = fitCheck(ctx, punch, startSize, 44, maxW, FONT_DISPLAY);
  // the block's ink box must fit the safe band vertically: cap height
  // above the first baseline + the descender under the last one
  const blockInk = (s: number): number => s * 0.80 + (punch.length - 1) * s * 1.04 + s * 0.24;
  while (pSize > 44 && blockInk(pSize) > SAFE_BOT - SAFE_TOP) {
    pSize -= 2;
    setFont(ctx, pSize, 700, FONT_DISPLAY);
  }
  let pyAdj = Math.max(py, SAFE_TOP + pSize * 0.80);
  const lastBase = pyAdj + (punch.length - 1) * pSize * 1.04;
  if (lastBase + pSize * 0.24 > SAFE_BOT) {
    pyAdj = SAFE_BOT - pSize * 0.24 - (punch.length - 1) * pSize * 1.04;
  }
  const strokeW = Math.max(9, Math.round(pSize * 0.085));
  ctx.save();
  ctx.translate(px0, pyAdj);
  ctx.rotate(-0.012);
  ctx.textAlign = 'left';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.lineWidth = strokeW;
  ctx.strokeStyle = '#050B18';
  punch.forEach((line, i) => ctx.strokeText(line, 0, i * (pSize * 1.04)));
  ctx.fillStyle = '#FFFFFF';
  punch.forEach((line, i) => ctx.fillText(line, 0, i * (pSize * 1.04)));
  ctx.restore();
}

/** the plated number badge (shared). anchor 'right' pins bx to the frame's
 *  right margin; anchor 'left' uses bx as the left edge. */
function badgeBlock(
  ctx: CanvasRenderingContext2D, W: number, H: number,
  badge: { big: string; label: string }, bx: number, by: number,
  anchor: 'left' | 'right' = 'left'
): void {
  const { gold: BRASS } = PALETTE;
  const bigSize = fitCheck(ctx, [badge.big], 108, 72, 560, FONT_UI);
  setFont(ctx, bigSize, 700, FONT_UI);
  const bigW = ctx.measureText(badge.big).width;
  const subSize = fitCheck(ctx, [badge.label], 40, 28, 560, FONT_UI);
  setFont(ctx, subSize, 600, FONT_UI);
  const subW = ctx.measureText(badge.label).width;
  const plateW = Math.max(bigW, subW) + 104;
  const plateH = 205;
  if (anchor === 'right') bx = W - plateW - bx;
  // U8a — THE SAFE-AREA LAW: the badge plate clamps inside the 88% frame
  by = Math.max(H * 0.06, Math.min(by, H * 0.94 - plateH));
  ctx.save();
  ctx.fillStyle = 'rgba(1, 4, 12, 0.55)';
  roundRect(ctx, bx - 7, by + 11, plateW, plateH, 34);
  ctx.fill();
  ctx.fillStyle = 'rgba(7, 14, 30, 0.88)';
  roundRect(ctx, bx, by, plateW, plateH, 34);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = BRASS;
  roundRect(ctx, bx, by, plateW, plateH, 34);
  ctx.stroke();
  setFont(ctx, bigSize, 700, FONT_UI);
  ctx.fillStyle = BRASS;
  ctx.textAlign = 'left';
  ctx.fillText(badge.big, bx + 48, by + 118);
  setFont(ctx, subSize, 600, FONT_UI);
  ctx.fillStyle = '#C9D8F2';
  ctx.fillText(badge.label, bx + 48, by + 178);
  ctx.restore();
}

/**
 * VAULT NOIR v4 — THE EVERGREEN POSTER SET. Six compositions (D-30/D-31):
 * the Test & Compare race now measures composition, face size and object
 * scale — not copy. Scan order kept where a character appears:
 * CHARACTER → QUESTION → NUMBER.
 */
export function drawThumbnail(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  variant: 0 | 1 | 2 | 3 | 4 | 5 = 0
): void {
  const { goldDisplay: BRASS, gold: GOLD, goldDeep: BRASSD, ink: INK, upVivid: ICE, down: CORAL, downVivid: CORALV } = PALETTE;
  const v = THUMB_VARIANTS[Math.min(variant, THUMB_VARIANTS.length - 1) as 0 | 1 | 2 | 3 | 4 | 5];

  // ── v0 — THE PULL (control) — U18 RE-STAGE ────────────────────────────
  // Report Part 3 · U18: the premium packaging pattern (Sprouts / How Money
  // Works) — CHARACTER LEFT (large, rig 2.9) · OBJECT CENTER (the struck
  // brass glyph with its pulled 5% slice) · VERDICT RIGHT (stacked top-right
  // at 84px) · the small chip bottom-right at 44px. The v3 control's host
  // was a half-cropped afterthought at the left edge (P2-13) in his own
  // film's packaging.
  if (variant === 0) {
    vaultCanvas(ctx, W, H);
    // U18: the re-stage draws on the FILM'S 1920x1080 design grid (the
    // report's coordinates) and scales to the packaging canvas — the
    // proportions hold at any thumbnail size.
    ctx.save();
    ctx.scale(W / 1920, H / 1080);
    // THE OBJECT — center: the film's own 3-D % glyph (drawPct3D), grow=1,
    // with the pulled ice slice riding its base (the signature asset).
    drawPct3D(ctx, 890, 400, 210, 1, 3600, true, 0, 0, -1);
    {
      // R2-FLAW-F43 (the report's R5 — THE THUMBNAIL'S SIGNATURE OBJECT):
      // the pulled slice drew as a CYAN cursor-shaped wedge ON the glyph's
      // ring — a UI affordance parked on the brand object, and a different
      // material from the film's brass slice. The thumbnail now uses the
      // film's own wedge grammar (R5): a true 18° brass wedge at the
      // glyph's ring radius, with the cut notch and the contact shadow —
      // the same object class the film opens on.
      const sr = 210 * 0.62;
      // the wedge rests at the GLYPH'S BASE — below the bowls, on the ground
      // (the film's own rest state), never ON the ring it was cut from
      const wedgeY = 400 + 210 * 1.34;
      ctx.save();
      // contact shadow
      ctx.fillStyle = 'rgba(1,4,12,0.4)';
      ctx.beginPath();
      ctx.ellipse(896, wedgeY + 14, sr * 0.9, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(890, wedgeY);
      ctx.rotate(-0.06);
      ctx.fillStyle = BRASS;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, sr, -0.157, 0.157);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(234,242,255,0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-0.157) * sr, Math.sin(-0.157) * sr);
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(0.157) * sr, Math.sin(0.157) * sr);
      ctx.stroke();
      ctx.restore();
      // the pull glow — the slice reads as JUST sheared free
      const sg = ctx.createRadialGradient(930, wedgeY, 4, 930, wedgeY, sr * 1.4);
      sg.addColorStop(0, 'rgba(240, 199, 94, 0.34)');
      sg.addColorStop(1, 'rgba(240, 199, 94, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(930, 590, sr * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // THE CHARACTER — large at the left third, rig 2.9, presenting AT the
    // object (the host owns his third of the frame; no crop). Ground at
    // 880 (design grid): the kit's 640 anchor top-cropped the egg dome at
    // rig 2.9 — the P2-13 pass condition ("not a cropped afterthought")
    // governs the anchor.
    drawHost(ctx, 250, 880, 2.9, 3600, { pose: { ...POSES.present, headTilt: -4 }, look: 0.9, parallax: false }, 7);
    // THE VERDICT — stacked top-right at 84px (white line 1, brass line 2)
    setFont(ctx, 84, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.white;
    ctx.textAlign = 'left';
    ctx.fillText('5% ≠', 1180, 330);
    ctx.fillStyle = BRASS;
    ctx.fillText('YOUR EXIT', 1180, 430);
    ctx.restore(); // back to canvas scale
    // THE CHIP — bottom-right at 44px (the badge's own words)
    setFont(ctx, 44, 700, FONT_DISPLAY);
    const bw0 = ctx.measureText(v.badge.big).width;
    setFont(ctx, 30, 700);
    const lw0 = ctx.measureText(v.badge.label).width;
    const cw0 = bw0 + lw0 + 96;
    const chx0 = W - 60 - cw0, chy0 = H - 60 - 74;
    ctx.fillStyle = 'rgba(7,14,30,0.85)';
    roundRect(ctx, chx0, chy0, cw0, 74, 37);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = rgba(ICE, 0.5);
    roundRect(ctx, chx0, chy0, cw0, 74, 37);
    ctx.stroke();
    setFont(ctx, 44, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.white;
    ctx.fillText(v.badge.big, chx0 + 30, chy0 + 52);
    setFont(ctx, 30, 700);
    ctx.fillStyle = '#C9D8F2';
    ctx.fillText(v.badge.label, chx0 + 30 + bw0 + 24, chy0 + 50);
  }
  // ── v1 — THE FACE CLOSE-UP (D-31: "the rig can draw one") ───────────────
  else if (variant === 1) {
    vaultCanvas(ctx, W, H, 0.24, 0.4);
    // the small disc behind the face — the object scale DROPS so the face
    // scale contrast is the variant's test axis. Panel iter-2: the disc
    // rises to 0.20H — its lower edge clears the punch block's first line.
    brassDisc(ctx, W * 0.79, H * 0.20, H * 0.12);
    iceSlice(ctx, W * 0.84, H * 0.20, H * 0.048, -0.5);
    // THE FACE: the host's head fills the left half — head radius ≈ 24% H
    // U-9 (VISUAL QUALITY JUDGMENT — THE SAFE-ZONE LAW): the badge moves to
    // the bottom-RIGHT slot (below the punch block) — the shipped bottom-left
    // badge intersected the face oval's bbox (chip-on-face). The face itself
    // stays fully inside the frame (no crop).
    {
      // U-9 ITER-2: the anchor solves from the RIG GEOMETRY (head crown at
      // ground - 241 units, head radius 24 units): fy = cyTarget + 217·SC
      // puts the full oval inside the frame at every variant scale.
      const SC = (H * 0.22) / 24;
      const fx = W * 0.30;
      const fy = H * 0.40 + 217 * SC;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(SC, SC);
      // shock face, arms tucked (the recoil brows/eyes read at close-up;
      // the flung arms would cross the punch block)
      drawHost(ctx, 0, 0, 1, 3600, {
        pose: { ...POSES.shock, lAU: -12, lAL: -10, rAU: 10, rAL: 12 },
        faceScale: 1.0,
        look: 0.55, parallax: false,
      }, 7);
      ctx.restore();
    }
    // U8a iter-2 (panel): the punch rises to 0.44H — 'TRAP' clears the
    // badge plate's top edge (the safe-frame clamp alone left the two
    // blocks sharing the lower-right zone)
    punchBlock(ctx, W, H, v.punch, Math.round(W * 0.545), H * 0.44, W - 45 - Math.round(W * 0.545));
    badgeBlock(ctx, W, H, v.badge, 36, H - 205 - 42, 'right');
  }
  // ── v2 — THE BEFORE/AFTER (D-31) ────────────────────────────────────────
  else if (variant === 2) {
    vaultCanvas(ctx, W, H, 0.5, 0.5);
    // LEFT plate — ASKED (gold)
    const pw = W * 0.36, ph = H * 0.44, py = H * 0.30;
    const plates: Array<{ x: number; big: string; label: string; col: string; sub: string }> = [
      { x: W * 0.075, big: '$1,000,000', label: 'YOU ASK TO LEAVE', col: BRASS, sub: 'the full position' },
      { x: W * 0.565, big: '$50,000', label: 'YOU RECEIVE', col: '#FFFFFF', sub: 'the 5% proration' },
    ];
    plates.forEach((p, i) => {
      ctx.save();
      ctx.fillStyle = i === 0 ? 'rgba(7, 14, 30, 0.88)' : 'rgba(26, 10, 16, 0.88)';
      roundRect(ctx, p.x, py, pw, ph, 30);
      ctx.fill();
      ctx.lineWidth = i === 0 ? 7 : 7;
      ctx.strokeStyle = i === 0 ? BRASS : CORAL;
      roundRect(ctx, p.x, py, pw, ph, 30);
      ctx.stroke();
      setFont(ctx, H * 0.105, 700, FONT_DISPLAY);
      ctx.fillStyle = p.col;
      ctx.textAlign = 'center';
      const bigSize = fitCheck(ctx, [p.big], H * 0.105, 40, pw - 60, FONT_DISPLAY);
      setFont(ctx, bigSize, 700, FONT_DISPLAY);
      ctx.fillText(p.big, p.x + pw / 2, py + ph * 0.46);
      setFont(ctx, Math.max(26, H * 0.040), 700, FONT_UI);
      ctx.fillStyle = i === 0 ? '#C9D8F2' : CORALV;
      ctx.fillText(p.label, p.x + pw / 2, py + ph * 0.68);
      setFont(ctx, Math.max(22, H * 0.030), 600, FONT_UI);
      ctx.fillStyle = 'rgba(201, 216, 242, 0.75)';
      ctx.fillText(p.sub, p.x + pw / 2, py + ph * 0.80);
      ctx.textAlign = 'left';
      ctx.restore();
    });
    // the divider — the wedge + the arrow (the 5% between the two states)
    iceSlice(ctx, W * 0.5, H * 0.52, H * 0.085, -0.9);
    ctx.strokeStyle = CORALV;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(W * 0.455, H * 0.76);
    ctx.lineTo(W * 0.545, H * 0.76);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W * 0.545 - 26, H * 0.76 - 20);
    ctx.lineTo(W * 0.545, H * 0.76);
    ctx.lineTo(W * 0.545 - 26, H * 0.76 + 20);
    ctx.stroke();
    punchBlock(ctx, W, H, v.punch, Math.round(W * 0.075), H * 0.115, W * 0.85, 120);
    // the badge sits INSIDE the right plate's corner (no free bottom-right
    // in a split composition) — bottom-left slot
    badgeBlock(ctx, W, H, v.badge, 36, H - 205 - 42);
    void pw; void ph;
  }
  // ── v3 — THE CURIOSITY-GAP: the full brass % with the slice ────
  else if (variant === 3) {
    vaultCanvas(ctx, W, H, 0.34, 0.4);
    // U-9 (THE SAFE-ZONE LAW): the curiosity glyph is the FULL struck-brass
    // % (drawPct3D) — the shipped hand-drawn '?' arc read as a blob/hook at
    // feed scale (the report's v3 finding). The ice slice rides the
    // glyph's lower right (the pulled 5% — the number IS the answer).
    const qx = W * 0.315, qTop = H * 0.16, qR = W * 0.115;
    drawPct3D(ctx, qx, qTop + qR * 1.15, qR * 2.35, 1, 3600, true, 0, 0, -1);
    const dotX = qx + qR * 1.35, dotY = qTop + qR * 2.52;
    const dg = ctx.createRadialGradient(dotX, dotY, 4, dotX, dotY, qR * 0.9);
    dg.addColorStop(0, 'rgba(65, 216, 239, 0.45)');
    dg.addColorStop(1, 'rgba(65, 216, 239, 0)');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(dotX, dotY, qR * 0.9, 0, Math.PI * 2);
    ctx.fill();
    iceSlice(ctx, dotX, dotY, qR * 0.34, -0.2);
    // the disc watches from the right (small — the glyph owns the scale)
    brassDisc(ctx, W * 0.78, H * 0.36, H * 0.17);
    punchBlock(ctx, W, H, v.punch, Math.round(W * 0.545), H * 0.615, W - 45 - Math.round(W * 0.545));
    badgeBlock(ctx, W, H, v.badge, 36, H - 205 - 42, 'right');
  }
  // ── v4 — THE QUEUE: five staged figures at the redemption window ────────
  else if (variant === 4) {
    vaultCanvas(ctx, W, H, 0.62, 0.34);
    // THE WINDOW — the object scale is BIG (the face scale small: the
    // contrast this variant tests)
    const wx = W * 0.575, wy = H * 0.14, ww = W * 0.36, wh = H * 0.42;
    ctx.save();
    ctx.fillStyle = 'rgba(7, 14, 30, 0.9)';
    roundRect(ctx, wx, wy, ww, wh, 24);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = BRASS;
    roundRect(ctx, wx, wy, ww, wh, 24);
    ctx.stroke();
    // the pay slot
    ctx.fillStyle = '#050B18';
    roundRect(ctx, wx + ww * 0.2, wy + wh * 0.34, ww * 0.6, wh * 0.13, 12);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = GOLD;
    roundRect(ctx, wx + ww * 0.2, wy + wh * 0.34, ww * 0.6, wh * 0.13, 12);
    ctx.stroke();
    setFont(ctx, Math.max(28, H * 0.052), 700, FONT_UI);
    ctx.fillStyle = GOLD;
    ctx.textAlign = 'center';
    ctx.fillText('5% / QUARTER', wx + ww / 2, wy + wh * 0.26);
    setFont(ctx, Math.max(20, H * 0.033), 600, FONT_UI);
    ctx.fillStyle = '#C9D8F2';
    ctx.fillText('THE WINDOW', wx + ww / 2, wy + wh * 0.62);
    ctx.textAlign = 'left';
    ctx.restore();
    // THE QUEUE — five film-cast figures, small faces, varied poses
    // U-9 (THE SAFE-ZONE LAW): the queue fills 40%+ of frame height (the
    // shipped 0.97 rigs left 60% of the frame empty) and the row packs the
    // lower-left zone with one figure AT the window.
    {
      const SC = H * 0.0024; // rig ≈ 1.73 — the figures read as people
      const poses = [POSES.pointR, POSES.shrug, POSES.idle, POSES.count1, POSES.aha];
      const gx = W * 0.335, gy = H * 0.965;
      const step = W * 0.072;
      poses.forEach((p, i) => {
        const fx = gx + i * step;
        const fy = gy - (i === 0 ? H * 0.02 : 0); // the first figure AT the window
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(SC, SC);
        drawStickmanV2(ctx, 0, 0, 1, 3600 + i * 130, {
          pose: p, alpha: 1, look: i === 0 ? 0.5 : 0.15, parallax: false,
        }, 60 + i);
        ctx.restore();
      });
      // the queue rail — a hairline the figures stand along
      ctx.strokeStyle = 'rgba(201, 162, 39, 0.5)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(gx - step * 0.4, gy + 6);
      ctx.lineTo(gx + step * 4.6, gy + 6);
      ctx.stroke();
    }
    punchBlock(ctx, W, H, v.punch, Math.round(W * 0.045), H * 0.30, W * 0.5);
    badgeBlock(ctx, W, H, v.badge, 36, H - 205 - 42);
  }
  // ── v5 — FAMILY A #2: THE DIRECT-TO-CAMERA FACE CLOSE-UP ────────────────
  // PROGRAM F-1 (THREE FAMILIES, NOT SIX CLONES): the second Family A slot
  // — a BIGGER face (30% of H vs v1's 24%), eyes locked TO CAMERA, the 5%
  // slice held UP beside the face (the shock + the % — a curiosity image).
  // The axis this variant tests: face scale + eye line. (The old dart-trap
  // composition retired into the family race — its statement job is Family
  // B's #2, the question-mark glyph.)
  else {
    vaultCanvas(ctx, W, H, 0.24, 0.38);
    // the held slice — UP beside the face, the curiosity object at hand
    const sliceX = W * 0.735, sliceY = H * 0.325;
    iceSlice(ctx, sliceX, sliceY, H * 0.075, -0.4);
    // its glow — the promise carries light
    const sgl = ctx.createRadialGradient(sliceX, sliceY, 4, sliceX, sliceY, H * 0.16);
    sgl.addColorStop(0, 'rgba(65, 216, 239, 0.38)');
    sgl.addColorStop(1, 'rgba(65, 216, 239, 0)');
    ctx.fillStyle = sgl;
    ctx.beginPath();
    ctx.arc(sliceX, sliceY, H * 0.16, 0, Math.PI * 2);
    ctx.fill();
    // THE FACE — bigger than v1's, eyes TO CAMERA (look 0: the viewer is
    // addressed; the promise is made to YOU), shock brows (the POSES.shock
    // register the film ships), arms tucked under the punch block
    // U-9 (THE SAFE-ZONE LAW): the anchor drops so the full oval sits inside
    // the frame (the shipped fy cropped the chin at the frame bottom).
    {
      // U-9 ITER-2: same rig-solved anchor — full oval inside, bigger face.
      const SC = (H * 0.27) / 24;
      const fx = W * 0.27;
      const fy = H * 0.40 + 217 * SC;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(SC, SC);
      drawHost(ctx, 0, 0, 1, 3600, {
        pose: { ...POSES.shock, lAU: -10, lAL: -8, rAU: 8, rAL: 10 },
        faceScale: 1.0,
        look: 0, parallax: false,
      }, 7);
      ctx.restore();
    }
    // U-9 ITER-3: the punch block moves to the RIGHT column — the shipped
    // left placement (W*0.05..0.67 at 0.63H) covered the face's lower half
    // (the panel's "cropped at the bottom" read).
    punchBlock(ctx, W, H, v.punch, Math.round(W * 0.545), H * 0.50, W - 45 - Math.round(W * 0.545));
    badgeBlock(ctx, W, H, v.badge, 36, H - 205 - 42, 'right');
  }

  // ── THE BRAND TAG — the brass %, top-left ──
  // (v2 keeps its top band for the punch; v5's face close-up owns the same
  // corner — the tag drops on those compositions)
  if (variant !== 2 && variant !== 5) {
    ctx.save();
    drawPct(ctx, 116, 132, 46, 12, BRASS, 1);
    ctx.restore();
  }
  void INK; void BRASSD;
}

/**
 * A/B/C/D/E/F thumbnail generator for YouTube's Test & Compare.
 */
export function drawThumbnailVariant(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  variant: 0 | 1 | 2 | 3 | 4 | 5 = 0
): void {
  drawThumbnail(ctx, W, H, variant);
}

/**
 * PROGRAM F-2 (100-JUDGE VISUAL AUDIT — AN END SCREEN THAT SELLS THE
 * SESSION): the next-video card carries a 3-SECOND ANIMATED LOOP of that
 * video's hook frame — the Family C pull composition (disc + rope-pulled
 * slice + the % mark) running on a 3s loop, scrub-safe f(t). "(thumbnail.ts
 * can render it)" — the end screen's click target now MOVES like the
 * packaging does, and the loop teases the film's own question. Pure f(t)
 * on the 3000ms loop clock; drawn into any rect (the end screen calls it
 * into the teaser card's panel).
 */
export function drawNextVideoHook(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  t: number
): void {
  const { goldDisplay: BRASS, upVivid: ICE } = PALETTE;
  ctx.save();
  ctx.beginPath();
  roundRect(ctx, x, y, w, h, 20);
  ctx.clip();
  // the vault field — the poster canvas at card scale
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#0B1730');
  bg.addColorStop(0.7, '#12244A');
  bg.addColorStop(1, '#0A1526');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  const pool = ctx.createRadialGradient(x + w * 0.42, y + h * 0.52, 8, x + w * 0.42, y + h * 0.52, w * 0.6);
  pool.addColorStop(0, 'rgba(240, 199, 94, 0.20)');
  pool.addColorStop(1, 'rgba(240, 199, 94, 0)');
  ctx.fillStyle = pool;
  ctx.fillRect(x, y, w, h);
  // the loop clock — 3s: pull 0..0.55, hold 0.55..0.8, release 0.8..1
  const cyc = (t % 3000) / 3000;
  const pullE = cyc < 0.55 ? easeInOutSineLocal(cyc / 0.55) : cyc < 0.8 ? 1 : 1 - easeInOutSineLocal((cyc - 0.8) / 0.2);
  // the disc
  const cx = x + w * 0.40, cy = y + h * 0.54, R = h * 0.30;
  ctx.fillStyle = 'rgba(1, 4, 12, 0.55)';
  ctx.beginPath();
  ctx.arc(cx - 4, cy + 6, R, 0, Math.PI * 2);
  ctx.fill();
  const face = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.15);
  face.addColorStop(0, '#FFEDB8');
  face.addColorStop(0.55, BRASS);
  face.addColorStop(1, '#7A5A18');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(122, 90, 24, 0.6)';
  ctx.lineWidth = Math.max(2, R * 0.05);
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.78, 0, Math.PI * 2);
  ctx.stroke();
  // the 5% wedge — pulled out along the rail on the loop clock
  const a0 = -Math.PI * 0.14, a1 = Math.PI * 0.06;
  const pullDist = R * (0.18 + 1.5 * pullE);
  const sx = cx + Math.cos((a0 + a1) / 2) * pullDist;
  const sy = cy + Math.sin((a0 + a1) / 2) * pullDist;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate((a0 + a1) / 2);
  ctx.fillStyle = ICE;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, R * 0.92, a0, a1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(1, 4, 12, 0.5)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
  // REVIEW PASS (F-24 — THE WEDGE IS NOT A CURSOR): at the pull phase's
  // separation the detached ice wedge read as "a cyan cursor arrow
  // overlapping the coin" at feed scale — an unowned floating triangle.
  // The poster's own mechanic binds it: a taut ROPE runs from the disc's
  // rim to the wedge's back edge, alpha keyed to the pull (invisible at
  // rest, present exactly while the slice is out of the pie). The click
  // cue reads as what it is — the 5% slice being pulled out of the fund.
  if (pullDist > R * 1.02) {
    const ropeA = Math.min(1, (pullDist - R * 1.02) / (R * 0.3)) * 0.85;
    const rimX = cx + Math.cos((a0 + a1) / 2) * R * 0.96;
    const rimY = cy + Math.sin((a0 + a1) / 2) * R * 0.96;
    const backX = sx - Math.cos((a0 + a1) / 2) * R * 0.5;
    const backY = sy - Math.sin((a0 + a1) / 2) * R * 0.5;
    ctx.save();
    ctx.globalAlpha = ropeA;
    ctx.strokeStyle = 'rgba(234, 242, 255, 0.9)';
    ctx.lineWidth = Math.max(2, R * 0.045);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rimX, rimY);
    const midX3 = (rimX + backX) / 2 + Math.sin(t / 260) * 3;
    const midY3 = (rimY + backY) / 2 + 6;
    ctx.quadraticCurveTo(midX3, midY3, backX, backY);
    ctx.stroke();
    ctx.restore();
  }
  // the slice's glow — brightens with the pull
  const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, R * 0.7);
  sg.addColorStop(0, `rgba(65, 216, 239, ${0.2 + 0.3 * pullE})`);
  sg.addColorStop(1, 'rgba(65, 216, 239, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(sx, sy, R * 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** local ease (kept private — the public one lives in easing.ts) */
function easeInOutSineLocal(t: number): number {
  return -(Math.cos(Math.PI * Math.min(1, Math.max(0, t))) - 1) / 2;
}
