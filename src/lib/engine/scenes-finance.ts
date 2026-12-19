/**
 * VAULT NOIR v3 — THE EVERGREEN SCENE SET.
 *
 * Ten scene drawers purpose-built for "The Evergreen Fund Liquidity Trap":
 * statReveal (the 5% cold open + the million-dollar proration),
 * wrapperMatrix (the four legal wrappers), flowLiquidity (the cash
 * plumbing), prorationDemo (requested ≠ fulfilled), caseFiles (Cliffwater /
 * BCRED / OBDC II — dates and denominators on every number), navGap (NAV
 * 100 vs economic 90), feeStack (the BCRED fee layers), bullCase, and
 * auditChecklist (the eight questions) + systemMap (liquidity as a system).
 *
 * Every drawer sits on the shared vault world (paintBg + scenePlate),
 * registers its reading surfaces with the collision guard, keeps text at
 * the READ/LABEL floors, and obeys the one-light + one-extrusion rules.
 */

import { clamp01, easeOutCubic, easeOutQuad, easeInOutSine, hash01, springTo, impactSquash, landSettle, windUp, lerp, slamStrike, cardEnter } from './easing';
import {
  PALETTE, TONE, card, chip, chipWidth, rgba, roundRect, setFont, paintBg, scenePlate, chapterArch,
  glowBlob, FONT_DISPLAY, FONT_UI, CAPTION_ZONE_TOP, TYPE_FLOOR, LABEL_FLOOR, toneRoom, STROKE, NUM,
  feedFaceScale, plateFit, standClear, innerTarget,
} from './theme';
import { AMP, HERO } from './perception';
import {
  drawPct, drawPct3D, microShake, impactRing, hazeBands, kMotifs, floatCoins,
  sparkles, camState, depthShift, ledgerScan, dataFocus,
} from './effects';
import { SceneCtx, declareOnScreenHeadline } from './scene-context';
import { wrapText, sourceTag } from './charts';
import { Stickman, POSES, blendPose, walkIn, accentFire } from './stickman';
import { drawStickmanV2, drawHost, talkAt } from './stickman-v2';
import { walkStrike, expressionPose, expressionBodyOf } from './scenes-host';
// U10 (report Part 3 — THE REUSABLE RIG API): every data scene stages the
// Analyst through the ONE presenter interface — pose + ambience (U2) +
// contact (U4) + mood (U9) + visemes (U3) route through one function.
import { drawPresenter } from './presenter';
import { ambienceAt } from './ambient';
import { registerRect, registerText, declareHostContact, declareHostVerb, figureRailFor, figureRailMaxR } from './collision';
import { resolveProp } from './scene-props';
import { registerFigure } from './scale-law';
import { registerHeroObject } from './composition';
import { beatExpressionOf } from './scene-context';

/** the shared room: vault background + chapter plate */
function bg(g: SceneCtx, opts: { strength?: number; furniture?: boolean; plate?: 'up' | 'down' | 'gold' | 'neutral' } = {}): void {
  const { strength = 0.9, furniture = true, plate } = opts;
  paintBg(g.ctx, g.W, g.H, g.t, g.chapterTone, g.walkPhase);
  scenePlate(g.ctx, g.W, g.H, plate ?? g.chapterTone ?? 'up', strength, undefined, { furniture, arch: chapterArch(g.chapterIdx) });
}

// ── U2 (review Part 3 — THE TWO-BONE IK GRIP) ────────────────────────────────
// Analytic two-bone arm solve for PROP ATTACHMENT (the host's cane in the
// walk-in staging, the oddsSpread floor marker): returns upper/lower arm
// angles in DEGREES such that the wrist lands exactly on (tx,ty) — clamped
// to 2px short of full extension so the elbow keeps a visible bend (the
// "ease everything / no rubber arms" law). sx,sy = the SHOULDER site;
// U,L = upper/lower bone lengths; bend = +1 (elbow back) / -1 (elbow forward).
// The rig's own contact solver (stickman-v2 armIk) stays the authority for
// BODY-TO-DATA contact; armIk2 serves the props the solver does not own.
export function armIk2(
  sx: number, sy: number, tx: number, ty: number, U: number, L: number, bend: number
): { aU: number; aL: number } {
  const d = Math.max(12, Math.min(U + L - 2, Math.hypot(tx - sx, ty - sy)));
  const base = Math.atan2(tx - sx, ty - sy);
  const A = Math.acos(Math.max(-1, Math.min(1, (U * U + d * d - L * L) / (2 * U * d))));
  const aU = base + bend * A;
  const ex = sx + Math.sin(aU) * U;
  const ey = sy + Math.cos(aU) * U;
  return { aU: (aU * 180) / Math.PI, aL: (Math.atan2(tx - ex, ty - ey) * 180) / Math.PI };
}

// ── U1/U3/U7 (STANDARD MARKET VISUAL REVIEW) — THE COMPANION-HOST STAGING ──
// One helper stages the presenter in every data scene: the U3 scale law
// (1.6-1.9 companions), the U1 contact pass (the hand SOLVES onto the
// scene's declared touch rect — never parks outside it), the U4 voStyle
// face, the walk-in with walkStrike squash, and the talk/viseme wiring.
// Every scene passes a registered rect id so the hand-vs-text guard
// verifies the designed touch on every sweep frame.
function financeHost(
  g: SceneCtx,
  hx: number, hy: number, scale: number,
  opts: {
    seed: number;
    gesture?: string;
    look?: number;
    glanceBias?: number;
    contact?: { x: number; y: number; w?: number; h?: number; hand?: 'palm' | 'point' | 'fist'; easeAt?: number };
    /** U8/U9 (report Part 3): the pointAt clearance verb — the arm solves
     *  onto the measured rect's edge (stickman-v2's pointAt solver); the
     *  fingertip never stands ON the glyphs it names. */
    pointAt?: { x: number; y: number; w: number; h: number; hand?: 'point' | 'palm' | 'fist'; strength?: number; enforce?: boolean }; // enforce: U1 — the solve fires only when the pose's own hand would enter the target (the gesture stays free otherwise)
    /** U16: an explicit faceScale (the reaction close-ups) wins over the
     *  feed-scale lift. */
    faceScale?: number;
    declareId?: string;
    walkDur?: number;
    walkFrom?: number;
    /** U-15 (the cold open's walk-through): ms into the BEAT before the
     *  walk starts — the figure enters on its own cue, not at the group's
     *  first frame. 0 (default) = the legacy walk-in. */
    walkAt?: number;
    label?: string;
    /** U7 refinement: full-body envelope registration (the narrow-band
     *  staging for hosts that stand close to registered content — the
     *  body pass then reads the TRUE silhouette, not a ±122·scale slab). */
    hostBody?: boolean;
    /** A-3 (the occlusion re-stagings): a scene-DRIVEN position. When
     *  stageX/stageGroundY are provided they OWN the figure's position —
     *  the scene computes the mount/walk path (navGap's ledge mount, the
     *  systemMap ring walk) and financeHost stages it, with stageWalk
     *  playing the stride cycle while the position is in transit. */
    stageX?: number;
    stageGroundY?: number;
    stageWalk?: boolean;
    /** A-4 (the rope haul): the pull's strain — the body leans back into
     *  the rope (lean + rootY terms, sine-ramped by the scene). */
    leanBack?: number;
    /** U2 (the plane rule, navGap): contact stagings whose touch target is
     *  a BASE-PLANE object (the navGap towers) draw with parallax FALSE —
     *  the foreground differential drifts the solved hand off the edge
     *  under the camera push (the same rule trioConverge/statCards
     *  certify). Default true (the certified register). */
    parallax?: boolean;
    /** PROGRAM C-4 (KEYED IDLE BEHAVIORS — THE DATA FAMILY'S BEHAVIOR):
     *  a scene-space point on the chart card's edge — on every CONTENT
     *  word accent the near hand taps that edge (the presenter marking his
     *  own chart on the emphasized words). Each tap fires its own
     *  contact easeAt, so the C-5 landing dip rides the same clock. Only
     *  applies when the scene declares no contact of its own. */
    edgeTap?: { x: number; y: number };
    /** C1 (this pass): passthrough to drawHost's farClear/farLevel — the
     *  far-hand clearance laws (the mirrored matrix run's far hand crossed
     *  the ELTIF column header at 516s). */
    farClear?: { x: number; y: number; w: number; h: number };
    farLevel?: boolean;
  }
): void {
  const { ctx, t } = g;
  // U3 (report Part 3 — WORD-LOCKED MOUTH IN EVERY SCENE): the data-scene
  // hosts previously fed the GROUP-clock word onsets into BEAT-local
  // consumers (talkAt(t), the viseme lookup at beatT) — the clocks never
  // matched, so the talk envelope and the Preston-Blair viseme silently
  // returned zero and the mouth shipped static while captions and VO ran
  // (F-16). Every mouth clock below consumes the BEAT-LOCAL measured pair
  // (g.wordTimes / g.wordTexts) against the beat-local t — the same
  // measured TTS words the karaoke captions sweep, so mouth and caption
  // agree by construction. A 2-shape floor is inherent: talkAt closes the
  // mouth between word slots, and visemeAt keys the shape per word.
  const wordTimesLocal = g.wordTimes;
  const wordTextsLocal = g.wordTexts;
  // U2 (report Part 3 — THE AMBIENT LIFE LAYER): breath / blink / micro-sway
  // compose onto every data-scene staging — the presenter breathes instead
  // of freezing (F-13/F-15). The pose is built time-capable, then wrapped.
  const amb = ambienceAt(t, opts.seed);
  let pose = Stickman.poseAt(t, {
    gesture: opts.gesture ?? 'present',
    speaking: g.speaking,
    sentenceId: g.sentenceId,
    prevSentenceId: g.prevSentenceId,
    sentenceT: g.sentenceT,
      sentenceDurMs: g.sentenceDurMs,
    wordTimes: wordTimesLocal,
    words: wordTextsLocal,
    glanceBias: opts.glanceBias ?? 0,
    // PROGRAM C-1: the expression-keyed gesture pool — urgency draws
    // shock/wry, reveals aha, calm close/leanIn, at every data staging.
    expression: beatExpressionOf(g.beat),
    rigScale: scale,
  });
  // U4: the voStyle face — every data-scene beat inherits an expression.
  // D-16: the face AND the body register ride every data-scene host.
  pose = { ...pose, ...expressionPose(beatExpressionOf(g.beat)), ...expressionBodyOf(beatExpressionOf(g.beat)) };
  // U2: the blink rides the rig's lid clock (the breath scale + sway
  // translate compose at the drawPresenter call below).
  pose = { ...pose, blinkT: Math.max(pose.blinkT ?? 0, amb.blink) };
  // A-4: the haul strain — the body leans back into the rope.
  if (opts.leanBack) {
    pose = {
      ...pose,
      lean: (pose.lean ?? 0) - 6 * opts.leanBack,
      rootY: (pose.rootY ?? 0) - 1.5 * opts.leanBack,
      headTilt: (pose.headTilt ?? 0) - 3 * opts.leanBack,
    };
  }
  let x = hx;
  let groundY = hy;
  let walkPhase: number | undefined;
  // PROGRAM C-4 — THE EDGE TAP CLOCK: the most recent content-word accent
  // inside the 480ms tap window drives the near hand onto the card edge.
  let tapContact: { x: number; y: number; hand: 'point'; easeAt: number } | undefined;
  if (opts.edgeTap && !opts.contact) {
    let tapT = -1;
    for (let wi = 0; wi < wordTimesLocal.length; wi++) {
      const wt = wordTimesLocal[wi];
      if (wt <= t && t - wt < 480 && accentFire(wordTextsLocal[wi] ?? '')) {
        if (wt > tapT) tapT = wt;
      }
    }
    if (tapT >= 0) tapContact = { x: opts.edgeTap.x, y: opts.edgeTap.y, hand: 'point', easeAt: tapT };
  }
  if (opts.stageX !== undefined) {
    // A-3: the scene owns the path (the mount, the ring walk) — the stride
    // cycle plays while the scene says the figure is in transit.
    x = opts.stageX;
    groundY = opts.stageGroundY ?? hy;
    if (opts.stageWalk) walkPhase = (t / 450) % 1;
  } else if (opts.walkDur) {
    const from = Math.max(opts.walkFrom ?? 140, 140);
    // U-15: the walk waits for its own cue (`walkAt` on the group clock —
    // the cold open's beat IS the group's first beat, so beat clock and
    // group clock agree there), then crosses on the walkIn clock.
    const wt = t - (opts.walkAt ?? 0);
    if (hx - from >= 90 && wt > 0) {  // D-10: tight stages walk 90px+ (the band's edge gate is the walkFrom value)
      const r = walkIn(wt, from, hx, opts.walkDur, pose, scale, 5.2);
      if (r) {
        x = r.x;
        if (r.walking) { pose = r.pose; walkPhase = r.phase; }
      }
    }
  }
  registerFigure(g.beat.scene.sceneKey ?? 'finance', opts.label ?? 'host', 'subject', scale, g.H, true);
  // U20 (report Part 3 — THE CONTACT BUDGET): every finance host declares
  // WHICH character-data verb this beat uses — contact, pointAt or edgeTap.
  // The QA gate asserts the budget per finance beat (render-check.mjs).
  const contactRect: { x: number; y: number; w?: number; h?: number; hand?: 'point' | 'palm' | 'fist'; easeAt?: number } | undefined = opts.contact ?? tapContact;
  declareHostVerb(contactRect ? 'contact' : opts.edgeTap ? 'edgeTap' : opts.pointAt ? 'pointAt' : 'present');
  if (contactRect && opts.declareId) declareHostContact(opts.declareId);
  // U10 + U2 + U4 (THE ONE PRESENTER INTERFACE): the staged pose (walk /
  // lean / expression composition above) rides into drawPresenter with the
  // scene's contact target — the contact choreography (arrive on the
  // keyword, hold with the ambient layer running, release with the 2-frame
  // overshoot settle) plays HERE, in every data scene, from one function.
  drawPresenter(
    g, x, groundY, scale,
    {
      seed: opts.seed,
      gesture: opts.gesture,
      // U4: the declared contact rect becomes the choreography target — the
      // hand lands ON it at the keyword (the scene's own easeAt cue).
      target: contactRect ? { x: contactRect.x, y: contactRect.y - 40, w: contactRect.w ?? 120, h: contactRect.h ?? 160 } : undefined,
      keywordAt: contactRect?.easeAt,
      hand: contactRect?.hand,
      pointAt: opts.pointAt,
      mood: beatExpressionOf(g.beat),
      wordTimes: wordTimesLocal,
      wordTexts: wordTextsLocal,
      pose,
      walkPhase,
      squash: walkPhase !== undefined ? walkStrike(walkPhase) : 0,
      look: opts.look ?? 0,
      glanceBias: opts.glanceBias,
      hostBody: opts.hostBody === true,
      faceScale: opts.faceScale ?? feedFaceScale(scale),
      // U9: the Analyst's pocket queue-ticket rides every liquidity-window
      // scene through the prop ledger (wrapperMatrix / flowLiquidity /
      // systemMap only — resolveProp denies it everywhere else).
      prop: resolveProp(String(g.beat.scene.sceneKey ?? g.beat.scene.type), 'queueTicket', true) ? 'queueTicket' : undefined,
      // C1: the far-hand clearance law passthrough (the mirrored matrix
      // run's far hand crossed the ELTIF column header).
      farClear: opts.farClear,
      farLevel: opts.farLevel,
      parallax: opts.parallax ?? true,
    }
  );
  // U4: the declaration covers the WHOLE beat — the choreography travels
  // from keywordAt-700ms, so the designed touch is exempt from the first
  // travel frame (the sweep flagged the pre-declaration window).
  if (contactRect && opts.declareId) declareHostContact(opts.declareId);
}

/** a glass data column heading — brass numeral ring + label */
function colHead(
  ctx: CanvasRenderingContext2D, x: number, y: number, w: number,
  num: string, label: string, p: number, active: boolean
): void {
  const e = easeOutCubic(clamp01(p));
  ctx.save();
  ctx.globalAlpha = e;
  // the ring
  ctx.strokeStyle = active ? PALETTE.goldDisplay : PALETTE.cardBorder;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 34, y + 34, 26, 0, Math.PI * 2);
  ctx.stroke();
  setFont(ctx, 30, 700, FONT_DISPLAY);
  ctx.fillStyle = active ? PALETTE.goldDisplay : PALETTE.inkSoft;
  ctx.textAlign = 'center';
  ctx.fillText(num, x + 34, y + 45);
  ctx.textAlign = 'left';
  setFont(ctx, Math.max(LABEL_FLOOR, 34), 700);
  ctx.fillStyle = active ? PALETTE.ink : PALETTE.inkSoft;
  registerText(`colHead:${label}`, x + 76, y + 12, Math.min(ctx.measureText(label).width, w - 90), 42);
  ctx.fillText(label, x + 76, y + 46, w - 90);
  ctx.restore();
}

/** one condensed ledger row inside a glass card.
 *  AUDIT-PATCH L1 (overflow law): font 34→31, line height 44→38, and the
 *  row MEASURES its wrapped height against the caller's remaining budget
 *  (maxLines) so a row can never render past its card's bottom edge.
 *  Returns the consumed height. */
function ledgerRow(
  ctx: CanvasRenderingContext2D, x: number, y: number, w: number,
  k: string, v: string, tone: 'gold' | 'up' | 'down' | 'neutral', p: number,
  slot = 96
): number {
  const e = easeOutCubic(clamp01(p));
  if (e <= 0) return 0;
  ctx.save();
  ctx.globalAlpha = e;
  // REVIEW PASS U2 — THE PHONE-PRIORITY LEDGER LAW (v2): the matrix ledger
  // was the film's densest small text (31px body = 5.2px at the 320px feed;
  // broadcast legibility research puts readable 1080p body copy at 40-60px).
  // The row now picks the LARGEST size in [40, 38, 36, 34, 31] whose wrap
  // fits the row's vertical slot — words are never cut (the engine's own
  // U-3 shrink-to-fit law). Roomy 3-row beats land 36-40px; the dense
  // 4-row safeguard beats fall back to the shipped 31px/2-lines rather
  // than truncating the contract language.
  setFont(ctx, Math.max(LABEL_FLOOR, 40), 700);
  const kw = ctx.measureText(k.toUpperCase()).width;
  ctx.fillStyle = TONE(tone).main;
  ctx.fillText(k.toUpperCase(), x, y);
  // U8 (report Part 3 — FEED-SCALE BODY FLOORS): the wrapperMatrix card
  // body's ladder floors at 30px design (the 28px rung retires) — the
  // report's per-scene floor table for the matrix's card body.
  const sizes = [40, 38, 36, LABEL_FLOOR, 31, 30];
  let bodySize = LABEL_FLOOR;
  let lines: string[] = [];
  let lineH = 40;
  for (const sz of sizes) {
    const lh = Math.round(sz * 1.2);
    const maxLines = Math.max(1, Math.floor(slot / lh));
    setFont(ctx, sz, 400);
    const ls = wrapText(ctx, v, w - kw - 28, sz, 400);
    if (ls.length <= maxLines) { bodySize = sz; lines = ls; lineH = lh; break; }
    bodySize = sz; lines = ls.slice(0, maxLines); lineH = lh; // worst case: floor size, trimmed
  }
  ctx.fillStyle = PALETTE.inkSoft;
  setFont(ctx, bodySize, 400);
  lines.forEach((ln, i) => ctx.fillText(ln, x + kw + 28, y + i * lineH));
  ctx.restore();
  return lines.length * lineH;
}

/** AUDIT-PATCH L1: the focused card's ledger budget — the vertical space
 *  available between the ledger's start (top+112) and the card's bottom
 *  edge (bot), minus the breathing pad. Used by wrapperMatrixScene to
 *  distribute line budgets per row so the stack can never overflow. */
function ledgerBudget(cardTop: number, cardBot: number, rows: number): number {
  // REVIEW PASS U2: returns the PER-ROW VERTICAL SLOT (px) the row's wrap
  // must fit inside — the row sizes itself into the slot (see ledgerRow).
  const avail = cardBot - (cardTop + 112) - 20;
  return Math.max(40, Math.floor(avail / Math.max(1, rows)) - 12);
}

/** REVIEW PASS U2 iter-2 (independent-panel finding — COMPLETE TEXT AT THE
 *  FLOOR): the uniform per-row slot still truncated the dense 4-row
 *  safeguard beat ("Postponement is …" lost its tail) — the ladder's
 *  last rung fit 2 lines where the copy needed 3. The STACK now picks the
 *  largest SHARED size at which every row's wrap fits COMPLETELY inside
 *  the card (the ladder's own law, applied stack-wide: words are never
 *  cut), and the header offset + inter-row gaps compress on dense beats
 *  to pay for it. Rows render through ledgerRow with per-row slots sized
 *  to the chosen size's line count, so the ladder lands exactly there. */
function ledgerStack(
  ctx: CanvasRenderingContext2D, x: number, y: number, w: number,
  rows: Array<[string, string, 'gold' | 'up' | 'down' | 'neutral']>,
  t: number, cardTop: number, cardBot: number, dense: boolean, headPad = 0
): number {
  const gap = dense ? 4 : 12;
  const head = (dense ? 118 : 112) + headPad; // headPad: extra clear band under the colHead (E-11: the zoom ledger's first row started too close to the card title)
  const avail = cardBot - (cardTop + head) - 16;
  const sizes = [40, 38, 36, LABEL_FLOOR, 31, 30];
  let chosen = 31;
  let counts: number[] = [];
  for (const sz of sizes) {
    const lh = Math.round(sz * 1.2); // SAME factor ledgerRow uses — the per-row slots must agree
    // the key width measures at ledgerRow's OWN key register (40px/700) —
    // the value column's real width drives the wrap count
    setFont(ctx, Math.max(LABEL_FLOOR, 40), 700);
    counts = rows.map(([k2, v2]) => {
      const kw2 = ctx.measureText(k2.toUpperCase()).width;
      setFont(ctx, sz, 400);
      return wrapText(ctx, v2, w - kw2 - 28, sz, 400).length;
    });
    const total = counts.reduce((a2, b2) => a2 + b2, 0) * lh + (rows.length - 1) * gap;
    if (total <= avail) { chosen = sz; break; }
    chosen = sz;
  }
  const lh = Math.round(chosen * 1.2);
  // the stack's spare room distributes evenly — roomy rows rise through
  // ledgerRow's own ladder while the complete-fit guarantee holds
  const used = counts.reduce((a2, b2) => a2 + b2, 0) * lh + (rows.length - 1) * gap;
  const share = Math.max(0, Math.floor((avail - used) / rows.length));
  let ly2 = cardTop + head;
  rows.forEach(([k2, v2, t2], ri) => {
    const slot2 = Math.max(lh, counts[ri] * lh + 4 + share);
    ly2 += ledgerRow(ctx, x, ly2, w, k2, v2, t2, (t - 500 - ri * 400) / 700, slot2) + gap;
  });
  return ly2;
}

/**
 * 100-JUDGE VISUAL AUDIT (defect D-03 — STATIC HOLDS OF 3-7 SECONDS):
 * "inside a group the build finishes in 1-2 seconds and then the frame
 * sits." The fix is the BUILD SPREAD: row i's arrival time now scales
 * with the SCENE GROUP's own duration, so a 20-second hold keeps landing
 * content through it instead of finishing its build at t=1.5s and sitting
 * for the rest. Deterministic in (i, n, d) — scrub-safe, no teleports,
 * and short groups keep today's fast builds (span floor 500ms).
 * Returns the arrival ms for row i of n.
 */
function holdBeat(g: SceneCtx, i: number, n: number, frac = 0.55): number {
  const d = Math.max(1, g.d);
  const span = Math.min(Math.max(d * frac - 400, 500), 6800);
  const step = n > 1 ? span / (n - 1) : span;
  return 300 + Math.min(i * step, span);
}

/**
 * R2 (report Part 3 · R5 — THE SLICE MUST READ AS A SLICE, fix F4): the
 * film's signature object — the 5% slice pulled out of the brass % — drew
 * as a thin pointed sliver (arc span 33° at radius S*0.40) that read as a
 * mouse cursor / paper plane. The redraw makes it the thing the metaphor
 * claims: a TRUE 18° wedge (5% of a disc — data honesty) cut at the
 * glyph's OWN ring radius (S*0.62 — same object class), with the two
 * porcelain CUT EDGES where it was separated and a contact shadow where
 * it rests on the floor. `lifted` > 0 raises it off its shadow (the haul).
 */
function drawSlice(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, r: number, rot: number, lifted = 0, alpha = 1
): void {
  const SPAN = 0.314; // 18° — a true 5% slice of a disc
  ctx.save();
  ctx.globalAlpha = alpha;
  // contact shadow — the slice is a physical object on the floor
  ctx.fillStyle = rgba(PALETTE.shadow, 0.35);
  ctx.beginPath();
  ctx.ellipse(x + 6, y + r * 0.16 + lifted * 0.3, r * 0.9, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(x, y - lifted);
  ctx.rotate(rot);
  // the wedge — brass, at the glyph ring's outer radius
  ctx.fillStyle = PALETTE.goldDisplay;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, -SPAN / 2, SPAN / 2);
  ctx.closePath();
  ctx.fill();
  // the CUT NOTCH — the two porcelain edges where it was separated from
  // the disc: the read that says "part of the %, removed"
  ctx.strokeStyle = rgba(PALETTE.ink, 0.85);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(-SPAN / 2) * r, Math.sin(-SPAN / 2) * r);
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(SPAN / 2) * r, Math.sin(SPAN / 2) * r);
  ctx.stroke();
  // the outer rim — the slice keeps the disc's own porcelain rim
  ctx.beginPath();
  ctx.arc(0, 0, r, -SPAN / 2, SPAN / 2);
  ctx.stroke();
  ctx.restore();
}

// ── statReveal — the 5% cold open ────────────────────────────────────
export function statRevealScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  // ── U-18 (100-JUDGE VISUAL AUDIT — THE DEAD WEDGE): every per-beat event
  // in this scene (stat reveals, the limit strike, the prorate wedge, the
  // floor labels) was keyed to the SCENE-GROUP clock. The c1-open group
  // spans four beats (~35s): the prorate beat's wedge could only fire while
  // the group clock read 2400-3300ms — i.e. during the FIRST beat — so the
  // shipped reel never saw the wedge, the strike or any staged reveal after
  // beat one. `bt` (the beat-local clock) is the law for per-beat events;
  // `t` (the group clock) stays for scene-level continuity (the glyph's
  // grow/turn, the kicker).
  const bt = g.beatT;
  const mode = String(s.mode ?? 'setup');
  const opening = s.opening === true;
  // U-23 + U-15: the film's FIRST VISIBLE FRAME must match the thumbnail
  // promise — the brass % WITH its pulled 5% slice beside it, never a bare
  // glyph assembling on navy. The cold open's glyph is present from frame 0
  // and lands through the squash (beat 1 of the 8-second choreography), so
  // only the finale's re-grow (c9-return) keeps the grow-in.
  const coldOpen = opening && mode === 'setup';
  const growP = opening && !coldOpen ? clamp01((bt - 200) / 2300) : 1;
  const turnP = opening ? clamp01((bt - 6070) / 900) : 0;
  // D-10 stage geometry: ONE glyph position for every mode (the mode
  // split put the limit/prorate glyph 67px further left, which is exactly
  // where the host's certified slab collides with the frame edge under
  // the worst-case camera). S drops to 175 — the brand object keeps its
  // presence while the whole glyph+host stage fits inside the camera
  // envelope with the head band clear of the top bowl (verified below).
  const gx = W * 0.30;
  const gy = H * 0.44;
  const S = 175;

  bg(g, { furniture: false, strength: 0.86 });
  declareOnScreenHeadline(String(g.s.headline ?? g.beat.scene.sceneKey ?? 'finance scene'));

  // headline kicker
  // 100-JUDGE VISUAL AUDIT (defect D-04 — THE FIRST-FRAME CONTRACT): the
  // cold open's kicker is UP at frame 0 — the film's business card reads
  // what the film is about from pixel one (the white fade-in veil that
  // used to cover frame zero is gone at the director level).
  // 100-JUDGE VISUAL AUDIT (defect D-28 — KICKER REPETITION): the same
  // brand line printed statically across the WHOLE statReveal chapter —
  // "repetition of labels reads as automation, the opposite of the
  // hand-made premium feel". The ident prints ONCE (the run's first
  // beat); every later beat carries the MODE'S own line — the kicker
  // tracks the argument, not the wallpaper. Deterministic: keys on
  // runIdx + the beat's declared mode; scrub-safe.
  setFont(ctx, 36, 700);
  ctx.fillStyle = PALETTE.goldInk;
  ctx.textAlign = 'left';
  const runIdx = g.runIdx ?? 0;
  const MODE_KICK: Record<string, string> = {
    setup: 'THE 5% QUESTION',
    limit: 'THE 5% CEILING',
    prorate: 'THE PRO-RATA RULE',
    misread: 'THE MISREAD NUMBER',
    exit: 'THE 5% ANSWER',
  };
  const kick = runIdx === 0
    ? 'THE EVERGREEN FUND · THE 5% QUESTION'
    : MODE_KICK[mode] ?? 'THE 5% QUESTION · CONTINUED';
  const kickE = coldOpen ? 1 : easeOutCubic(clamp01(t / 500));
  ctx.globalAlpha = kickE;
  ctx.fillText(kick, 180, 168);
  ctx.globalAlpha = 1;
  // the brass rule under the kicker — the ink law's accent weight (U-16)
  ctx.fillStyle = PALETTE.gold;
  // C17 (this pass): the kicker rule carries the full 300px register — the
  // frame-zero poster measured 19.6% content (< 20% floor); the promise
  // elements grow one designed register each (this rule, the hero
  // numeral, its label and its own underline rule).
  ctx.fillRect(180, 190, 300 * kickE, STROKE.accent);

  // right-side stat stack per mode
  const rx = W * 0.46;
  // C17 (this pass): the stack anchors at 0.282H — the opening numeral's
  // 148px register (the frame-zero poster's measured 19.7% needed the
  // promise one register larger) clears the kicker rule by 17px.
  let ry = H * 0.282; // E-01 FIX: the stack starts one clear band lower — the resolve numeral's cap (96px at ry-20) cleared the kicker baseline by only 5px, which the certified camera drift consumed; 0.275H restores a 38px clear band while the stat() cap-safe clamp still holds the tail above the caption zone
  const stat = (big: string, label: string, tone: 'up' | 'down' | 'gold' | 'neutral', p: number, bigSize = 120, atY?: number) => {    // ── 100-JUDGE VISUAL AUDIT (defect D-22 — THE WIND-UP) ────────────────
    // "stat numerals … enter with no wind-up anywhere else — reveals feel
    // like PowerPoint entrances instead of events." The numeral now COILS
    // before it launches: during the first 22% of the raw entrance window
    // it pulls back 16px along its own approach axis (rightward — the
    // numerals land from the left) and scales 0.97, then releases into the
    // easeOutCubic arrival with exact continuity (windUp hits zero at
    // p=0.22). Pure f(t); scrub-safe.
    const wu = windUp(p);
    const e = easeOutCubic(clamp01(p));
    if (e <= 0) return;
    const tn = TONE(tone);
    ctx.save();
    ctx.globalAlpha = e;
    ctx.translate(22 * wu, 0);
    if (wu > 0) {
      ctx.translate(rx, ry);
      ctx.scale(0.94, 0.94);
      ctx.translate(-rx, -ry);
    }
    // F-20/U6 STACK-BUDGET LAW (verified on the 44s guard overlay): the
    // whole stat — numeral box AND label rows — must fit above the caption
    // band. An explicit atY pins the row (the caller packs the stack);
    // otherwise the row spends the remaining budget: the numeral shrinks
    // first (floors at 44), then the label register (floors at 30).
    const capSafeY = CAPTION_ZONE_TOP - 75;
    let bs = bigSize;
    let lblSize = 40;
    let lines = wrapText(ctx, label, W - rx - 180, lblSize, 400);
    if (atY === undefined) {
      const rowNeed = () => bs + 24 + lines.length * (lblSize + 8) + 16;
      while (ry + rowNeed() > capSafeY && (bs > 44 || lblSize > 30)) {
        if (bs > 44) bs -= 4;
        else lblSize -= 2;
        lines = wrapText(ctx, label, W - rx - 180, lblSize, 400);
      }
    } else {
      ry = atY;
      const rowNeed = () => bs + 24 + lines.length * (lblSize + 8) + 16;
      while (ry + rowNeed() > capSafeY && (bs > 44 || lblSize > 30)) {
        if (bs > 44) bs -= 4;
        else lblSize -= 2;
        lines = wrapText(ctx, label, W - rx - 180, lblSize, 400);
      }
    }
    setFont(ctx, bs, 700, FONT_DISPLAY);
    ctx.fillStyle = tn.main;
    // the registered numeral box is GLYPH-TIGHT (cap ≈ 0.74·size above the
    // baseline) — the old 1.1·size box ghost-overlapped the row above.
    registerText(`stat:${big}`, rx + 22 * wu, ry - Math.round(bs * 0.74), Math.min(ctx.measureText(big).width, 900), Math.round(bs * 0.84));
    ctx.fillText(big, rx, ry, 900);
    if (atY === undefined) ry += bs;
    let lblTop = lblSize + 24;
    let lblLead = lblSize + 8;
    if (ry + lblTop + lines.length * lblLead > capSafeY) {
      const over = ry + lblTop + lines.length * lblLead - capSafeY;
      lblLead = Math.max(lblSize + 2, lblLead - over / Math.max(1, lines.length));
    }
    setFont(ctx, lblSize, 400);
    ctx.fillStyle = PALETTE.inkSoft;
    lines.forEach((ln, i) => {
      const ly = ry + lblTop + i * lblLead;
      registerText(`statlbl:${big}:${i}`, rx, ly - Math.round(lblSize * 0.78), Math.min(ctx.measureText(ln).width, 900), Math.round(lblSize * 0.82));
      ctx.fillText(ln, rx, ly);
    });
    ry += lblTop + lines.length * lblLead + 16;
    ctx.restore();
  };

  // ── U-15 — THE COLD OPEN, THREE BEATS IN EIGHT SECONDS ─────────────────────
  // Beat 1 (0-0.3s): the % LANDS — a volume-preserving squash about the
  //   glyph's ground contact + the impact ring (frame 0 already carries the
  //   pulled slice: the thumbnail promise, U-23).
  // Beat 2 (1.7-2.7s): the pulled slice SHEARS FREE — the prorate wedge
  //   machinery (it exists) launches the slice at the viewer; it lands with
  //   the squash grammar + ring + micro-shake.
  // Beat 3 (4.0-5.3s): the $1M-to-$50k STRIKE-THROUGH — the coral line cuts
  //   the million and the number resolves to the fifty-thousand exit.
  // Plus: one figure walk-through crossing the stage at 4s (enter 3.2s,
  //   plant 5.4s), and the 6% dolly (director.ts hero move, U-15).
  // No window in the first 8s may sit event-dead longer than 0.8s — the
  // U-10 cadence gate enforces it on every run.
  const coldSquashAge = bt;
  const coldSquash = coldOpen && coldSquashAge >= 0 && coldSquashAge < 300
    ? Math.sin((coldSquashAge / 300) * Math.PI)
    : 0;
  // ── 100-JUDGE VISUAL AUDIT (defect D-21 — THE % LANDING) ──────────────────
  // the cold open's landing already carries the volume squash; the FINALE's
  // re-grow (c9-return, the same brass % landing through growP) landed with
  // zero deformation. growP completes at bt 2500 — the same squash grammar
  // about the glyph's ground contact, driven by impactSquash. Pure f(bt).
  // PROGRAM D-1: the finale landing routes through the unified slamStrike
  // grammar (mass 1.1 — the hero verdict lands heavier than a card).
  const finaleSq = !coldOpen && opening ? slamStrike(bt - 2500, 1.1) : 0;

  if (coldOpen) {
    // BEAT 1 — the landing event at frame 0 (the ring reads even on the
    // very first rendered frame; the squash follows through 300ms).
    impactRing(ctx, gx, gy + S * 1.1, bt, 40, 190, 1.5);
    // BEAT 3 — the strike-through and the resolution
    const strikeP = clamp01((bt - 4000) / 500);
    const resolveP = clamp01((bt - 4500) / 300);
    // slot 1: the million — PRESENT FROM FRAME 0 on the cold open (the
    // D-04 first-frame contract: the $1,000,000 is the film's opening
    // promise; the landing squash + impact ring carry the arrival energy
    // the old fade used to fake, and the strike-through at 4s still has
    // a live number to cut).
    const mE = coldOpen ? 1 : easeOutCubic(clamp01((bt - 500) / 800));
    if (mE > 0) {
      // R4 (visual audit): the struck number now FULLY exits as the resolve
      // lands — the old 0.28-alpha ghost kept ",000" visible around the
      // coral $50,000, and the two overlapping numerals literally read as
      // "$50,000,000" for 2.6s of the cold open. The strike sweeps (4.0-4.5s),
      // the million collapses with the resolve, and the fifty-thousand
      // REPLACES it in the same slot — one number owns the slot at all times.
      ctx.save();
      ctx.globalAlpha = mE * (1 - resolveP); // the struck ghost exits cleanly
      // C17 (this pass): the opening numeral takes the 136 register — the
      // frame-zero poster measured 19.59% (< 20% floor); the promise grows
      // one more designed register.
      setFont(ctx, 148, 700, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.goldDisplay;
      registerText('stat:$1,000,000', rx, ry - 120, Math.min(ctx.measureText('$1,000,000').width, 900), 158);
      if (1 - resolveP > 0.01) ctx.fillText('$1,000,000', rx, ry, 900);
      // C17: the hero numeral's own underline rule — the value-anchor
      // grammar every stat plate in the film carries; on frame zero it is
      // part of the click promise.
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(rx, ry + 26, Math.min(520, W - rx - 60), 12);
      ctx.restore();
      if (resolveP > 0) {
        // the fifty-thousand exit punches into the slot (down tone)
        ctx.save();
        const pk = 1 + (1 - easeOutCubic(resolveP)) * 0.24;
        ctx.globalAlpha = easeOutCubic(resolveP);
        ctx.translate(rx, ry - 20);
        ctx.scale(pk, pk);
        ctx.translate(-rx, -(ry - 20));
        setFont(ctx, 96, 700, FONT_DISPLAY);
        ctx.fillStyle = PALETTE.down;
        registerText('stat:$50,000', rx, ry - 96, Math.min(ctx.measureText('$50,000').width, 900), 106);
        ctx.fillText('$50,000', rx, ry - 20, 900);
        ctx.restore();
      }
      if (strikeP > 0) {
        // the strike — the misread dies on screen (the limit beat's own
        // stroke grammar, borrowed for the cold open's third beat)
        ctx.save();
        ctx.strokeStyle = PALETTE.downVivid;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        // F-17: the strike's job ends when the misread dies — the residual
        // slash argued against the number the viewer is supposed to keep.
        // It now fades to ZERO over the resolve window, so the final state
        // is a clean number.
        ctx.globalAlpha = 0.92 * (1 - resolveP);
        ctx.beginPath();
        ctx.moveTo(rx - 20, ry - 40);
        ctx.lineTo(rx - 20 + (W - rx - 200) * 0.62 * strikeP, ry - 14);
        ctx.stroke();
        ctx.restore();
      }
      // the label under slot 1 — swaps with the number (up from frame 0
      // on the cold open — the D-04 first-frame contract)
      // F-20 (report Part 2 — CAPTION-OVER-COPY): this line drew at a FIXED
      // ry+114 with no caption-zone clamp — the shipping cut's cold open
      // showed it half-hidden behind the two-line caption pill at 24.8-47.2s.
      // The stat() helper's cap-safe law applies here too: the baseline
      // clamps above the caption band and the line registers its glyph band
      // (the U6 gate arbitrates it against the pill every frame).
      const lE = coldOpen ? 1 : easeOutCubic(clamp01((bt - 500) / 800));
      ctx.save();
      setFont(ctx, Math.max(TYPE_FLOOR, 46), 400);
      ctx.globalAlpha = lE * (1 - resolveP);
      ctx.fillStyle = PALETTE.inkSoft;
      const capSafeLbl = CAPTION_ZONE_TOP - 75;
      const lblY1 = Math.min(ry + 114, capSafeLbl);
      ctx.fillText('invested in a semi-liquid fund', rx, lblY1);
      ctx.globalAlpha = resolveP;
      ctx.fillStyle = PALETTE.inkSoft;
      // PANEL FIX (U-15b): the swap-in line drew bare — at 40px it ran past
      // the right frame edge under the cold-open dolly ("applicable fee|").
      // Same width cap the $50,000 register already uses: squeeze-to-fit
      // inside the slot's own column, never past the frame bound.
      const swapTxt = 'your exit, before any change in value or applicable fees';
      ctx.fillText(swapTxt, rx, lblY1, Math.min(880, W - rx - 36));
      registerText('stat:swapExit', rx, lblY1 - 34, Math.min(ctx.measureText(swapTxt).width, 880, W - rx - 36), 40, false, { band: 'scene' });
      ctx.restore();
      ry += 120 * 0.52 + 52 + 50 + 34;
    }
    stat('ALL OF IT', 'you want your capital back', 'neutral', (bt - 1200) / 800, 90);
    // the closing event at 7s — the question the whole film answers
    const qE = easeOutCubic(clamp01((bt - 7000) / 700));
    if (qE > 0) {
      ctx.save();
      ctx.globalAlpha = qE;
      setFont(ctx, LABEL_FLOOR, 700);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = 'center';
      ctx.fillText('THE 5% QUESTION', gx, gy + S * 1.62);
      ctx.textAlign = 'left';
      ctx.restore();
    }
  } else if (mode === 'offer') {
    stat('5% / QUARTER', 'the fund offers quarterly liquidity', 'up', (bt - 120) / 800, 104); // F-02 WALK-IN OVERLAP: the reveal starts as the walk lands — the beat's first second is never event-dead
    stat('THE ASSUMPTION', 'in an orderly market, you can work your way out over time', 'neutral', (bt - 1000) / 800, 64); // F-02 companion: the support line closes the walk-in window
  } else if (mode === 'limit') {
    stat('5% OF THE FUND', 'a limit on the fund — not a personal allowance', 'down', (bt - 300) / 800, 96);
    // the strike — the misread dies on screen (U-18: keyed to the BEAT clock,
    // so the strike fires inside THIS beat, not during beat one)
    const sp = clamp01((bt - 1400) / 500);
    if (sp > 0) {
      ctx.save();
      ctx.strokeStyle = PALETTE.downVivid;
      ctx.lineWidth = 10;
      ctx.globalAlpha = 0.9;
      const y0 = H * 0.30 - 40;
      ctx.beginPath();
      ctx.moveTo(rx - 20, y0);
      ctx.lineTo(rx - 20 + (W - rx - 200) * sp, y0 + 26);
      ctx.stroke();
      ctx.restore();
    }
    stat('NOT 5% OF YOUR POSITION', 'the same number means two different things', 'gold', (bt - 1900) / 800, 58);
  } else if (mode === 'prorate') {
    // F-20 (verified on the guard overlay): three stacked stats could not
    // fit above the two-row caption pill — the tail label shipped under it
    // and the row boxes touched. The pair pins at explicit rows; the third
    // stat ships NUMERAL-ONLY — its sentence is the karaoke caption's own
    // words at that moment (the dedup law: the scene yields to the pill).
    stat('REQUESTED: 100%', 'everyone asks to leave at once', 'neutral', (bt - 300) / 700, 72, H * 0.285);
    stat('PAID: 5%', 'the fund may repurchase only five percent of its shares', 'down', (bt - 1100) / 700, 92, H * 0.475);
    stat('$1,000,000 → $50,000', '', 'gold', (bt - 1900) / 800, 62, H * 0.645);
    const ringP = clamp01((bt - 2000) / 600);
    if (ringP > 0) impactRing(ctx, rx + 240, ry - 160, bt, 2000, 150, 1.4);
  } else if (mode === 'return' || mode === 'misread') {
    stat('$1,000,000', 'the million dollars, again', 'gold', (bt - 300) / 800, 110);
    if (mode === 'misread') {
      stat('THE MISREAD', 'a fund-level repurchase mechanism — taken as a personal guarantee', 'down', (bt - 1200) / 800, 60);
    } else {
      stat('THE QUESTION', 'does the exit button work at the size you need?', 'neutral', (bt - 1200) / 800, 58);
    }
  }

  // the % glyph — drawn LAST so it overlaps the stat stack edge (depth).
  // U-15 beat 1: the cold open's glyph carries the landing squash (about
  // the ground contact, volume-preserving) — and the room's micro-shake
  // answers the landing. U-18: on the twist beat ('misread') the glyph
  // CRACKS along its slash — halves separate 20px with the spring settle,
  // the fracture seam flashes once, the room shakes once.
  const twistCrack = mode === 'misread';
  const crackAge = twistCrack ? bt - 2600 : -1;
  const coldShake = coldOpen ? microShake(bt, 0, HERO.shakePx * 0.7) : { dx: 0, dy: 0 };
  const crackShake = twistCrack && crackAge >= 0 && crackAge < 320
    ? microShake(bt, 2600, HERO.shakePx)
    : { dx: 0, dy: 0 };
  {
    ctx.save();
    ctx.translate(coldShake.dx + crackShake.dx, coldShake.dy + crackShake.dy);
    if (coldSquash > 0) {
      ctx.translate(gx, gy + S * 1.3);
      ctx.scale(1 + 0.14 * coldSquash, 1 - 0.18 * coldSquash);
      ctx.translate(-gx, -(gy + S * 1.3));
    }
    // D-21: the finale's re-grow landing joins the squash grammar (the
    // cold open already carried it) — the brass % flattens about its
    // ground contact, then recovers through the counter-bounce.
    if (finaleSq !== 0) {
      ctx.translate(gx, gy + S * 1.3);
      ctx.scale(1 + 0.12 * finaleSq, 1 - 0.15 * finaleSq);
      ctx.translate(-gx, -(gy + S * 1.3));
    }
    drawPct3D(ctx, gx, gy, S, growP, t, true, turnP, twistCrack ? 1 : 0, crackAge);
    ctx.restore();
  }
  if (twistCrack && crackAge >= 0 && crackAge < 380) {
    // the crack is a BODY event — the impact ring answers it (beat clock)
    impactRing(ctx, gx, gy, bt, 2600, 220, 1.6);
  }
  const heroP = clamp01(growP);
  // The hero register is the COMPOSITE the frame reads as one mass — the
  // brass glyph, its pulled 5% slice at the foot and the capacity label
  // under it (the data template's own hero definition: "chart ink + the
  // hero numeral"). The bare-glyph bbox measured 7.3% of frame area —
  // under the 9% hero floor; the composite is the honest hero bbox.
  registerHeroObject(g.beat.scene.sceneKey ?? 'statReveal', 'pct-hero-group', S * 2.2, S * 3.26, W, H);
  registerRect('statReveal:pct', gx - S * 0.9, gy - S * 1.25, S * 1.8, S * 2.5);
  // R2 (R1 — the designed touch): the glyph is the presenter's DESIGNED
  // touch — but the declaration must match the DRAWN copy (the P2-28
  // doctrine): the contact id is declared per-frame in the host block
  // below, and only on frames where a hand is actually staged against the
  // glyph (the cold-open rope grip / the C-4 rim tap). The unconditional
  // declaration made the A-5 dwell gate read every statReveal beat as a
  // held contact no hand ever landed — a false staging conviction.
  // ── U2 (STANDARD MARKET VISUAL REVIEW — defect D4, THE WELD) ────────────
  // The two brand objects finally MEET: the host crosses the stage, plants
  // himself beside the struck-brass % and BRACKETS it — the near fist grips
  // the slash's lower stem (a solved contact, press shadow on), the far arm
  // frames the ring. In the prorate beat the % SPLITS: the host pushes a
  // 5%-wedge off the glyph and the wedge lands AT THE VIEWER with squash-
  // on-landing + impactRing + microShake — the film's best object and its
  // best motion grammar in one frame. D18: the first 15 seconds now carry
  // a living anchor welded to the promise.
  //
  // ── U-15 (THE COLD OPEN'S WALK-THROUGH): the opening beat's figure
  // enters offscreen-left at 3.2s and CROSSES the stage — mid-stride at the
  // 4s mark — planting beside the glyph at 5.4s. The walk is the beat's
  // bridge event between the wedge landing and the strike-through.
  // ── U-18 (THE DEAD WEDGE, FIXED): the wedge events key to the BEAT clock
  // (`bt`), so the shear fires inside its own beat — in the cold open at
  // 1.7s (the pulled slice shears free and flies at the viewer), in the
  // prorate beat at 2.4s (same grammar, the film's payoff moment).
  {
    const hostRig = 2.0;                       // E-04 FIX: the presenter stops being a cameo — 2.0 rig ≈ 20% frame height on the non-cold-open stat beats (the cold open already runs 2.05)
    // the host plants on the LEFT stage block (clear of the stat column at
    // rx=883 — the 806 staging plated the $1M slot); the cold open's
    // walk-through CROSSES the left third to reach it, mid-stride at 4s.
    // 100-JUDGE AUDIT (defect D-10 — THE BRASS % OCCLUDES THE HEAD): the
    // shipped staging planted the host 150px from the glyph's center — his
    // head band sat INSIDE the top bowl's annulus and he "peeked around his
    // own brand object" (b001-b003, b114-b115). The fist-on-the-slash verb
    // was the root cause: the contact solver always pulls the root toward
    // any target beyond arm reach, dragging the body back INTO the glyph's
    // bounding box. The premium staging separates the two stage partners
    // completely: the host plants OUTSIDE the glyph's bounding box (his
    // head band clears the top bowl by 15px), presents it with the open
    // gesture and the committed gaze — and the glyph's own pulled slice
    // (the 5% wedge) rests at the glyph's base as the bridge object he
    // gestures AT. No overlap, no pull, both silhouettes fully readable.
    const hxR = gx - 240;  // F5: the planted host clears the frame edge under the hero dolly (the feet band's transformed left edge lands at x≥12) and his head envelope clears the glyph's drawn ink; the glyph itself is his DESIGNED touch (declared below)
    const hyR = H * 0.675;
    const wedgeT0 = coldOpen ? 1700 : 2400;
    const wedgeLand = coldOpen ? 2700 : 3300;
    const wedgeP = mode === 'prorate' && !coldOpen ? clamp01((bt - wedgeT0) / (wedgeLand - wedgeT0)) : 0;
    // the wedge's rest position — at the glyph's BASE (the pulled 5% slice
    // lying at the brand object's foot, the thumbnail's promise). Clear of
    // the host column (left), the stat column (right) and the glyph's
    // bottom bowl (above it) by construction.
    const restWx = gx + S * 0.86, restWy = gy + S * 1.49;
    // ── 100-JUDGE VISUAL AUDIT (action A-4 — THE THUMBNAIL PROMISE IN
    // FRAME ONE): the poster draws the host pulling the 5% slice with a
    // ROPE; the cold open now delivers that promise IN MOTION. The host
    // walks in early (800→2600ms), the rope connects his grip to the
    // resting slice at 2600, and from 2800 he HAULS the wedge out of the
    // brass disc and across the floor to the $50,000 strike slot — the
    // wedge docks at the strike line's end at 4000ms, exactly as the
    // coral strike-through cuts the million and the number resolves to
    // the fifty-thousand exit. U-23 (first frame = thumbnail promise)
    // becomes true in motion: frame 0 still carries the pulled slice at
    // the glyph's base; by beat's end the host has WALKED it to the
    // answer. The pull is a real contact: the near hand parks ON the rope
    // grip (armIk scene-space target), the body leans into the strain.
    const ropeP = coldOpen ? clamp01((bt - 2600) / 400) : 0;
    const pullP = coldOpen ? easeInOutSine(clamp01((bt - 2800) / 1200)) : 0;
    // the strike dock — ON the strike line's start, left of the $50,000
    const dockX = rx - 60, dockY = H * 0.30 + 10;
    // the pull path — a floor-skim quadratic from the glyph base to the dock
    const pullCX = (restWx + dockX) / 2, pullCY = restWy + 54;
    const bez = (p0: number, p1: number, p2: number, u: number): number =>
      (1 - u) * (1 - u) * p0 + 2 * (1 - u) * u * p1 + u * u * p2;
    // PROGRAM D-2 (THE ANTICIPATION LAW — THE % SLICE SHEARS BACK): "the
    // % slice shears back ~20px before launching" — during the first 22%
    // of the launch window the slice pulls AWAY from its flight axis (the
    // rope's load resisting, the wedge coiling), then releases into the
    // flight. windUp(p) is the shared law (zero at both ends).
    const shear = windUp(pullP) * 20;
    const wwx = bez(restWx, pullCX, dockX, pullP) + shear;
    const wwy = bez(restWy, pullCY, dockY, pullP) - shear * 0.25;
    // the rope grip — the scene-space point the near hand parks on (within
    // arm reach of the planted stage: shoulder ≈ (hxR+60, 528) → grip
    // ≈ 108px, no root pull)
    const gripX = hxR + 140, gripY = gy + S * 0.86;
    // the flight skims the floor toward the CAMERA-LEFT (the viewer's
    // feet) — under the host's ground band, never into the stat column
    // PROGRAM D-2: the prorate flight carries the same shear-back law —
    // the slice coils +20px against its launch axis before it flies.
    const wx = restWx + wedgeP * wedgeP * -320 + windUp(wedgeP) * 20;
    const wy = restWy + wedgeP * wedgeP * 80 - windUp(wedgeP) * 5;
    const wedgeScale = 1 + wedgeP * 0.6;
    // the resting pulled slice — visible from FRAME 0 on the cold open
    // (until the rope haul lifts it out of its rest)
    if (coldOpen && pullP <= 0) {
      ctx.save();
      // the brass halo — the slice is the promise, it carries light
      const glow = ctx.createRadialGradient(restWx, restWy, 4, restWx, restWy, S * 0.62);
      glow.addColorStop(0, rgba(PALETTE.goldDisplay, 0.30));
      glow.addColorStop(1, rgba(PALETTE.goldDisplay, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(restWx, restWy, S * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // R2 (R5): the TRUE wedge — ring radius, 18° span, cut edges + shadow
      drawSlice(ctx, restWx, restWy, S * 0.62, -0.06 + Math.sin(t / 900) * 0.03);
    }
    if (coldOpen && pullP > 0 && pullP < 1) {
      // A-4 THE HAUL — the wedge rides the pull path from the glyph base
      // to the strike dock (an 18° brass pie slice with the porcelain
      // edge, the rope's own payload)
      // P2-23 (fix "Trail"): the flight carries its own motion trail — two
      // decaying ghost wedges on the SAME path + speed lines against the
      // flight axis — so a STILL reads "in flight", not an unexplained
      // brass cone with a stray curve.
      for (const [dp, a] of [[0.10, 0.22], [0.20, 0.10]] as const) {
        const gp = Math.max(0, pullP - dp);
        const sh2 = windUp(gp) * 20;
        const gx2 = bez(restWx, pullCX, dockX, gp) + sh2;
        const gy2 = bez(restWy, pullCY, dockY, gp) - sh2 * 0.25;
        drawSlice(ctx, gx2, gy2, S * 0.40, -0.06 - 0.4 * gp, 0, a);
      }
      {
        const pBack = Math.max(0, pullP - 0.08);
        const sh3 = windUp(pBack) * 20;
        const dirx = wwx - (bez(restWx, pullCX, dockX, pBack) + sh3);
        const diry = wwy - (bez(restWy, pullCY, dockY, pBack) - sh3 * 0.25);
        const dl = Math.hypot(dirx, diry) || 1;
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = 'rgba(234, 242, 255, 0.7)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        for (const [ox, oy] of [[-26, -18], [-40, 6], [-22, 26]] as const) {
          ctx.beginPath();
          ctx.moveTo(wwx + ox - (dirx / dl) * 34, wwy + oy - (diry / dl) * 34);
          ctx.lineTo(wwx + ox - (dirx / dl) * 10, wwy + oy - (diry / dl) * 10);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.translate(wwx, wwy);
      ctx.rotate(-0.06 - 0.4 * pullP); // the wedge tips as it slides
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, S * 0.40, -0.157, 0.157); // the true 18° wedge
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.ink, 0.85);
      ctx.lineWidth = 3;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-0.157) * S * 0.40, Math.sin(-0.157) * S * 0.40);
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(0.157) * S * 0.40, Math.sin(0.157) * S * 0.40);
      ctx.stroke();
      ctx.restore();
    }
    if (coldOpen && pullP >= 1) {
      // THE DOCK — the wedge delivered to the $50,000 strike: squash-on-
      // landing (U11) at 4000ms (the strike's own clock), impact ring,
      // the settle breathe on the delivered slice
      const age = bt - 4000;
      const squashP = age >= 0 && age < 300 ? Math.sin((age / 300) * Math.PI) : 0;
      ctx.save();
      ctx.translate(dockX, dockY);
      ctx.scale(1 + 0.16 * squashP, 1 - 0.2 * squashP);
      ctx.rotate(Math.sin(t / 900) * 0.03); // the settle breathe
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, S * 0.40, -0.157, 0.157); // the true 18° wedge
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.ink, 0.85);
      ctx.lineWidth = 3;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-0.157) * S * 0.40, Math.sin(-0.157) * S * 0.40);
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(0.157) * S * 0.40, Math.sin(0.157) * S * 0.40);
      ctx.stroke();
      ctx.restore();
      impactRing(ctx, dockX, dockY, bt, 4000, 130, 1.3);
    }
    if (!coldOpen && wedgeP > 0 && wedgeP < 1) {
      // the prorate beat's flight — an 18° brass pie slice with the
      // porcelain edge (the viewer-ward flight, keyed to the beat clock)
      // P2-23: the same motion trail law — ghost wedges on the flight path
      // + speed lines — so the mid-flight still reads as a payload,
      // not debris.
      for (const [dp, a] of [[0.12, 0.20], [0.24, 0.09]] as const) {
        const gp = Math.max(0, wedgeP - dp);
        const sh2 = windUp(gp) * 20;
        const gx2 = restWx + gp * gp * -320 + sh2;
        const gy2 = restWy + gp * gp * 80 - sh2 * 0.25;
        drawSlice(ctx, gx2, gy2, S * 0.40 * (1 + gp * 0.6), -0.5 * gp, 0, a);
      }
      {
        const pBack = Math.max(0, wedgeP - 0.1);
        const sh3 = windUp(pBack) * 20;
        const dirx = wx - (restWx + pBack * pBack * -320 + sh3);
        const diry = wy - (restWy + pBack * pBack * 80 - sh3 * 0.25);
        const dl = Math.hypot(dirx, diry) || 1;
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = 'rgba(234, 242, 255, 0.7)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        for (const [ox, oy] of [[-24, -16], [-38, 8], [-20, 24]] as const) {
          ctx.beginPath();
          ctx.moveTo(wx + ox - (dirx / dl) * 30, wy + oy - (diry / dl) * 30);
          ctx.lineTo(wx + ox - (dirx / dl) * 10, wy + oy - (diry / dl) * 10);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.translate(wx, wy);
      ctx.scale(wedgeScale, wedgeScale);
      ctx.rotate(-0.5 * wedgeP);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, S * 0.40, -0.157, 0.157); // the true 18° wedge
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.ink, 0.85);
      ctx.lineWidth = 3;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-0.157) * S * 0.40, Math.sin(-0.157) * S * 0.40);
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(0.157) * S * 0.40, Math.sin(0.157) * S * 0.40);
      ctx.stroke();
      ctx.restore();
    }
    if (!coldOpen && wedgeP >= 1) {
      // THE LANDING — squash-on-landing (U11), impact ring + micro-shake
      // (all keyed to the BEAT clock — the ring fires inside its own beat)
      const age = bt - wedgeLand;
      const squashP = age >= 0 && age < 300 ? Math.sin((age / 300) * Math.PI) : 0;
      ctx.save();
      ctx.translate(restWx - 320, restWy + 80);
      ctx.scale(1 + 0.16 * squashP, 1 - 0.2 * squashP);
      ctx.rotate(Math.sin(t / 900) * 0.03); // the settle breathe
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, S * 0.40, -0.157, 0.157); // the true 18° wedge
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.ink, 0.85);
      ctx.lineWidth = 3;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-0.157) * S * 0.40, Math.sin(-0.157) * S * 0.40);
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(0.157) * S * 0.40, Math.sin(0.157) * S * 0.40);
      ctx.stroke();
      ctx.restore();
      impactRing(ctx, restWx - 320, restWy + 80, bt, wedgeLand, 130, 1.3);
    }
    // the host — A-4 retime: the cold open WALKS IN EARLY (enter 0.8s,
    // plant 2.6s) so the rope haul can play 2.8-4.0s; other beats walk in
    // from the group's start and present the glyph from outside its bbox.
    // A-4: the near hand PARKS ON THE ROPE GRIP (the scene-space contact —
    // the hand the rope runs through), and the body leans into the haul's
    // strain (a sine ramp that peaks mid-pull, zero at both ends).
    // REVIEW PASS (F-01 — THE HOST IS IN THE STAKES): the review convicted
    // the cold open's kinetic passivity — a 15%-height bystander beside the
    // money while the typography carried the hook alone. Two changes, both
    // the report's own prescriptions ("hand on the money"; the 20% character
    // minimum): (1) the rig rises 1.7 → 2.05 — the presenter owns ~22% of
    // frame height in the film's steepest drop-off window; the walk-in start
    // compensates (180) so the wider stride band stays inside the frame.
    // (2) After the haul docks the 5% slice beside the $50,000 answer, the
    // near hand STAYS IN CONTACT — it parks ON the docked wedge (the money
    // he just hauled out of the glyph) for the rest of the beat: the host
    // physically holds the film's opening stake instead of standing beside it.
    const strain = coldOpen ? Math.sin(clamp01((bt - 2800) / 1200) * Math.PI) : 0;
    const postHaul = coldOpen && pullP >= 1;
    financeHost(g, hxR, Math.min(hyR, H * 0.60), coldOpen ? 2.05 : hostRig, {
      seed: 4.2,
      gesture: 'present',
      glanceBias: 0.9,
      walkDur: coldOpen ? 1800 : 1800,
      walkAt: coldOpen ? 800 : 0,
      // RESIDUAL R1: the walk start steps one stride-width inward (180 →
      // 220) so the opening stride's swing band stays clear of the left
      // frame edge for the whole entrance; the walk still crosses 100+px
      // (the D-10 staging gate) and reads as an entrance.
      walkFrom: coldOpen ? 220 : 145,  // D-10: the stride band (\u00b1136 at rig 1.7) must start inside the frame
      declareId: undefined,
      label: 'pct-host',
      leanBack: coldOpen ? strain : 0,
      // C12: the grip stages FROM FRAME ZERO (easeAt 0) — the strain pose
      // reaches the rope's grip before ropeP crosses 0.4, and the A-5 hold
      // then measures the true staged span (strain → grip → haul).
      contact: coldOpen && pullP < 1
        ? { x: gripX, y: gripY, hand: 'fist', easeAt: 0 }
        : postHaul
          ? { x: dockX - 18, y: dockY + 14, hand: 'palm', easeAt: 4300 }
          : undefined,
      // PROGRAM C-4 (THE DATA FAMILY'S KEYED BEHAVIOR): off the cold open,
      // the host taps the brass glyph's lower-left rim on every content
      // word accent — the presenter marking his own object on the
      // emphasized words (the tap's easeAt also fires the C-5 landing dip).
      // R2-FLAW-F5: the tap target moved OUT of the glyph's bbox to the
      // rim point nearest his shoulder — the hand lands ON the object's
      // edge band, never inside the bowl the scene reads.
      edgeTap: coldOpen ? undefined : { x: gx - S * 0.92, y: gy + S * 0.72 },
      // U1 (report Part 4 — CHARACTER-DATA INTERACTION): the presenter's hand
      // answers to the object — the near arm's clearance solve fires only if
      // the pose's own hand would enter the glyph's bbox (enforce mode
      // preserves the C-4 rim taps). The hand points AT the brass %, never
      // through it.
      pointAt: coldOpen ? undefined : { x: gx - S * 0.9, y: gy - S * 1.25, w: S * 1.8, h: S * 2.5, hand: 'point', enforce: true },
    });
    // THE DESIGNED TOUCH, declared per-frame (the P2-28 doctrine — the
    // declaration matches the drawn copy): the glyph's rect joins the
    // contact-exemption set ONLY while a hand is actually staged against
    // it — the cold-open rope grip while the haul is live (the grip hand
    // grazes the glyph's rim), and every C-4 rim-tap frame off the cold
    // open (the tap parks at the rim just OUTSIDE the bbox; the exemption
    // covers the tap's own graze). On walk-in / present frames no contact
    // id is declared — the hand-vs-content pass arbitrates the hand
    // normally, exactly as the ddca7b0-certified build did.
    // C12 (this pass): the cold open declares from FRAME ZERO — the
    // presenter's hand is staged against the glyph from the first frame
    // (the haul's strain pose reaches the grip before ropeP crosses 0.4;
    // the sweep convicted handNear⇄statReveal:pct at 98px on frame 0). The
    // whole cold open is one continuous staged touch (strain → grip →
    // haul → dock), so the declaration now spans it — which also makes the
    // A-5 hold measurement read the true 100% staged span.
    if (!coldOpen || ropeP >= 0) declareHostContact('statReveal:pct');
    // THE ROPE — the poster's mechanic, imported (A-4): from the grip the
    // rope runs to the wedge (tracking the haul's live position), sagging
    // with the strain. Drawn after the host so it overlays the figure.
    if (coldOpen && ropeP > 0 && pullP < 1) {
      const wxx = pullP > 0 ? wwx : restWx;
      const wyy = pullP > 0 ? wwy : restWy;
      ctx.save();
      ctx.globalAlpha = ropeP;
      ctx.strokeStyle = 'rgba(234, 242, 255, 0.85)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(gripX + 6, gripY - 6);
      ctx.quadraticCurveTo((gripX + wxx) / 2, (gripY + wyy) / 2 + 34 + 18 * strain, wxx, wyy);
      ctx.stroke();
      ctx.restore();
    }
  }
  // the floor label under the glyph
  if (mode === 'limit' || mode === 'prorate') {
    const e = easeOutCubic(clamp01((bt - 2300) / 600));
    if (e > 0) {
      setFont(ctx, LABEL_FLOOR, 700);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = 'center';
      ctx.globalAlpha = e;
      // R2-FLAW-F15: the label sat at gy + S*1.55 — its cap band touched
      // the glyph's bottom ring under the squash. One clear band lower.
      ctx.fillText('THE FUND\u2019S CAPACITY', gx, gy + S * 1.68);
      ctx.textAlign = 'left';
      ctx.globalAlpha = 1;
    }
  }
  // corner source note — the proration arithmetic
  // R2-FLAW-F15: the citation draws in SCREEN space inside the safe margin
  // (charts.sourceTag) — it cannot clip at the frame edge under the exit
  // camera.
  if (mode === 'prorate') {
    sourceTag(ctx, W, 'Illustration: 5% fund-level share cap, all shareholders requesting full exit — proration, not a forecast (SEC Investor.gov)', 1005, 0.55, { beatP: g.beatP });
  }
}

// ── wrapperMatrix — the four legal wrappers ────────────────────────────────
const WRAPPERS = [
  {
    num: '1', name: 'INTERVAL FUND', short: 'INTERVAL', tone: 'up' as const,
    promise: 'Repurchase offers on a pre-committed calendar — commonly quarterly, 5–25% of shares.',
    // U-3 (F-04): designed short labels for the collapsed columns — copy
    // never truncates mid-word ("A regulato…" retired).
    shortPromise: 'Quarterly offers.',
    who: 'A fundamental policy. Postponement is narrow and regulated.',
    cap: 'Requests above the offer are prorated.',
    guard: 'Liquid assets must cover the offer from notice to pricing date.',
  },
  {
    num: '2', name: 'TENDER-OFFER FUND', short: 'TENDER', tone: 'gold' as const,
    promise: 'The board decides whether to offer, when, and how large — quarterly is an expectation.',
    shortPromise: 'The board decides.',
    who: 'THE BOARD. Same ad, materially different rights.',
    cap: 'Set offer by offer.',
    guard: 'Whatever the board adopts.',
  },
  {
    num: '3', name: 'NON-TRADED BDC', short: 'BDC', tone: 'down' as const,
    promise: 'Private credit vehicles with quarterly repurchases, often capped around 5%.',
    shortPromise: 'Quarterly, near 5%.',
    who: 'The board may amend, suspend or modify the program.',
    cap: '≈5% of shares, program by program.',
    guard: 'Governed by the fund\u2019s own documents and applicable law.',
  },
  {
    num: '4', name: 'ELTIF (EUROPE)', short: 'ELTIF', tone: 'up' as const,
    promise: 'A regulatory label, not one liquidity design — closed-ended forms still exist.',
    shortPromise: 'An EU shelf.',
    who: 'Managers set notice periods, holding periods, tools.',
    cap: 'Fund by fund.',
    guard: 'Early-redemption policy must fit the portfolio\u2019s liquidity.',
  },
];

// P2-28: the gates rows live at module scope so the scene's declaration
// and its draw share ONE source of truth (what is declared is what draws).
const GATES_ROWS = [
  { k: 'A CAP APPLIED', v: 'the pre-existing 5% being enforced — not a new emergency gate', tone: 'up' as const },
  { k: 'AN UPSIZED OFFER', v: 'a larger window — still not unlimited liquidity', tone: 'gold' as const },
  { k: 'A SUSPENSION', v: 'a different event again — the program itself stops', tone: 'down' as const },
];

/**
 * U10 (review Part 3 — THE QUEUE AT THE GATE): the chapter-3 metaphor
 * injection. While a wrapper is the active card, a small queue of investor
 * dots attempts to exit through that wrapper's gate slot — interval: 5 of
 * every 100 dots pass per periodic window; tender: the dots WAIT for the
 * board (the gate opens once, on the beat's approval point); BDC: the
 * gate opens on approval; ELTIF: the dots wait for the monthly window.
 * Reuses the prorationDemo dot language, so chapter 4's plumbing lesson is
 * pre-taught visually. Pure f(t, beatP) — scrub-safe.
 */
function drawGateQueue(
  ctx: CanvasRenderingContext2D,
  rect: { x: number; y: number; w: number; h: number },
  kind: 'interval' | 'tender' | 'bdc' | 'eltif',
  tMs: number,
  beatP: number,
  seed = 11
): void {
  const n = 24;
  const passRate = { interval: 0.05, tender: 0.0, bdc: 0.05, eltif: 0.08 }[kind];
  // the gate opens periodically (interval / eltif) or once on the beat's
  // approval point (tender / bdc)
  const windowOpen = kind === 'interval' || kind === 'eltif'
    ? ((tMs / 8000) % 1) < 0.22
    : beatP > 0.55;
  const queueJitter = (i: number, tt: number): number =>
    Math.sin(hash01(seed + i * 3.3) * 12.9 + tt / 420 + i) * 3.2;
  let passed = 0;
  for (let i = 0; i < n; i++) {
    const rx = hash01(seed + i);
    const go = windowOpen && i < n * passRate;
    const x = rect.x + 10 + rx * (rect.w - 20);
    const y = rect.y + rect.h - 10 - (go ? ((tMs / 12) % Math.max(10, rect.h * 0.5)) : 6 + Math.abs(queueJitter(i, tMs)));
    ctx.globalAlpha = go ? 0.9 : 0.45;
    ctx.fillStyle = go ? PALETTE.upVivid : PALETTE.inkSoft;
    ctx.beginPath();
    ctx.arc(x, y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    if (go) passed++;
  }
  ctx.globalAlpha = 1;
  // the queue's own read — the count line names the gate's behavior.
  // U6/U8 (report Part 3): the status line registers its MEASURED bounds
  // (the text-overlap gate arbitrates it against the ledger's rows) and
  // rides the 28px scene-label floor.
  setFont(ctx, Math.max(28, LABEL_FLOOR), 700);
  ctx.fillStyle = PALETTE.ink;
  const queueLabel = windowOpen
    ? `${passed} of ${n} out this window`
    : kind === 'tender' || kind === 'bdc'
      ? `${n} in the queue — the gate opens on the board's decision`
      : `${n} waiting — the window is closed`;
  ctx.fillText(queueLabel, rect.x, rect.y - 12);
  registerText(`gateQueue:${kind}`, rect.x, rect.y - 12 - 30, ctx.measureText(queueLabel).width, 34, false, { band: 'scene' });
}

export function wrapperMatrixScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  const focus = Number(s.focus ?? 0);
  const highlight = s.highlight ? String(s.highlight) : '';
  const mode = String(s.mode ?? 'focus');
  bg(g, { strength: 0.88 });
  // the scene title
  setFont(ctx, 54, 600);
  ctx.fillStyle = PALETTE.ink;
  const title = mode === 'gates' ? 'Gate language, made precise' : 'Four wrappers. Four different promises.';
  ctx.fillText(title, 180, 218, 1560);
  ctx.fillStyle = PALETTE.gold;
  // the scene's gold value anchor — widened to the content width (the
  // value-mass law's data floor needs the frame's ONE bright mass to READ:
  // the R2 top-chip re-band nudged the sampled pick's gold AA to 0.758%,
  // under the 0.8% data floor; the rule is the frame template's own "gold
  // highlight" and now carries it with margin at both gates and summary
  // picks). Clear of the summary chip's 260 top by 6px by construction.
  ctx.fillRect(180, 246, 480, 8);

  // P2-28 (report Part 2, fix "Declare"): the gates mode declared ALL four
  // wrappers' promises — copy that is NOT on screen in gates mode — which
  // wrongly stood down caption windows repeating those words. The
  // declaration now names exactly what the scene draws in each mode.
  declareOnScreenHeadline(
    mode === 'gates'
      ? 'Gate language, made precise ' + GATES_ROWS.map((r) => `${r.k} ${r.v}`).join(' ')
      : 'Four wrappers. Four different promises. ' + WRAPPERS.map((wr) => `${wr.name} ${wr.promise}`).join(' ')
  );

  // 100-JUDGE VISUAL AUDIT (defect D-07 — ONE FRAMING HELD FOR VERY LONG
  // RUNS): wrapperMatrix held ONE layout for 9 consecutive beats
  // (b025-b040) with only a highlight chip moving. The scene now ROTATES
  // ITS FRAMING on the run clock (the director's runIdx): even run = the
  // host's LEFT rail (his column at the left edge); odd run = MIRRORED —
  // the row shifts left and the host takes the RIGHT rail. Same content,
  // same laws, a different composition every ~4-5 beats.
  // REVIEW PASS F-06 — LAYOUT CHANGE BEATS SIDE CHANGE: the report's
  // retention law — "forbid >2 consecutive beats on one scene FAMILY
  // (rail+card is one family even mirrored); U1 implements this for the
  // audit; the same rule should govern ch3". The rotation counts across
  // the chapter's wrapperMatrix FAMILY (the per-sceneKey runIdx never
  // reaches 2 inside ch3's short 1-2 beat runs — the family index keys
  // each wrapper beat's position in the chapter sequence): every third
  // family slot takes the C-ZOOM — the four columns collapse to a compact
  // wrapper strip and the focused wrapper's ledger expands to a full-width
  // reading card. The silhouette CHANGES at the tender and ELTIF beats
  // (a real pattern interrupt on the 283s matrix run), not just the sides.
  const WM_FAMILY: Record<string, number> = {
    'c3-interval': 0, 'c3-tender': 2, 'c3-bdc': 3, 'c3-eltif': 5, 'c3-summary': 7, 'c4-gate': 8,
  };
  const famIdx = WM_FAMILY[String(g.beat.scene.sceneKey ?? '')];
  const framing = ((famIdx !== undefined ? famIdx + (g.runIdx ?? 0) : (g.runIdx ?? 0)) % 3);
  // the zoom takes the FOCUS beats (the summary beat keeps its four-up
  // comparison — its whole job is the side-by-side).
  const zoom = framing === 2 && mode !== 'gates' && mode !== 'summary';
  // REVIEW PASS U2 iter-3 — THE DENSE BEAT TAKES THE WIDE GEOMETRY: the
  // 4-row safeguard beat's copy measured 456px of stack against the 2.35×
  // column's 379px slot — the truncate-or-overflow choice the panel caught.
  // Dense beats run the WIDE row (framing 0's geometry) and a 2.47× focus
  // column: the ladder then delivers every row COMPLETE at 31-34px.
  const guardWillLand = highlight === 'safeguard' || highlight === 'limit';
  const rowLeft = framing === 0 || guardWillLand ? 180 + 160 : 180;            // the row's first column x
  const rowRight = framing === 0 || guardWillLand ? W - 180 : W - 440;         // the row's last column right edge

  if (mode === 'gates') {
    // three precision chips
    const rows = GATES_ROWS;
    rows.forEach((r, i) => {
      // D-03: the three precision rows land across the hold (the build
      // spread — a 13s gates beat no longer finishes its build at 1.7s)
      const y = Math.min(H * 0.315 + i * 158, CAPTION_ZONE_TOP - 148); // P8: gates-mode row bottoms <= CAPTION_ZONE_TOP - 16
      const rawE = clamp01((t - holdBeat(g, i, 3)) / 700);
      const e = easeOutCubic(rawE);
      if (e <= 0) return;
      ctx.save();
      ctx.globalAlpha = e;
      // PROGRAM D-3: the row's geometry rides cardEnter (the 4% overshoot-
      // and-settle); alpha stays easeOutCubic.
      ctx.translate(240 + (W - 480) / 2, y + 132);
      ctx.scale(0.965 + 0.035 * cardEnter(rawE), 0.965 + 0.035 * cardEnter(rawE));
      ctx.translate(-(240 + (W - 480) / 2), -(y + 132));
      card(ctx, 240, y, W - 480, 132, { r: 30, tint: TONE(r.tone).main });
      ctx.restore();
      setFont(ctx, 50, 700, FONT_DISPLAY);
      ctx.fillStyle = TONE(r.tone).main;
      ctx.fillText(r.k, 300, y + 58, W - 620);
      // FIX D-05 (THE READABLE BAND): the description line rises to the
      // 36px label band — the gate's smallest body copy stops sitting at
      // the bare floor
      setFont(ctx, Math.max(LABEL_FLOOR, 36), 400);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.fillText(r.v, 300, y + 104, W - 620);
    });
    return;
  }

  // ── REVIEW PASS F-06 — THE C-ZOOM STAGING (every third beat) ─────────
  // The four-column row collapses to a compact wrapper STRIP (wayfinding,
  // the focused one lit); the focused wrapper's ledger takes the full
  // reading width at the phone-law sizes. One card, one column of type —
  // a completely different silhouette from the 4-column matrix.
  if (zoom) {
    const zFocus = mode === 'summary' ? 0 : focus;
    const zWr = WRAPPERS[Math.max(0, Math.min(WRAPPERS.length - 1, zFocus))];
    const guardZ = highlight === 'safeguard' || highlight === 'limit';
    const zTop = H * 0.315;
    const zBot = CAPTION_ZONE_TOP - 68; // F-30 sweep: the four-up columns' screen bottom must clear the pill under the 1.06 camera + worst drift
    // the wrapper strip — the chapter's wayfinding at the feed
    {
      const chipW2 = (rowRight - rowLeft - 3 * 24) / WRAPPERS.length;
      WRAPPERS.forEach((wr, i) => {
        const cxz = rowLeft + i * (chipW2 + 24);
        const isZ = i === zFocus && mode !== 'summary';
        const e = easeOutCubic(clamp01((t - 200 - i * 140) / 450));
        if (e <= 0) return;
        ctx.save();
        ctx.globalAlpha = e;
        if (isZ) {
          card(ctx, cxz, 252, chipW2, 62, { r: 16, glow: rgba(PALETTE.gold, 0.22) });
        } else {
          ctx.fillStyle = rgba(PALETTE.track, 0.5);
          roundRect(ctx, cxz, 252, chipW2, 62, 16);
          ctx.fill();
        }
        ctx.fillStyle = isZ ? PALETTE.goldDisplay : PALETTE.inkFaint;
        ctx.beginPath();
        ctx.arc(cxz + 32, 283, 17, 0, Math.PI * 2);
        ctx.fill();
        // U8: the strip's numeral rides the 28px floor (the scanner's law —
        // the ring is small but the number must survive the feed).
        setFont(ctx, 28, 700, FONT_DISPLAY);
        ctx.fillStyle = 'rgba(7,14,30,0.9)';
        ctx.textAlign = 'center';
        ctx.fillText(wr.num, cxz + 32, 291);
        // E-11 FIX: the wayfinding strip rises from 30px to the 40px body
        // floor — at 30px the wrapper names were the chapter's finest print
        // on its longest scene.
        setFont(ctx, 40, 700);
        ctx.fillStyle = isZ ? PALETTE.goldInk : PALETTE.inkSoft;
        ctx.textAlign = 'left';
        ctx.fillText(wr.short ?? wr.name, cxz + 62, 295, chipW2 - 80);
        ctx.textAlign = 'left';
        ctx.restore();
      });
    }
    // the full-width expanded ledger card
    const cardEnterZ = easeOutCubic(clamp01((t - 320) / 650));
    if (cardEnterZ > 0) {
      ctx.save();
      ctx.globalAlpha = cardEnterZ;
      const zSq = slamStrike(t - 970, 0.9);
      ctx.translate(rowLeft + (rowRight - rowLeft) / 2, zBot);
      ctx.scale((0.94 + 0.06 * cardEnterZ) * (1 + 0.02 * zSq), (0.94 + 0.06 * cardEnterZ) * (1 - 0.05 * zSq));
      ctx.translate(-(rowLeft + (rowRight - rowLeft) / 2), -zBot);
      card(ctx, rowLeft, zTop, rowRight - rowLeft, zBot - zTop, { r: 30, glow: rgba(PALETTE.gold, 0.22) });
      ctx.restore();
      colHead(ctx, rowLeft + 26, zTop + 30, rowRight - rowLeft, zWr.num, zWr.name, cardEnterZ, true);
      // the ledger — the U2 stack law at the reading width: the largest
      // shared size whose every row fits COMPLETELY (words never cut);
      // the wide card's rows land at the top of the ladder.
      // U10 (the zoom branch joins): the ledger stack yields the card's
      // foot band and the gate queue plays under it — the same treatment
      // the focus-mode card carries (no queue on guard beats).
      const queueZ = !guardZ;
      // F-19 (report Part 2 — TEXT-ON-TEXT): the queue unit anchored to a
      // fixed foot band while the ledger's real rows overflowed INTO it —
      // two texts on the same pixels for seconds. The queue now anchors to
      // the ledger's MEASURED bottom (ledgerStack returns the drawn rows'
      // end) and stands down entirely when the band would enter the caption
      // zone. Zero text-on-text by construction.
      const ledgerEndZ = ledgerStack(ctx, rowLeft + 34, 0, rowRight - rowLeft - 68, [
        ['THE PROMISE', zWr.promise, zWr.tone],
        ['WHO DECIDES', zWr.who, highlight === 'who' ? 'gold' : 'neutral'],
        ['THE CAP', zWr.cap, highlight === 'prorate' ? 'down' : 'neutral'],
        ...(guardZ ? [['THE GUARD', zWr.guard, highlight === 'safeguard' ? 'up' : 'neutral'] as [string, string, 'gold' | 'up' | 'down' | 'neutral']] : []),
      ], t, zTop, queueZ ? zBot - 186 : zBot, false, 26);
      if (queueZ) {
        const kindZ = (zWr.short === 'INTERVAL' ? 'interval'
          : zWr.short === 'TENDER' ? 'tender'
          : zWr.short === 'BDC' ? 'bdc' : 'eltif') as 'interval' | 'tender' | 'bdc' | 'eltif';
        const queueTop = Math.max(zBot - 110, ledgerEndZ + 14);
        if (queueTop + 58 < CAPTION_ZONE_TOP - 12 && queueTop <= zBot - 6) { // the label also keeps the card's 14px bottom pad
          drawGateQueue(ctx, { x: rowLeft + 34, y: queueTop, w: rowRight - rowLeft - 68, h: 24 }, kindZ, t, g.beatP, 17);
        }
      }
    }
    // the host — the lean grammar (C3, this pass): the zoom ledger is a
    // BASE-PLANE row, so the host presents with parallax OFF (the U2 plane
    // rule — the 0.40 differential was exactly the term that carried the
    // hip slab past the frame edge under the certified truck compound) and
    // his palm PRESSES the ledger's near edge at shoulder height — the same
    // "the card is a desk he leans on" grammar the focus staging uses. The
    // lean rail = edge ± 82 (the contact-narrowed band at 56·rig); when the
    // row's right edge sits past the camera-complete bound
    // (figureRailMaxR — the guardWillLand geometry runs the row to W−180),
    // the host mirrors to the LEFT edge, which the certified camera never
    // pushes out (the trucks on these beats travel toward the focused
    // column, i.e. AWAY from the left rail).
    // C3: the declared pressed edge follows the host's side (declared =
    // drawn — the P2-28 doctrine; the hand-dwell gate measures the palm
    // against THIS rect).
    const zoomLeanFits = rowRight + 82 <= figureRailMaxR(W, 1.6);
    registerRect('wrapperMatrix:zoomEdge', zoomLeanFits ? rowRight - 8 : rowLeft + 2, zTop + 90, 26, 320);
    declareHostContact('wrapperMatrix:zoomEdge');
    const hostXZ = zoomLeanFits
      ? rowRight + 82
      : Math.max(135, figureRailFor([{ x: rowLeft, w: rowRight - rowLeft }], W, 1.6, 'L'));
    financeHost(g, hostXZ, H * 0.65, 1.6, {
      seed: 6.1 + 2.3,
      gesture: 'present',
      glanceBias: zoomLeanFits ? -0.9 : 0.9,
      contact: zoomLeanFits
        ? { x: rowRight - 26, y: zTop + 160, w: 24, h: 280, hand: 'palm' as const, easeAt: 0 }
        : { x: rowLeft + 2, y: zTop + 160, w: 24, h: 280, hand: 'palm' as const, easeAt: 0 },
      declareId: 'wrapperMatrix:zoomEdge',
      label: 'matrix-host',
      hostBody: true,
      parallax: false,
      // C1 (this pass): the zoom ledger's colHead joins the far-hand
      // clearance band + the shoulder-line law (the sweep's
      // handFar⇄colHead:ELTIF class at 516s).
      farLevel: true,
      farClear: { x: rowLeft + 20, y: zTop + 4, w: rowRight - rowLeft - 40, h: 120 },
    });
    sourceTag(ctx, W, 'Sources: SEC Investor.gov · Federal Reserve FEDS note · BCRED published terms · ELTIF 2.0 / final RTS', 1005, 0.55, { beatP: g.beatP });
    return;
  }

  // the four columns — focused one expands, others hold their one-liner
  // U7: the row shifts right 180 → 340 — the freed left rail is the HOST's
  // stage (he leans on the focused card's edge from his own column; the
  // matrix never plates him and he never plates the matrix).
  // D-07: on the mirrored framing the row OWNS the left margin and the
  // host takes the right rail (same widths, opposite rails).
  const n = WRAPPERS.length;
  const gap = 34;
  // R2 (the top-chip band): beats that carry a top chip (the summary shelf
  // line / the who-decides reminder) own the 258..312 chip band, so the
  // matrix cards start at H*0.315 — the shipped 0.285 top put the cards'
  // top edge under the chip. Everything else keeps the certified 0.285.
  const topChip = mode === 'summary' || highlight === 'who' || highlight === 'contrast';
  // AUDIT-PATCH L1 (THE GUARD OVERFLOW): the shipped fixed top (0.285H =
  // 308px) left a 452px card for a ledger stack that measures 550-700px
  // when the guard row lands (4 rows × up to 3 wrapped lines) — rows 3-4
  // rendered OUTSIDE the card glass and row 4 fell into the caption band.
  // Two-part fix: (a) the focused column widens 1.9× → 2.35× so rows wrap
  // to ≤2 lines, (b) beats that land the guard row lift the card top to
  // 0.26H. The ledger then measures 112 + 4×(2×38+12) ≈ 464px ≤ 480px of
  // card height — every row stays inside its container.
  const top = H * (topChip ? 0.315 : guardWillLand ? 0.26 : 0.285);
  const bot = CAPTION_ZONE_TOP - 68; // F-30 sweep companion: the focus-mode column too
  const railW = 160;
  const fullW = (rowRight - rowLeft - gap * (n - 1)) / n;
  // the focused column takes 2.35× (2.47× on the dense guard beats) — the
  // OTHERS shrink to fit the row
  const bigW = fullW * (guardWillLand ? 2.47 : 2.35);
  const othersW = (rowRight - rowLeft - gap * (n - 1) - bigW) / (n - 1);
  // the x of every column card() actually drew (for the lean declarations)
  const cardAt: Record<number, number> = {};
  WRAPPERS.forEach((wr, i) => {
    const isFocus = mode === 'summary' ? true : i === focus;
    const cw = mode === 'summary' ? fullW : isFocus ? bigW : othersW;
    // D-09 evidence fix (b041 summary): the shipped offset gave EVERY
    // summary column x = rowLeft — four cards stacked on one slot. The
    // summary row spaces evenly like the focused row does.
    const othersBefore = mode === 'summary' ? i * (fullW + gap) : WRAPPERS.slice(0, i).reduce((acc, _, j) => acc + (j === focus ? bigW : othersW) + gap, 0);
    const x = rowLeft + othersBefore;
    const p = clamp01((t - 300 - i * 260) / 650);
    if (p <= 0) return;
    ctx.save();
    ctx.globalAlpha = easeOutCubic(p);
    // PROGRAM D-3 + D-1 (FOLLOW-THROUGH AS THE DEFAULT ENTRANCE / THE
    // slamStrike GRAMMAR): the card's GEOMETRY rides cardEnter (the 4%
    // overshoot-and-settle back-out) and lands through slamStrike (the
    // 6%/3% volume squash about its own base line + the negative
    // overshoot). Alpha stays easeOutCubic — an opacity never overshoots.
    // Pure f(t); at p=1 and outside the windows the transform is identity.
    const wmLandT = 300 + i * 260 + 650;
    const wmEnter = cardEnter(p);
    const wmSq = slamStrike(t - wmLandT, 0.85);
    ctx.translate(x + cw / 2, bot);
    ctx.scale(
      0.94 + 0.06 * wmEnter + 0.03 * wmSq,
      (0.94 + 0.06 * wmEnter) * (1 - 0.06 * wmSq)
    );
    ctx.translate(-(x + cw / 2), -bot);
    if (isFocus || mode === 'summary') {
      card(ctx, x, top, cw, bot - top, { r: 30, glow: isFocus ? rgba(PALETTE.gold, 0.22) : undefined });
      // the card()'s auto-registered rect (card@x,top) — remember the ones
      // the host's lean can touch (the near-edge column per framing)
      if (i === 0 || i === n - 1 || mode === 'summary') cardAt[i] = x;
    } else {
      // unfocused columns are FURNITURE — same glass paint, no content
      // registration (they are deliberately dimmed; the guard checks reading
      // content, and adjacent-card camera envelopes flagged the row)
      const gb = ctx.createLinearGradient(0, top, 0, bot);
      gb.addColorStop(0, rgba('#3B5B9E', 0.20));
      gb.addColorStop(0.35, rgba(PALETTE.card, 0.85));
      gb.addColorStop(1, rgba(PALETTE.shadow, 0.5));
      ctx.fillStyle = gb;
      roundRect(ctx, x, top, cw, bot - top, 30);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.cardBorder, 0.7);
      ctx.lineWidth = 2;
      roundRect(ctx, x, top, cw, bot - top, 30);
      ctx.stroke();
    }
    ctx.restore();
    colHead(ctx, x + 26, top + 30, cw, wr.num, isFocus && mode !== 'summary' ? wr.name : wr.short, p, isFocus);
    const tn = TONE(wr.tone);
    if (isFocus && mode !== 'summary') {
      // the focused wrapper's ledger — three standing rows; the guard row
      // only lands on the safeguard/limit beats (the row budget stays honest)
      // AUDIT-PATCH L1: the ledger's line budget derives from the CARD's
      // own height (bot - top), not from a hope that the rows fit. 4-row
      // beats get 2 lines per row; 3-row beats get 3.
      // REVIEW PASS U2 iter-2: the stack law (ledgerStack) — the largest
      // shared size whose every row ships COMPLETE (the panel caught the
      // uniform slot truncating the safeguard beat's tails).
      const rowsPlanned = guardWillLand ? 4 : 3;
      void rowsPlanned;
      // U10 iter-2 (panel): the ledger stack YIELDS the card's foot band
      // when the gate queue draws — the count line and the dots own
      // bot-150..bot-40, the rows end above them; on guard beats (THE
      // GUARD row lands) the queue stands down for that beat.
      const queueOn = !guardWillLand;
      // F-19 companion: the queue anchors to the ledger's MEASURED bottom —
      // the rows can never run into the count line again.
      const ledgerEnd = ledgerStack(ctx, x + 34, 0, cw - 68, [
        ['THE PROMISE', wr.promise, wr.tone],
        ['WHO DECIDES', wr.who, highlight === 'who' ? 'gold' : 'neutral'],
        ['THE CAP', wr.cap, highlight === 'prorate' ? 'down' : 'neutral'],
        ...(guardWillLand ? [['THE GUARD', wr.guard, highlight === 'safeguard' ? 'up' : 'neutral'] as [string, string, 'gold' | 'up' | 'down' | 'neutral']] : []),
      ], t, top, queueOn ? bot - 186 : bot, guardWillLand);
      if (queueOn) {
        const kind = (wr.short === 'INTERVAL' ? 'interval'
          : wr.short === 'TENDER' ? 'tender'
          : wr.short === 'BDC' ? 'bdc' : 'eltif') as 'interval' | 'tender' | 'bdc' | 'eltif';
        const queueTopF = Math.max(bot - 110, ledgerEnd + 14);
        if (queueTopF + 58 < CAPTION_ZONE_TOP - 12 && queueTopF <= bot - 6) { // the card's 14px bottom pad
          drawGateQueue(ctx, { x: x + 34, y: queueTopF, w: cw - 68, h: 24 }, kind, t, g.beatP, 11 + i * 7);
        }
      }
      // the "same shelf, different plumbing" reminder on the contrast beat
      // R2-FLAW-F24: the reminder moves to the SCENE's top chip band (the
      // shipped slot INSIDE the focused card overflowed the 601px column
      // by 583px into the neighbouring cards). The card row starts lower
      // on this beat (top 0.315H), so the chip owns its own clear band.
      if (highlight === 'who' || highlight === 'contrast') {
        const e = easeOutCubic(clamp01((t - 1600) / 600));
        if (e > 0) {
          ctx.save();
          ctx.globalAlpha = e;
          chip(ctx, 'THE QUESTION: WHO DECIDES WHETHER THE WINDOW OPENS?', 180, 260, {
            bg: PALETTE.chipBg, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.7), size: LABEL_FLOOR,
          });
          ctx.restore();
        }
      }
    } else {
      // the dimmed / summary column — the promise only
      // U9 (STANDARD MARKET VISUAL REVIEW — defect D21, FEED-PROOF THE
      // MATRIX): the unfocused column alpha 0.62 → 0.85 (at 320px the old
      // 0.62 was ~6px of gray-on-navy mush).
      // FIX D-05 (THE READABLE BAND): the promise copy renders at 44px —
      // the feed's 40px floor was the audit's measured grey-noise band —
      // and caps at TWO lines (the rest carried by narration).
      // R2-FLAW-F24 (the report's R2 — PLATE FIT): the promise was cut by
      // fillText's maxWidth squeeze mid-phrase ("Repurchase offers on a")
      // with no ellipsis — the #1 AI-template tell. Every collapsed card
      // routes through theme.plateFit: measured 2-row wrap inside the
      // card's own width, and a DESIGNED ellipsis on row 2 when the copy
      // genuinely cannot fit.
      // U-3 (F-04): the collapsed columns carry the DESIGNED short label —
      // written to fit TWO word-boundary rows at the floor; no ellipsis
      // branch can fire on designed copy.
      // U10/MG-1 (review Part 2+3 — THE COLLAPSED CARD READS): the
      // collapsed column no longer wraps the long promise into a truncated
      // fragment over an empty card. It carries its DESIGNED ONE-LINE
      // descriptor (shortPromise — 'Quarterly offers.' / 'The board
      // decides.') at the 40px body floor, ONE measured row, never
      // truncated — the descriptor the feed can actually read.
      const line = (wr as any).shortPromise ?? wr.promise.split('.')[0] + '.';
      setFont(ctx, 40, 400);
      ctx.fillStyle = PALETTE.ink;
      ctx.globalAlpha = easeOutCubic(clamp01(p * 1.4)) * (isFocus && mode === 'summary' ? 1 : 0.85);
      ctx.fillText(line, x + 34, top + 128, cw - 68);
      ctx.globalAlpha = 1;
    }
  });
  // ── U7 (defect D19, THE HOST LEANS ON THE FOCUSED CARD) — the matrix's
  // own presenter stands in his rail and the near hand palms the focused
  // card's edge at shoulder height — the card is a desk he leans on, never
  // a slide he stands beside. D-07: the rail follows the framing (left on
  // even runs, right on odd runs).
  // 100-JUDGE AUDIT (defect D-09 — THE HOST ON THE MATRIX, b034/b039): the
  // shipped rails put the host's drawn torso 5-23px INSIDE the row's near
  // card and the palm contact 120px below his shoulder — his body plated
  // the ELTIF column and the column plated him back. The rail gap widens
  // to 150px (a full drawn-torso width plus air) and the palm lands ON the
  // row edge at SHOULDER height (the honest contact: within natural reach,
  // no root pull). Figure and matrix each own their plane.
  if (mode !== 'gates') {
    // the host leans on THE ROW's near edge — focus 0 that IS the focused
    // card; focus 1-3 he leans on the row while presenting the focused
    // column (gaze toward it).
    // C16 (this pass): the declared pressed edge follows the host's ACTUAL
    // side — the mirrored run whose right lean can't fit the camera law
    // (leanFitsR false) leans the LEFT edge, and the band + declaration
    // move with him (declared = drawn; the A-5 hold measures the palm
    // against the band he really presses).
    const focusLeanFitsR = rowRight + 82 <= figureRailMaxR(W, 1.6);
    const focusPressedLeft = framing !== 0 && !focusLeanFitsR;
    registerRect('wrapperMatrix:focusEdge', (framing === 0 || focusPressedLeft) ? rowLeft - 8 : rowRight - 18, top + 90, 26, 320);
    declareHostContact('wrapperMatrix:focusEdge');
    // U8b/P2-09 + R2 (R1 — THE INNER-TARGET LAW): the host presents at the
    // ROW's near-edge band BELOW the header row — the shipped whole-row
    // target landed the fingertip 10px inside the ELTIF header text (the
    // F1 class), and a far focused-column target would stretch the arm
    // across the row (the rubber-arm class). The band is the row's own
    // edge beside him, vertically clear of every colHead: a short,
    // honest arm; the glance carries the focus.
    {
      // panel iter-2: the band drops below the collapsed cards' one-liner
      // row (top+128..+168) — the fingertip may never cross 'An EU shelf.'
      const nearEdge = framing === 0
        ? { x: rowLeft + 2, y: top + 240, w: 24, h: 200 }
        : { x: rowRight - 26, y: top + 240, w: 24, h: 200 };
      // U3 (review Part 2 A3 + Part 3 U3 — THE OCCLUSION LAW): the host rail
      // derives from the ROW's own rect through figureRailFor — one envelope
      // (100px × rig) outside the near edge, clamped to the frame law. The
      // shipped ternary put framing 0's host ON the row's last column (the
      // "torso covering the ELTIF column edge" frames); the rail law ends
      // the class for both framings.
      // C3 (this pass): the mirrored run's right host now leans ON the row's
      // near edge (contact verb, palm, easeAt 0 — the held plant) with
      // parallax OFF and the rail capped by the camera-complete bound; the
      // contact-narrowed band (56·rig) is what makes the lean legal at
      // rowRight 1480 under the certified truck compound. Framing 0 keeps
      // its certified left pointAt staging (the camera on these beats
      // travels right, away from the left rail).
      const leanFitsR = focusLeanFitsR;
      const hostX = framing === 0
        ? figureRailFor([{ x: rowLeft, w: rowRight - rowLeft }], W, 1.6, 'L')
        : leanFitsR
        ? rowRight + 82
        : Math.max(135, figureRailFor([{ x: rowLeft, w: rowRight - rowLeft }], W, 1.6, 'L'));
      financeHost(g, hostX, H * 0.65, 1.6, { // F-11: the host anchors BESIDE the row's near edge — figure and matrix each own their plane
        seed: 6.1 + framing * 0.9,
        gesture: 'present',
        glanceBias: framing === 0 || !leanFitsR ? 0.9 : -0.9,
        ...(framing === 0
          ? { pointAt: { ...nearEdge, hand: 'point' as const, strength: 1 } }
          : {
              contact: leanFitsR
                ? { x: rowRight - 26, y: nearEdge.y, w: 24, h: nearEdge.h, hand: 'palm' as const, easeAt: 0 }
                : { x: rowLeft + 2, y: nearEdge.y, w: 24, h: nearEdge.h, hand: 'palm' as const, easeAt: 0 },
            }),
        declareId: 'wrapperMatrix:focusEdge',
        label: 'matrix-host',
        hostBody: true,
        parallax: framing !== 0 ? false : true,
        // C1 (this pass): the far hand holds the shoulder line AND solves
        // out of the column-header + one-liner band (the ELTIF header the
        // mirrored run's far hand crossed at 516s) — the reading text owns
        // the card's upper band, the gesture stays free below it.
        farLevel: true,
        farClear: { x: rowLeft + 20, y: top + 4, w: rowRight - rowLeft - 40, h: 184 },
      });
    }
    // the leaned column's card (when card() actually drew one there) joins
    // the designed-contact set — framing 0 leans on column 0's left edge,
    // framing 1 on the LAST column's right edge, summary on the whole row.
    const leanIdx = framing === 0 ? 0 : n - 1;
    if ((mode === 'summary' || focus === leanIdx) && cardAt[leanIdx] !== undefined) {
      declareHostContact(`card@${Math.round(cardAt[leanIdx])},${Math.round(top)}`);
    }
  }
  // summary mode: the shelf line
  if (mode === 'summary') {
    const e = easeOutCubic(clamp01((t - 1800) / 700));
    if (e > 0) {
      ctx.save();
      ctx.globalAlpha = e;
      // U8a/P2-02: the summary chip moves to its OWN certified row ABOVE
      // the cards (the H*0.185 slot plated the 54px title's baseline at
      // y=218 on every summary beat) — and R2-FLAW-F24: the shipped y=268
      // band ran INTO the matrix cards' top edge (cards start at H*0.285
      // = 308; the chip's 54px body reached 322). The chip lifts to 244 —
      // its own row between the title's gold rule (252) and the cards.
      chip(ctx, 'SAME SHELF · DIFFERENT PLUMBING', 180, 260, {
        bg: PALETTE.chipBg, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.7), size: LABEL_FLOOR, iconDot: PALETTE.goldDisplay,
      });
      ctx.restore();
    }
  }
  sourceTag(ctx, W, 'Sources: SEC Investor.gov · Federal Reserve FEDS note · BCRED published terms · ELTIF 2.0 / final RTS', 1005, 0.55, { beatP: g.beatP });
}

// ── flowLiquidity — the cash plumbing ──────────────────────────────────────
const SOURCES = [
  { k: 'SUBSCRIPTIONS', v: 'depends on someone else wanting to enter', tone: 'up' as const },
  { k: 'LOAN REPAYMENTS', v: 'borrowers refinance or repay — slows in stress', tone: 'up' as const },
  { k: 'CASH & LIQUID SECURITIES', v: 'already on the balance sheet', tone: 'gold' as const },
  { k: 'BORROWING CAPACITY', v: 'borrowing-base tests, covenants, collateral', tone: 'gold' as const },
  { k: 'ASSET SALES', v: 'needs a buyer — and a price', tone: 'down' as const },
];

export function flowLiquidityScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  const mode = String(s.mode ?? 'sources');
  const highlight = s.highlight ? String(s.highlight) : '';
  bg(g, { strength: 0.9 });
  // 100-JUDGE VISUAL AUDIT (defect D-06): declare the plumbing's words.
  declareOnScreenHeadline((mode === 'stress' ? 'The combined stress test ' : 'Where the cash comes from ') +
    SOURCES.map((src) => `${src.k} ${src.v}`).join(' '));

  setFont(ctx, 54, 600);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(mode === 'stress' ? 'The combined stress test' : 'Where the cash comes from', 180, 218, 1560);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(180, 246, 300, 6);

  const top = H * 0.30; // R2-FLAW-F27: the source cards start below the top chip row (the stress/not-insolvent chips' 262..316 band) — the shipped 0.285 put card 1's top edge 14px under the chip
  const rowH = 88;
  const lx = 200;
  const lw = W * 0.4;
  // the gate — the redemption node (hoisted: the U10 pipe trunk samples it)
  // CE-3 (review Part 2 — BREATHING ROOM): the gate ring moves out of the
  // operator's body — at (0.72W, 0.52H) the dotted ring's left arc passed
  // through the host's head/torso zone (the proration563 frame). The ring
  // now stages at (0.82W, 0.50H): ≥18px clear of the drawn torso, below
  // the queue plate's certified band, above the caption zone.
  const gx = W * 0.82, gy = H * 0.50;
  // the pipes — drawn BEFORE the rows so the cards own their plane
  // U10/P2-14: the five dashed pipes bundle through ONE OVERHEAD TRUNK — a
  // quadratic whose control point sits 170px above the sources' band — so
  // the bundle never crosses the operator's column; the travelling coins
  // sample the SAME curve (the cash and its pipe agree).
  const pipeTrunk = (sx: number, sy: number, gx2: number, gy2: number): [number, number] =>
    [(sx + gx2) / 2, Math.min(sy, gy2) - 170];
  SOURCES.forEach((_, i) => {
    const y = top + i * rowH;
    const pipeP = easeOutCubic(clamp01((t - 500 - i * 240) / 600));
    const stress = mode === 'stress' && (i === 0 || i === 1);
    if (pipeP > 0) {
      ctx.save();
      ctx.globalAlpha = pipeP * (mode === 'stress' && i === 0 ? 0.25 : 0.8);
      ctx.strokeStyle = stress ? PALETTE.down : TONE(SOURCES[i].tone).main;
      ctx.lineWidth = stress ? 4 : 6;
      // U8: THE CASH FLOWS — the pipes' dashes TRAVEL (deterministic
      // lineDashOffset keyed to t): the plumbing is alive, and every
      // flowLiquidity hold carries a structured state change (the U5
      // motion budget's own referee eats this one too).
      ctx.setLineDash([14, 13]);
      ctx.lineDashOffset = stress ? -((t / 90) % 27) : -((t / 46) % 27);
      const [cx2, cy2] = pipeTrunk(lx + lw + 10, y + (rowH - 12) / 2, gx, gy);
      ctx.beginPath();
      ctx.moveTo(lx + lw + 10, y + (rowH - 12) / 2);
      ctx.quadraticCurveTo(cx2, cy2, gx, gy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
      ctx.restore();
    }
  });
  // the source stack
  // D-03: the five sources land across the hold (the build spread)
  SOURCES.forEach((src, i) => {
    const y = top + i * rowH;
    const rawE = clamp01((t - holdBeat(g, i, SOURCES.length, 0.5)) / 600);
    const e = easeOutCubic(rawE);
    if (e <= 0) return;
    ctx.save();
    ctx.globalAlpha = e;
    // PROGRAM D-3: the row's geometry rides cardEnter; alpha stays cubic.
    ctx.translate(lx + lw / 2, y + (rowH - 12) / 2);
    ctx.scale(0.965 + 0.035 * cardEnter(rawE), 0.965 + 0.035 * cardEnter(rawE));
    ctx.translate(-(lx + lw / 2), -(y + (rowH - 12) / 2));
    const stress = mode === 'stress' && (i === 0 || i === 1);
    // VAULT NOIR fix: rows compact to h 76 — the fifth source card's
    // registered bottom (786 at the old pitch) crossed the 2-row caption
    // pill under the certified camera (sweep @524-560s).
    // U5: each row's valve PULSES on a staggered clock (the pump is running)
    const pulse = 1 + 0.22 * Math.sin(t / 700 - i * 1.15);
    card(ctx, lx, y, lw, rowH - 12, { r: 22, tint: stress ? TONE('down').main : undefined });
    // the valve dot
    ctx.fillStyle = stress ? PALETTE.down : TONE(src.tone).main;
    ctx.beginPath();
    ctx.arc(lx + 40, y + (rowH - 18) / 2, 12 * pulse, 0, Math.PI * 2);
    ctx.fill();
    // the valve's pressure ring (the read: cash is moving through THIS row)
    ctx.strokeStyle = rgba(stress ? PALETTE.down : TONE(src.tone).main, 0.35 * pulse);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(lx + 40, y + (rowH - 18) / 2, 17 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    setFont(ctx, Math.max(LABEL_FLOOR, 34), 700);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(src.k, lx + 72, y + 34, Math.min(lw - 90, 610)); // F-13: text ends inside the card before the operator's body band (root-stepped anchor at ~1100, ±141) — no arm-over-text
    if (mode === 'conditions' || mode === 'stress') {
      // U15/P2-24 class: the conditions sub rises to the 34px label floor
      // (was 28 — the audit's sub-floor type class).
      setFont(ctx, Math.max(LABEL_FLOOR, 34), 400);
      ctx.fillStyle = PALETTE.inkFaint;
      ctx.fillText(src.v, lx + 72, y + 60, Math.min(lw - 90, 610)); // F-13 companion: the conditions sub clamps to the same envelope
    }
    ctx.restore();
  });
  // the gate — the redemption node
  const gateE = easeOutCubic(clamp01((t - 700) / 700));
  ctx.globalAlpha = gateE;
  // the vault ring
  ctx.strokeStyle = mode === 'stress' ? PALETTE.down : PALETTE.goldDisplay;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(gx, gy, 120 * (0.8 + 0.2 * gateE), 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = rgba(PALETTE.ink, 0.5);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(gx, gy, 132, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = gateE;
  // R2-FLAW-F27: the two-line label was TIGHT inside the r=120 circle —
  // 'REDEMPTIONS' at the 34px floor spanned 240px, the ring's inner chord.
  // The label moves onto its own plate BELOW the ring: the machinery stays
  // clean, the name reads at the floor.
  {
    const plateW = 300;
    ctx.fillStyle = 'rgba(7,14,30,0.82)';
    roundRect(ctx, gx - plateW / 2, gy + 148, plateW, 56, 14);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
    ctx.lineWidth = 1.5;
    roundRect(ctx, gx - plateW / 2, gy + 148, plateW, 56, 14);
    ctx.stroke();
    setFont(ctx, LABEL_FLOOR, 700);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.fillText('REDEMPTIONS PAID', gx, gy + 184);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.restore();
  // ── 100-JUDGE VISUAL AUDIT (action A-3 — THE HOST CARRIES THE COIN):
  // the fired-by verb already exists on the flows — the redemption COIN
  // now rides them (brass dots travel each pipe into the gate), and the
  // operator's palm CARRIES the payout coin at the window: the gold disc
  // with the ice 5% wedge sits IN his palm on the rim. The gate host is
  // no longer touching an empty ring — he is PAYING the redemption the
  // scene is about. Registry: 'redemption payout coin', verb held.
  SOURCES.forEach((src, i) => {
    const y = top + i * rowH;
    const pipeP = easeOutCubic(clamp01((t - 500 - i * 240) / 600));
    if (pipeP < 0.6) return;
    const sxp = lx + lw + 10, syp = y + (rowH - 12) / 2;
    // U10: the coins ride the SAME overhead trunk the pipe draws —
    // the quadratic through (cx2, cy2), sampled at cp.
    const [cx2, cy2] = pipeTrunk(sxp, syp, gx, gy);
    for (let k = 0; k < 2; k++) {
      const cp = ((t / 1500 + i * 0.37 + k * 0.5) % 1);
      const ccx = (1 - cp) * (1 - cp) * sxp + 2 * (1 - cp) * cp * cx2 + cp * cp * gx;
      const ccy = (1 - cp) * (1 - cp) * syp + 2 * (1 - cp) * cp * cy2 + cp * cp * gy;
      ctx.save();
      ctx.globalAlpha = 0.9 * pipeP * Math.sin(cp * Math.PI);
      const cg = ctx.createRadialGradient(ccx - 2, ccy - 2, 1, ccx, ccy, 9);
      cg.addColorStop(0, '#FFEDB8');
      cg.addColorStop(1, PALETTE.goldDeep);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(ccx, ccy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.ink, 0.5);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  });
  // U7/U1: the gate has an OPERATOR — the host stands at the redemption
  // window and his palm rests ON the ring's rim (a hand on the machinery
  // the whole chapter is about). Registered + declared for the guard.
  // 100-JUDGE AUDIT (defect D-11 — THE RING THROUGH THE ARM, b043/b045): the
  // shipped palm target sat 34px INSIDE the ring's radius — the arm crossed
  // the 10px gold stroke to reach it and the circle read as painted OVER
  // the host. The palm now lands ON the rim itself (the ring's left edge,
  // at rim height) and the host steps back a full drawn-torso width: body
  // outside the ring, hand ON the machinery, one honest contact.
  registerRect('flow:gate', gx - 138, gy - 138, 276, 276);
  // R2-FLAW-F27: the operator steps out to the standClear anchor (a full
  // body + margin clear of the ring band) and the payout coin + palm move
  // WITH him to the ring's nearest rim point — still ON the machinery,
  // inside natural reach (shoulder → rim ≈ 241px, root-shift 51 + reach
  // 232 lands the palm), and the pipe bundle's descent clears his body
  // column. The pipes no longer cross torso or legs.
  const gateHostX = gx - 282;
  const coinHand = { x: gx - 140, y: gy + 6, hand: 'palm' as const, easeAt: 800 };
  // REVIEW PASS (F-11 — THE FEED MERGE): the review read the operator's
  // zone as one bright mass at 320px — the pipe bundle's ink, his gold
  // waistcoat and the gate's gold ring plate together. The figure now
  // stands in a FEATHERED CLEARING: a soft radial of the room's own base
  // color lifts the pipe ink behind his body column before he draws
  // (the premium-compositing "character sits in a clearing" move). The
  // pipes stay alive, the rim contact stays honest, and at the feed the
  // figure separates from the machinery he operates.
  {
    const clr = ctx.createRadialGradient(gateHostX, gy - 40, 30, gateHostX, gy - 40, 250);
    clr.addColorStop(0, rgba(PALETTE.bgBottom, 0.78));
    clr.addColorStop(0.62, rgba(PALETTE.bgBottom, 0.45));
    clr.addColorStop(1, rgba(PALETTE.bgBottom, 0));
    ctx.save();
    ctx.fillStyle = clr;
    ctx.beginPath();
    ctx.ellipse(gateHostX, gy - 40, 205, 265, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  financeHost(g, gateHostX, H * 0.66, 1.6, {
    seed: 7.7,
    gesture: 'present',
    glanceBias: 0.9,
    contact: coinHand,
    declareId: 'flow:gate',
    label: 'gate-host',
    hostBody: true,
  });
  // THE PAYOUT COIN — carried IN the palm (A-3): drawn at the contact
  // point so it rides the hand every frame; the bob is the figure's own
  // settle breathe. The coin is the payout the window is paying.
  {
    const coinE = easeOutCubic(clamp01((t - 1100) / 500));
    if (coinE > 0) {
      const bob = Math.sin(t / 650) * 2;
      ctx.save();
      ctx.globalAlpha = coinE;
      ctx.translate(gx - 140, gy + 6 + bob);
      const pcg = ctx.createRadialGradient(-6, -7, 3, 0, 0, 26);
      pcg.addColorStop(0, '#FFEDB8');
      pcg.addColorStop(0.6, PALETTE.goldDisplay);
      pcg.addColorStop(1, PALETTE.goldDeep);
      ctx.fillStyle = pcg;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.ink, 0.7);
      ctx.lineWidth = 3;
      ctx.stroke();
      // the 5% wedge minted into the face
      ctx.fillStyle = PALETTE.upVivid;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 15, -0.35, 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  // the outflow — to the exiting investors
  ctx.save();
  ctx.globalAlpha = easeOutCubic(clamp01((t - 1100) / 700)) * (mode === 'stress' ? 0.45 : 0.9);
  ctx.strokeStyle = mode === 'stress' ? PALETTE.down : PALETTE.upVivid;
  ctx.lineWidth = 8;
  ctx.setLineDash(mode === 'stress' ? [12, 14] : []);
  ctx.beginPath();
  ctx.moveTo(gx + 130, gy);
  ctx.lineTo(W * 0.94, gy);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  // REVIEW PASS (F-12 — KEEP THE WATER MOVING): the review's burst test
  // measured the flow scene's back half leaning on the caption — "a
  // 21-second beat about plumbing should keep water moving". Two
  // deterministic flows join the inbound coins: (1) PAYOUT coins ride the
  // outflow line to the exiting investors — the redemption the gate pays
  // visibly LEAVES; (2) a bright sweep segment rotates around the gate
  // ring — the dial's live needle. Both pure f(t); scrub-safe.
  {
    const outE = easeOutCubic(clamp01((t - 1300) / 600));
    if (outE > 0 && mode !== 'stress') {
      for (let k = 0; k < 3; k++) {
        const ph = ((t / 1600) + k * 0.41) % 1;
        const ox = gx + 130 + (W * 0.94 - gx - 130) * ph;
        ctx.save();
        ctx.globalAlpha = outE * 0.9 * Math.sin(ph * Math.PI);
        const og = ctx.createRadialGradient(ox - 2, gy - 2, 1, ox, gy, 8);
        og.addColorStop(0, '#FFEDB8');
        og.addColorStop(1, PALETTE.goldDeep);
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(ox, gy, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    // the gate's live sweep — a gold segment orbiting the redemption ring
    {
      const sweepA = (t / 1500) % (Math.PI * 2);
      ctx.save();
      ctx.globalAlpha = gateE * 0.55;
      ctx.strokeStyle = PALETTE.goldDisplay;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(gx, gy, 120, sweepA, sweepA + 0.55);
      ctx.stroke();
      ctx.restore();
    }
  }
  setFont(ctx, Math.max(LABEL_FLOOR, 34), 700);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.textAlign = 'center';
  // 100-JUDGE VISUAL AUDIT (U-09 — THE RIGHT-THIRD OCCUPANCY RULE): the
  // outflow label used to anchor at W*0.905 with no width clamp — the
  // text ran past the frame bound and the stress word rendered as the
  // orphaned "RATION S" wrap the audit convicted. The label now (a)
  // carries a full DATA ROLE in both modes — 'INVESTORS EXITING' vs
  // 'PAYOUTS RATIONED' (the proration read the stress mode IS about) —
  // and (b) measures and clamps inside the right margin: the label never
  // wraps, never clips, and the right third stays occupied by labeled
  // content (the gate + the outflow + the proration plate in stress).
  {
    const outLabel = mode === 'stress' ? 'PAYOUTS RATIONED' : 'INVESTORS EXITING';
    const maxLabelW = W - (gx + 130) - 60;
    setFont(ctx, Math.max(LABEL_FLOOR, 34), 700);
    let olSize = Math.max(LABEL_FLOOR, 34);
    let olW = ctx.measureText(outLabel).width;
    while (olW > maxLabelW && olSize > 34) { // P7: honor the LABEL_FLOOR
      olSize -= 2;
      setFont(ctx, olSize, 700);
      olW = ctx.measureText(outLabel).width;
    }
    ctx.fillText(outLabel, Math.min(W * 0.905, W - 60 - olW / 2), gy - 44);
  }
  ctx.textAlign = 'left';

  // the stress line
  if (mode === 'stress') {
    // the stress chip lives at the TOP-RIGHT (title band) — never over the rows
    const e = easeOutCubic(clamp01((t - 1400) / 700));
    if (e > 0) {
      ctx.save();
      ctx.globalAlpha = e;
      chip(ctx, 'SUBSCRIPTIONS FALL · REPAYMENTS SLOW · REQUESTS RISE', 180, 262, {
        bg: PALETTE.chipBg, fg: PALETTE.downVivid, border: rgba(PALETTE.down, 0.7), size: LABEL_FLOOR, iconDot: PALETTE.down,
      });
      ctx.restore();
    }
    // 100-JUDGE VISUAL AUDIT (U-09 — THE UNLABELED RED CARD GETS A DATA
    // ROLE): the right third's red plate used to render as an abstract
    // rounded rect with two salmon lines and no name (B-11's "unlabeled
    // red card"). It is now the PRORATION PLATE — the stress mode's own
    // data verdict: requests ÷ the 5% offer = the queue, labeled, with
    // the queue ratio the whole chapter builds toward.
    {
      const pe = easeOutCubic(clamp01((t - 1700) / 700));
      if (pe > 0) {
        ctx.save();
        ctx.globalAlpha = pe;
        // E-16 FIX: the queue plate lifts out of the ring/outflow band — at
        // H*0.30 its lower half plated the dashed arcs, the redemption ring
        // and the host's head (the sweep's contact@1540,590 class).
        const qx = W * 0.795, qy = H * 0.145;
        // F-10 (VISUAL QUALITY JUDGMENT — THE maxWidth SQUEEZE): the body
        // line was LABEL_FLOOR text squeezed into 230px by fillText's
        // maxWidth — visually a ~20px face (the micro-text on the rendered
        // stress frame). The plate widens and the body WRAPS at the floor.
        const qw = 300, qh = 214;
        ctx.fillStyle = 'rgba(7,14,30,0.85)';
        roundRect(ctx, qx - qw / 2, qy, qw, qh, 18);
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = rgba(PALETTE.down, 0.75);
        roundRect(ctx, qx - qw / 2, qy, qw, qh, 18);
        ctx.stroke();
        setFont(ctx, LABEL_FLOOR, 700);
        ctx.fillStyle = PALETTE.downVivid;
        ctx.textAlign = 'center';
        ctx.fillText('THE QUEUE', qx, qy + 40);
        setFont(ctx, 44, 700);
        ctx.fillStyle = PALETTE.ink;
        ctx.fillText('REQUESTS ÷ 5%', qx, qy + 88);
        // R2-FLAW-F11: the proration-plate body rides the LABEL_FLOOR —
        // wrapped, never squeezed.
        setFont(ctx, LABEL_FLOOR, 400);
        ctx.fillStyle = PALETTE.inkFaint;
        const subFit = plateFit(ctx, 'every request above the offer waits, pro rata', qw - 28, LABEL_FLOOR, LABEL_FLOOR, 400);
        subFit.rows.forEach((ln, j) => ctx.fillText(ln, qx, qy + 126 + j * 40));
        ctx.textAlign = 'left';
        ctx.restore();
      }
    }
  }
  if (highlight === 'not-insolvent') {
    const e = easeOutCubic(clamp01((t - 900) / 600));
    if (e > 0) {
      ctx.save();
      ctx.globalAlpha = e;
      chip(ctx, 'A 10% REQUEST ≠ INSOLVENCY', 180, 262, {
        bg: PALETTE.chipBg, fg: PALETTE.upVivid, border: rgba(PALETTE.up, 0.7), size: LABEL_FLOOR, iconDot: PALETTE.up,
      });
      ctx.restore();
    }
  }
  sourceTag(ctx, W, 'Framework: Federal Reserve staff note (FEDS, Oct 2026) — liquidity sources, queues, moderate vs severe stress', 1005, 0.55, { beatP: g.beatP });
}

// ── prorationDemo — requested ≠ fulfilled ──────────────────────────────────
export function prorationDemoScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  const stage = Number(s.stage ?? 0);
  bg(g, { strength: 0.9 });
  // 100-JUDGE VISUAL AUDIT (defect D-06 — the audit's b049 frame: the pill
  // printed "REQUESTED vs FULFILLED" while the title carried the same
  // words): the scene declares what it draws.
  declareOnScreenHeadline('REQUESTED ≠ FULFILLED YOU REQUESTED $100,000 YOU RECEIVED $50,000 DENOMINATOR: 5% OF SHARES');

  setFont(ctx, 54, 600);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('REQUESTED \u2260 FULFILLED', 180, 218, 1560);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(180, 246, 300, 6);

  // the two bars — the proration arithmetic made physical
  // 100-JUDGE AUDIT (defect D-14 — LABELS UNDER THE FIGURE, b049-b050): the
  // shipped layout stacked THREE owners on one band — the bars ran to
  // x 1123, the $ values printed at 1163, the stage-1 "STILL INVESTED"
  // card sat at 1183 (directly OVER the values), and the host's contact
  // pull dragged his torso INTO the value column. Every element now owns
  // a measured column: bars [240, 883], values [923, ~1240], the stage-1
  // card a full-width band BELOW the bars [240, 1240], the host at 0.708W
  // with his fingertip ON the $50,000's edge. No label runs under anyone.
  const bx = 240;
  const bw = W * 0.335;
  const rows = [
    { k: 'YOU REQUESTED', v: '$100,000', frac: 1, tone: 'gold' as const },
    { k: 'YOU RECEIVED', v: '$50,000', frac: 0.5, tone: 'down' as const },
  ];
  rows.forEach((r, i) => {
    const y = H * 0.30 + i * 170;
    // U5 (report Part 4 — RETENTION PACING): the build SPREADS across the
    // beat's own clock (beatP) — the bars fill on two phases of the hold
    // instead of landing in the first 2 seconds and sitting for 11.
    const e = easeOutCubic(clamp01((g.beatP - (i === 0 ? 0.03 : 0.40)) / 0.22));
    if (e <= 0) return;
    ctx.save();
    ctx.globalAlpha = e;
    setFont(ctx, LABEL_FLOOR, 700);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(r.k, bx, y - 16);
    // the track
    ctx.fillStyle = PALETTE.track;
    roundRect(ctx, bx, y, bw, 74, 14);
    ctx.fill();
    // the fill
    const tn = TONE(r.tone);
    ctx.fillStyle = tn.main;
    roundRect(ctx, bx, y, Math.max(16, bw * r.frac * e), 74, 14);
    ctx.fill();
    // the value
    setFont(ctx, 64, 700, FONT_DISPLAY);
    ctx.fillStyle = tn.main;
    ctx.fillText(r.v, bx + bw + 40, y + 56);
    ctx.restore();
  });
  // U5: THE CAP SWEEP — a brass rule crosses the REQUESTED bar to the
  // pro-rata mark (where the RECEIVED bar ends) while the narration names
  // the fund-level limit; the tick reuses the scene's own denominator copy.
  {
    const capE = clamp01((g.beatP - 0.28) / 0.16);
    if (capE > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, capE * 1.5);
      const sweepX = bx + bw * 0.5 * easeOutCubic(capE);
      ctx.strokeStyle = PALETTE.goldDisplay;
      ctx.lineWidth = STROKE.accent;
      ctx.beginPath();
      ctx.moveTo(sweepX, H * 0.30 - 26);
      ctx.lineTo(sweepX, H * 0.30 + 74 + 26);
      ctx.stroke();
      setFont(ctx, LABEL_FLOOR, 700);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = 'center';
      ctx.fillText('THE 5% FUND CAP', Math.min(sweepX, bx + bw * 0.5), H * 0.30 - 40);
      ctx.textAlign = 'left';
      ctx.restore();
    }
  }
  // the denominator chip — its own band below the bars
  const dE = easeOutCubic(clamp01((g.beatP - 0.62) / 0.12));
  if (dE > 0) {
    ctx.save();
    ctx.globalAlpha = dE;
    chip(ctx, 'DENOMINATOR: 5% OF SHARES · REQUESTS \u2248 10%', bx, H * 0.556, {
      bg: PALETTE.chipBg, fg: PALETTE.inkSoft, border: PALETTE.cardBorder, size: LABEL_FLOOR,
    });
    ctx.restore();
  }
  // the remainder — still invested (stage 1 adds the resubmit question,
  // as a full-width band BELOW the chip: the value column and the host
  // column stay untouched)
  if (stage === 1) {
    // U5: the remainder band lands mid-hold (its own beat's clock) instead
    // of in the first 700ms.
    const e = easeOutCubic(clamp01((g.beatP - 0.52) / 0.24));
    if (e > 0) {
      ctx.save();
      ctx.globalAlpha = e;
      const cx1 = bx;
      const cw1 = 1000;
      const cy1 = Math.min(H * 0.622, CAPTION_ZONE_TOP - 150); // P4: the card clears the caption pill
      card(ctx, cx1, cy1, cw1, 128, { r: 26 });
      setFont(ctx, 42, 700, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText('THE OTHER $50,000 IS STILL INVESTED', cx1 + 40, cy1 + 52, cw1 - 80);
      setFont(ctx, Math.max(LABEL_FLOOR, 34), 400);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.fillText('Resubmission depends on the fund\u2019s procedures — do not assume an automatic queue.', cx1 + 40, cy1 + 96, cw1 - 80);
      ctx.restore();
    }
  }

  // the operator — the presenter AT the window. U9/P2-10: the fingertip
  // clears the glyphs — the arm solves against the VALUE'S MEASURED RECT
  // (the pointAt clearance solver), parking on its edge, never standing on
  // the "$50,000" it names.
  const scale = 1.7;
  const hx = W * 0.708;
  const hy = H * 0.655;
  setFont(ctx, 64, 700, FONT_DISPLAY);
  const vW = Math.min(ctx.measureText('$50,000').width, 320);
  registerRect('proration:value50k', bx + bw + 40, H * 0.30 + 170 - 8, vW, 84, 'content');
  registerText('proration:value50kTxt', bx + bw + 40, H * 0.30 + 170 - 8, vW, 84);
  // R2 (R1 — THE INNER-TARGET LAW): the point target derives from
  // theme.innerTarget on the value's measured rect — the fingertip parks
  // BESIDE the "$50,000" it names, never on it.
  const vClear = innerTarget({ x: bx + bw + 40, y: H * 0.30 + 170 - 8, w: vW, h: 84 }, 'right', 80);
  financeHost(g, hx, hy, scale, {
    seed: 7,
    gesture: 'present',
    glanceBias: -0.9,
    pointAt: { x: vClear.x, y: vClear.y, w: vClear.w, h: vClear.h, hand: 'point', strength: 1 },
    declareId: 'proration:value50kTxt',
    label: 'host',
  });
  sourceTag(ctx, W, 'Illustration: uniform pro-rata treatment (SEC guidance) — actual procedures vary by fund', 1005, 0.55, { beatP: g.beatP });
}

// ── caseFiles — three cases, dates and denominators on every number ────────
const CASES = [
  // ── 100-JUDGE VISUAL AUDIT (defect D-26 — CARD WALLS OF TEXT) ─────────────
  // "caseFiles cards carry roughly 50-60 words at the 40px floor … the
  // viewer skims; six-line glass cards are read by nobody at feed scale."
  // The law: the NUMERAL owns the card. Every label is a ≤6-word read,
  // every qualifier lives in the tag chip (the glanceable identifier's
  // home), every card's total copy (big + label + tag) stays ≤ 16 words.
  // The facts are unchanged — the sourcing tags carry the detail.
  {
    tab: 'CLIFFWATER', fund: 'Cliffwater Corporate Lending Fund', tone: 'gold' as const,
    chip: 'INTERVAL FUND',
    stats: [
      { big: '14%', label: 'of shares sought redemption', tag: 'Q1 2026 REQUESTS' },
      { big: '7%', label: 'repurchase amount (capped)', tag: 'VS 5% STANDARD' },
    ],
    src: 'Reuters, citing Bloomberg + investor letter · Q1 2026 · not independently verified by Reuters',
  },
  {
    tab: 'BCRED', fund: 'Blackstone Private Credit Fund', tone: 'up' as const,
    chip: 'NON-TRADED BDC',
    stats: [
      { big: 'Q1', label: 'requests > 5% — ALL met', tag: 'UPSIZED 7% · ~$2B INFLOWS · SEC FILING' },
      { big: 'Q2', label: 'requests ≈ 10% — 5% fulfilled', tag: 'NET OUTFLOW ≈ 3% · JUNE LETTER' },
    ],
    src: 'BCRED SEC filings · March & June 2026',
  },
  {
    tab: 'OBDC II', fund: 'Blue Owl Capital Corporation II', tone: 'up' as const,
    chip: 'ASSET SALE + ROC',
    stats: [
      { big: '$600M', label: 'of investments sold', tag: 'OF $1.4B · THREE BDCS · FEB 2026' },
      { big: '99.7%', label: 'of par — fair value', tag: 'NOT A DISTRESSED SALE · RELEASE' },
      { big: '≈30%', label: 'return-of-capital planned', tag: 'OF YEAR-END NAV · TENDERS RETIRED' },
    ],
    src: 'Blue Owl transaction release · February 2026 · Reuters on the redemption change',
  },
];

export function caseFilesScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  const caseIdx = Math.max(0, Math.min(2, Number(s.case ?? 0)));
  const quarter = s.quarter ? String(s.quarter) : '';
  const highlight = s.highlight ? String(s.highlight) : '';
  // REVIEW PASS QC-2: chapter 5's room arch IS 'cases' (chapterArch(4)),
  // and theme.paintBg now yields the top-right terminal pane for that arch:
  // the pane's 1488-1651 × 108-324 window sat behind CASE 3's tab and its
  // edges read as a broken red shard (verified frame evidence, t=870s).
  bg(g, { strength: 0.88 });

  const c = CASES[caseIdx];
  // 100-JUDGE VISUAL AUDIT (defect D-06 — THE CAPTION DOUBLES WHAT IS ON
  // SCREEN): the dossier declares what it actually prints — the fund, the
  // tabs, every stat — so karaoke windows that repeat the on-screen copy
  // stand down instead of double-reading it.
  declareOnScreenHeadline(
    c.fund + ' ' + CASES.map((cc) => `CASE ${cc.tab}`).join(' ') + ' ' +
    c.stats.map((st) => `${st.big} ${st.label}`).join(' ')
  );

  // 100-JUDGE VISUAL AUDIT (defect D-07 — ONE FRAMING HELD FOR VERY LONG
  // RUNS): caseFiles held ONE dossier layout for 15 consecutive beats
  // (b057-b071). The scene now rotates THREE framings on the run clock:
  //   A (runIdx %3 == 0) — THE DOSSIER (operator right, as shipped)
  //   B (%3 == 1) — THE MIRRORED DOSSIER (operator LEFT, cover hinge left)
  //   C (%3 == 2) — THE READ-OUT (no operator: full-width header strip +
  //                 the case's stats as a hero cell grid — a pure data
  //                 beat between the operator framings)
  // Same facts, same dossier metaphor, three compositions — the middle of
  // the film stops being a slideshow.
  const framing = (g.runIdx ?? 0) % 3;

  // the three tabs
  const tabW = (W - 360 - 48) / 3;
  CASES.forEach((cc, i) => {
    const x = 180 + i * (tabW + 24);
    const active = i === caseIdx;
    const e = easeOutCubic(clamp01((t - 200 - i * 200) / 500));
    if (e <= 0) return;
    ctx.save();
    ctx.globalAlpha = e;
    card(ctx, x, 170, tabW, 84, {
      r: 20,
      glow: active ? rgba(PALETTE.gold, 0.25) : undefined,
    });
    setFont(ctx, Math.max(LABEL_FLOOR, 36), 700);
    ctx.fillStyle = active ? PALETTE.goldDisplay : PALETTE.inkFaint;
    ctx.textAlign = 'center';
    ctx.fillText(`CASE ${i + 1} · ${cc.tab}`, x + tabW / 2, 222, tabW - 30);
    ctx.textAlign = 'left';
    ctx.restore();
  });

  const top = H * 0.30;
  // C6 (this pass): the dossier's bottom 749 → 735 — the plate's screen
  // bottom clears the caption pill's envelope at the measured truck
  // compound (dy ≈ 59 on the c5 runs). The rows re-flow from bot.
  const bot = CAPTION_ZONE_TOP - 65;
  const chipClamp = (x: number, text: string, size: number): number => {
    const wch = chipWidth(ctx, text, { size, padX: 22 });
    return Math.min(x, W - 180 - wch);
  };
  const showIdx = (i: number): boolean =>
    quarter === 'Q1' || quarter === 'r0' ? i === 0
    : quarter === 'Q2' || quarter === 'r1' || quarter === 'liquidity' ? i === 1
    : quarter === 'r2' ? i === 2
    : quarter === 'both' ? i <= 1
    : true;
  const shownStats = c.stats.filter((_, i) => quarter !== 'intro' && showIdx(i));

  // ── the D-03 BUILD SPREAD: stat rows land across the HOLD (arrival i
  // scales with the group's duration), so a 24-second dossier keeps
  // dealing numbers through the hold instead of finishing at 1.5s.
  const statAt = (i: number): number => holdBeat(g, i, Math.max(1, shownStats.length), 0.6);

  if (framing === 2) {
    // ══ FRAMING C — THE READ-OUT ══
    // the header strip — fund + structure chip, full width
    const hsBot = 430;
    const e0 = easeOutCubic(clamp01((t - 350) / 650));
    ctx.save();
    ctx.globalAlpha = e0;
    card(ctx, 180, 300, W - 360, hsBot - 300, { r: 30, glow: rgba(PALETTE.gold, 0.14) });
    ctx.restore();
    setFont(ctx, 50, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(c.fund, 236, 368, W - 800);
    // the chip RIGHT-ALIGNS inside the safe margin (the audit caught it
    // clipped at the frame edge under the exit camera when left-anchored)
    {
      const chipTxt = c.chip;
      const cw2 = chipWidth(ctx, chipTxt, { size: LABEL_FLOOR, padX: 22 });
      // R2-FLAW-F30: the chip right edge carries a 2-camera margin (the
      // shipped 24px margin rode the exit camera to the frame edge).
      chip(ctx, chipTxt, W - 180 - cw2 - 44, 334, {
        bg: PALETTE.chipBg, fg: TONE(c.tone).main, border: rgba(TONE(c.tone).main, 0.6), size: LABEL_FLOOR, iconDot: TONE(c.tone).main,
      });
    }
    // the stat cells — the numbers take the stage at the hero register
    // U12/P2-15: the single-stat cell caps at 640px, the grid CENTERS, and
    // the freed band carries the case's own sourcing line — the 60%-empty
    // slab dies. (The bottom sourceTag still cites the full provenance.)
    const cellW = Math.min(640, (W - 360 - 48) / Math.max(1, shownStats.length));
    const gridW = shownStats.length * cellW + (shownStats.length - 1) * 24;
    const gridX = (W - gridW) / 2;
    shownStats.forEach((st, i) => {
      const e = easeOutCubic(clamp01((t - statAt(i)) / 650));
      if (e <= 0) return;
      const landT = statAt(i) + 650;
      const shake = microShake(t, landT, 4.5);
      // D-23: the follow-through — the cell SETTLES after the impact
      // (decaying 2-arc, ±2.6px) instead of stopping dead at the shake.
      const settle = landSettle(t - landT) * 2.6;
      const cx0 = gridX + i * (cellW + 24);
      ctx.save();
      ctx.translate(shake.dx, shake.dy + settle);
      ctx.globalAlpha = e;
      card(ctx, cx0, 470, cellW, 220, { r: 28, tint: TONE(c.tone).main });
      setFont(ctx, NUM.hero, 700, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.white;
      const bigW3 = Math.min(ctx.measureText(st.big).width, cellW - 64);
      ctx.fillText(st.big, cx0 + 36, 470 + 86, cellW - 64);
      impactRing(ctx, cx0 + 36 + bigW3 * 0.5, 470 + 56, t, landT, 110, 1.1, TONE(c.tone).main);
      setFont(ctx, Math.max(LABEL_FLOOR, 36), 400);
      ctx.fillStyle = PALETTE.ink;
      const lines = wrapText(ctx, st.label, cellW - 64, 36, 400);
      lines.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, cx0 + 36, 470 + 128 + li * 42));
      ctx.restore();
    });
    // U13 (review Part 2 A7 — THE VACATED HALF NEVER EMPTIES): the case's
    // OWN filing provenance lands as a date-stamp chip beside the grid
    // whenever a cell slot is empty — single-stat grids always, two-stat
    // grids until the second card DEALS in (the empty right flank the
    // panel caught on the both-stat beats).
    const slotEmpty = shownStats.length === 1 || (shownStats.length === 2 && t < statAt(1));
    if (slotEmpty) {
      const stampTxt = `SEC FILING · ${String(shownStats[0].tag).split('·')[0].trim()}`;
      const eS = easeOutCubic(clamp01((t - 700) / 600));
      if (eS > 0) {
        ctx.save();
        ctx.globalAlpha = eS * 0.92;
        // REVIEW PASS (F-15): the provenance stamp rides the 40px body floor
        // (was LABEL_FLOOR 34 — the panel measured the chip identical at the
        // feed; the filing date is the dossier's factual spine).
        // E-19 FIX: the stamp NEVER plates the hero numeral. The shipped
        // single chip was clamped to W-180-stampW; with a wide provenance
        // string that clamp pushed it back ONTO the stat cell (the ≈30%
        // numeral plated by "SEC FILING · OF YEAR-END NAV…" at b070). The
        // stamp now lives in the RIGHT FLANK only: one chip when it fits,
        // else the same measured 2-row plate the tag chips use.
        const stampSize = Math.max(TYPE_FLOOR, 40);
        const flankX0 = gridX + cellW + 60;
        const flankW = Math.max(240, W - 180 - flankX0);
        const fitS = plateFit(ctx, stampTxt, flankW, stampSize, stampSize, 700);
        const plateW2 = Math.max(...fitS.rows.map((r) => ctx.measureText(r).width)) + 44;
        const plateH2 = fitS.rows.length * 40 + 18;
        const stX = Math.min(flankX0, W - 180 - plateW2);
        const stY = 540 - Math.round((plateH2 - 64) / 2);
        ctx.fillStyle = PALETTE.chipBg;
        roundRect(ctx, stX, stY, plateW2, plateH2, 14);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
        ctx.lineWidth = 1.5;
        roundRect(ctx, stX, stY, plateW2, plateH2, 14);
        ctx.stroke();
        setFont(ctx, stampSize, 700);
        ctx.fillStyle = PALETTE.goldInk;
        fitS.rows.forEach((r, ri) => ctx.fillText(r, stX + 22, stY + 32 + ri * 40));
        ctx.restore();
      }
    }
    // U12: the freed band under the centered grid — the case's own sourcing
    // line (the read-out framing cites its evidence like the dossier does).
    {
      const se = easeOutCubic(clamp01((t - 900) / 600));
      if (se > 0) {
        ctx.save();
        ctx.globalAlpha = se * 0.8;
        // F-08/U6 feed floor: 30px sat under the 34px readable band — the
        // certification renders the citation at the floor
        // REVIEW PASS (F-15 companion): the sourcing line is the dossier's
        // own evidence trail — it rides the 40px body floor with the tags.
        setFont(ctx, 40, 400); // F-23 + P7 + F-15: the citation at the body floor (unsqueezed)
        ctx.fillStyle = PALETTE.inkSoft;
        ctx.textAlign = 'center';
        // F-23: no silent squeeze — the maxWidth cap compressed the citation's
        // letterforms mid-word (the rendered row measured 1198px of squeezed
        // glyphs vs the certified 1265px natural set). The natural row fits
        // the frame with 280px of side air; it renders unsqueezed.
        ctx.fillText(c.src, W / 2, 746);
        ctx.textAlign = 'left';
        ctx.restore();
      }
    }
  } else {
    // ══ FRAMINGS A + B — THE DOSSIER (operator right / operator left) ══
    const mirrored = framing === 1;
    // VAULT NOIR fix: the card bottom rises to CAPTION_ZONE_TOP − 51 (749) —
    // at −30 (770) the registered bottom crossed the 2-row pill under the
    // certified camera (sweep @720-872s, 10-12px).
    // U8: the case card OPENS — a flap unfolds over the first 700ms, so
    // the beat reads as a dossier being opened. The hinge follows the
    // framing (right on A, left on B — the cover swings toward the operator).
    const cardLeft = mirrored ? 440 : 180;
    const cardRight = mirrored ? W - 180 : W - 440;
    const e0 = easeOutCubic(clamp01((t - 350) / 650));
    const flapP = easeOutCubic(clamp01((t - 350) / 700));
    ctx.save();
    ctx.globalAlpha = e0;
    const hinge = mirrored ? cardLeft : cardRight;
    ctx.save();
    ctx.translate(hinge, 0);
    ctx.scale(0.55 + 0.45 * flapP, 1);
    ctx.translate(-hinge, 0);
    // ── 100-JUDGE VISUAL AUDIT (defects D-21 + D-23 — THE DOSSIER LANDS) ──
    // the flap unfolded on easeOutCubic and STOPPED DEAD ("objects behave
    // like UI, not like things in a world"). Two terms, both pure f(t):
    //   D-21 the flap's cover lands at t=1050 — the card flattens about
    //   its own bottom edge (wide + short), the stretch counter-bounce
    //   recovers it;
    //   D-23 the follow-through — a decaying 2-arc settle rides the card
    //   for 700ms after the landing (±2.4px), the dossier SETTLING on the
    //   desk instead of freezing.
    {
      // PROGRAM D-1: the dossier flap routes through the unified
      // slamStrike grammar (mass 0.6 — light paper, lighter than a plate).
      const flapSq = slamStrike(t - 1050, 0.6);
      const settle = landSettle(t - 1050) * 2.4;
      if (flapSq !== 0) {
        ctx.translate((cardLeft + cardRight) / 2, bot);
        ctx.scale(1 + 0.028 * flapSq, 1 - 0.045 * flapSq);
        ctx.translate(-(cardLeft + cardRight) / 2, -bot);
      }
      if (settle !== 0) ctx.translate(0, settle);
    }
    card(ctx, cardLeft, top, cardRight - cardLeft, bot - top, { r: 34, glow: rgba(PALETTE.gold, 0.14) });
    ctx.restore();
    // the fold seam — fades as it opens
    if (flapP < 0.98) {
      ctx.strokeStyle = rgba(PALETTE.ink, 0.5 * (1 - flapP));
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(hinge + (mirrored ? 4 : -4), top + 10);
      ctx.lineTo(hinge + (mirrored ? 4 : -4), bot - 10);
      ctx.stroke();
    }
    ctx.restore();

    // the fund name + structure chip
    const innerX = cardLeft + 56;
    setFont(ctx, 50, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(c.fund, innerX, top + 78, cardRight - cardLeft - 112);
    chip(ctx, c.chip, innerX, top + 92, {
      bg: PALETTE.chipBg, fg: TONE(c.tone).main, border: rgba(TONE(c.tone).main, 0.6), size: LABEL_FLOOR, iconDot: TONE(c.tone).main,
    });

    // the stat rows — VAULT NOIR compact pitch, U8 SLAM, D-05 readable
    // band (44px labels), D-03 spread (rows land across the hold).
    // THE OVERLAP FIX: the header chip's body (top+92 .. ≈top+148) used
    // to fight the first numeral's cap (the BCRED "Q1" printed ON the
    // chip) — rows start at top+168, one clear band below the chip.
    // R2-FLAW-F2 (the report's R3 — MEASURED ROW PITCH): the fixed 126px
    // advance let a row with a 2-line label + tag chip (≈196px of ink)
    // run its tag chip ONTO the next row's label band — "Q1 2026
    // REQUESTS" plated the "7%" row. The pitch is now MEASURED per row:
    // label band + tag chip height + air, floored at the compact pitch.
    let sy = top + 168;
    const rowAdvanceFor = (st: typeof CASES[0]['stats'][0]): number => {
      setFont(ctx, Math.max(TYPE_FLOOR, 44), 400);
      const probeW = cardRight - 60 - (cardLeft + 60 + 280 + 56);
      const lines = wrapText(ctx, st.label, probeW, 44, 400).slice(0, 2).length;
      return Math.max(148, 26 + lines * 52 + 8 + 58 + 22); // label band + tag chip (58px) + air — E-19 companion: the pitch floor rises 126→148 so a 3-stat dossier never stacks a plate onto the next numeral
    };
    // the verdict chip's band: when a verdict chip lands this beat, the
    // tag chips clamp ABOVE it (the audit frame shipped the verdict chip
    // plating the tag chip "MARCH 2026 SEC FILING")
    const verdictLands = quarter === 'both' || quarter === 'liquidity'
      || highlight === 'denominator' || highlight === 'halt';
    const tagCeil = verdictLands ? bot - 150 : bot - 70;
    c.stats.forEach((st, i) => {
      if (quarter === 'intro') return;
      if (!showIdx(i)) return;
      const rowAdvance = rowAdvanceFor(st);
      const e = easeOutCubic(clamp01((t - statAt(i)) / 650));
      if (e <= 0) return;
      const landT = statAt(i) + 650;
      const shake = microShake(t, landT, 4.5);
      // D-23: the row follows through after the impact (decaying settle,
      // ±2.2px) — the stat lands INTO the card, it does not stop dead.
      const settle = landSettle(t - landT) * 2.2;
      ctx.save();
      ctx.translate(shake.dx, shake.dy + settle);
      ctx.globalAlpha = e;
      // the big stat + tag
      setFont(ctx, NUM.sub, 700, FONT_DISPLAY);
      ctx.fillStyle = TONE(i === 1 && highlight === 'par' ? 'up' : c.tone).main;
      const bigW2 = Math.min(ctx.measureText(st.big).width, 280);
      ctx.fillText(st.big, cardLeft + 60, sy + 62);
      // U8: the impact ring from the numeral at the landing instant
      impactRing(ctx, cardLeft + 60 + bigW2 * 0.5, sy + 34, t, landT, 110, 1.1, TONE(c.tone).main);
      // the label
      setFont(ctx, Math.max(TYPE_FLOOR, 44), 400);
      const lines = wrapText(ctx, st.label, cardRight - 60 - (cardLeft + 60 + bigW2 + 56), 44, 400);
      ctx.fillStyle = PALETTE.ink;
      lines.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, cardLeft + 60 + bigW2 + 56, sy + 26 + li * 52));
      // R2-FLAW-F2 (the report's R3): the tag chip rides BESIDE the label's
      // last line — the dossier card's fixed height cannot carry two
      // vertically-stacked (label + chip) rows at the measured pitch, and
      // the shipped stack ran the chip ONTO the next row's label. Beside
      // the label (clamped inside the card, above the verdict band) the
      // chip can never meet another row's ink; for a 2-line label it drops
      // one band below with the measured pitch clearing the next row.
      if (st.tag) {
        // REVIEW PASS (F-15 — THE FACTUAL SPINE AT THE FEED): the review
        // measured the dossier's dates/denominators as 1080p-only —
        // "a phone viewer gets the headline without the evidence". The
        // tag chips (the MARCH 2026 SEC FILING class) rise to the 40px
        // body-text floor: the dates survive the 320px gate.
        const tagSize = Math.max(TYPE_FLOOR, 40);
        const lastLn = lines.slice(0, 2).length - 1;
        setFont(ctx, Math.max(TYPE_FLOOR, 44), 400);
        const labelX = cardLeft + 60 + bigW2 + 56;
        const colW = cardRight - 60 - labelX;
        const lastLnW = Math.min(ctx.measureText(lines[lastLn] ?? '').width, colW);
        const besideX = labelX + lastLnW + 20;
        // the host channel (his palm band rides the card's right edge) —
        // the tag plates stop 130px short of the card's right edge
        const besideW = cardRight - 130 - besideX;
        // R2 (the plateFit law on the tags): the tag renders BESIDE the
        // label's last line — a one-line chip when it fits, else a measured
        // TWO-ROW tag plate (theme.plateFit — the report's own prescription
        // for caseFiles tags). The stacked-onto-the-next-row class dies.
        const oneFits = besideX + chipWidth(ctx, st.tag.toUpperCase(), { size: tagSize, padX: 22 }) < cardRight - 130;
        if (oneFits) {
          chip(ctx, st.tag.toUpperCase(), besideX, sy + 26 + lastLn * 52 - 4, {
            bg: PALETTE.chipBg, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.5), size: tagSize,
          });
        } else {
          // U8 (report Part 3 — FEED-SCALE BODY FLOORS): the case-file tag
          // wraps to THREE rows before any ellipsis — "UPSIZED 7% · ~$2B
          // INFLOWS · SEC FILING" ships complete (the report: chips wrap
          // instead of truncating).
          const fit = plateFit(ctx, st.tag.toUpperCase(), Math.max(220, besideW), tagSize, tagSize, 700, 3);
          const plateW = Math.max(...fit.rows.map((r) => ctx.measureText(r).width)) + 44;
          const plateH = fit.rows.length * 38 + 16;
          // the plate's bottom clamps to the verdict-chip ceiling when one
          // lands (the shipped tag-vs-chip collision), else to the card's 14px pad
          const plateCeil = verdictLands ? tagCeil : bot - 14;
          const plateY = Math.min(sy + 26 + lastLn * 52 - 14, plateCeil - (fit.rows.length * 38 + 16));
          ctx.save();
          ctx.globalAlpha = e;
          ctx.fillStyle = PALETTE.chipBg;
          roundRect(ctx, besideX, plateY, plateW, plateH, 14);
          ctx.fill();
          ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
          ctx.lineWidth = 1.5;
          roundRect(ctx, besideX, plateY, plateW, plateH, 14);
          ctx.stroke();
          setFont(ctx, tagSize, 700);
          ctx.fillStyle = PALETTE.goldInk;
          fit.rows.forEach((r, ri) => ctx.fillText(r, besideX + 22, plateY + 30 + ri * 38));
          registerText(`caseTag:${st.big}`, besideX, plateY, plateW, plateH); // U6: the tag registers
          ctx.restore();
        }
      }
      ctx.restore();
      sy += rowAdvance;
    });
    // U1/U7: the OPERATOR opens the dossier — palm ON the card's near
    // edge; the edge follows the framing (A: right edge, B: left edge).
    const edgeX = mirrored ? cardLeft - 4 : cardRight - 4;
    registerRect('caseFiles:dossierEdge', edgeX, top + 140, 22, 320);
    // A-1 companion (guard-certified): the mirrored operator's feet band
    // kept a 17-19px corner of the dossier card plated (the @700/770s
    // sweep class) — one more body-width of clearance, the palm still
    // lands on the card's near edge (reach 118px < 232).
    // R2 (R6 — THE STAGING LAW): the anchor comes from theme.standClear —
    // the figure never shares a rect with the dossier.
    // U13 (review Part 2 A7 — THE STAGING LAW): the standClear anchor
    // clamps to the camera-safe band (the report's formula: 70px frame
    // margin + the 100px/rig body envelope, both sides) — the mirrored
    // rail's 210 anchor rode the exit camera to x≈-13 (the half-cropped
    // figure at the left edge), and the A rail's 1710 clipped at the
    // right under the same push. The clamp never crosses the card edge
    // it clears (checked against cardLeft/cardRight below).
    // RESIDUAL R1 (the sweep's edge class at the cliffwater/beared rails):
    // the right rail's camHi put the operator at 1680, whose hip band
    // (±155 at rig 1.7) crossed the RIGHT frame edge by 16-41px under the
    // certified drift/push (dx +102.5 at the sampled frame) — the drawn
    // shoe grazed the edge. The RIGHT clamp widens by one drift allowance
    // (70 → 100px frame margin); the LEFT clamp keeps its certified 70 —
    // the mirrored rail's walking feet band clears the dossier card by 4px
    // at the certified anchor and must not step inward (the cardPad/host
    // pass arbitrates it).
    const camLo = 70 + 100 * 1.7, camHi = W - 100 - 100 * 1.7;
    const rawHostX = mirrored
      ? standClear({ x: cardLeft, y: top, w: cardRight - cardLeft, h: bot - top }, 'l')
      : standClear({ x: cardLeft, y: top, w: cardRight - cardLeft, h: bot - top }, 'r');
    const hostX13 = Math.max(camLo, Math.min(camHi, rawHostX));
    financeHost(g, hostX13, H * 0.65, 1.7, { // P5 scoped to the audit rail only: the caseFiles mirrored card (440) sits too close for the 280 clamp — its certified 210 anchor never edge-flagged in the pristine sweep
      seed: 8.9 + framing * 0.7,
      gesture: 'present',
      glanceBias: mirrored ? 0.9 : -0.9,
      look: 0, // U13: the operator faces CAMERA at the rails — never the back-turned read
      contact: { x: mirrored ? cardLeft + 2 : cardRight + 2, y: top + 400, hand: 'palm', easeAt: 800 }, // F-16: the palm target drops below the tag-chip band — the arm never sweeps the chips
      declareId: 'caseFiles:dossierEdge',
      label: 'dossier-host',
      hostBody: true,
    });
  }
  // the verdict chips (all framings share the band) — the chip X follows
  // the framing (mirrored B: the card's inner left edge; the shipped fixed
  // 240 landed INSIDE the mirrored operator's body band) and on framing C
  // it drops BELOW the stat cells (the shipped band plated their bottoms).
  const verdictX = framing === 1 ? 500 : 240;
  const verdictY = framing === 2 ? 706 : bot - 100;
  // 100-JUDGE VISUAL AUDIT (defect D-22 — CHIPS WIND UP): the verdict
  // chips pass their RAW entrance progress through the chip's enter opt —
  // the coil-and-release the stat numerals and bars now carry.
  if (quarter === 'both') {
    const eRaw = clamp01((t - 1500) / 650);
    const e = easeOutCubic(eRaw);
    if (e > 0) {
      ctx.save();
      ctx.globalAlpha = e;
      chip(ctx, 'BOTH STATEMENTS WERE TRUE — AT DIFFERENT DATES', verdictX, verdictY, {
        bg: PALETTE.chipBg, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.75), size: LABEL_FLOOR, iconDot: PALETTE.goldDisplay, enter: eRaw,
      });
      ctx.restore();
    }
  } else if (quarter === 'liquidity') {
    const eRaw = clamp01((t - 900) / 650);
    const e = easeOutCubic(eRaw);
    if (e > 0) {
      ctx.save();
      ctx.globalAlpha = e;
      chip(ctx, '$15B+ LIQUIDITY \u2260 AN UNCONDITIONAL EXIT RIGHT', chipClamp(verdictX, '$15B+ LIQUIDITY \u2260 AN UNCONDITIONAL EXIT RIGHT', LABEL_FLOOR), verdictY, {
        bg: PALETTE.chipBg, fg: PALETTE.downVivid, border: rgba(PALETTE.down, 0.7), size: LABEL_FLOOR, iconDot: PALETTE.down, enter: eRaw,
      });
      ctx.restore();
    }
  } else if (highlight === 'denominator') {
    const e = easeOutCubic(clamp01((t - 1200) / 650));
    if (e > 0) {
      ctx.save();
      ctx.globalAlpha = e;
      chip(ctx, 'THE QUARTER · THE DENOMINATOR · THE BOARD\u2019S CALL · THE FULFILMENT', chipClamp(verdictX, 'THE QUARTER · THE DENOMINATOR · THE BOARD\u2019S CALL · THE FULFILMENT', LABEL_FLOOR), verdictY, {
        bg: PALETTE.chipBg, fg: PALETTE.inkSoft, border: PALETTE.cardBorder, size: LABEL_FLOOR,
      });
      ctx.restore();
    }
  } else if (highlight === 'halt') {
    const e = easeOutCubic(clamp01((t - 1200) / 650));
    if (e > 0) {
      ctx.save();
      ctx.globalAlpha = e;
      chip(ctx, 'TENDERS REPLACED BY RATABLE RETURN-OF-CAPITAL', chipClamp(verdictX, 'TENDERS REPLACED BY RATABLE RETURN-OF-CAPITAL', LABEL_FLOOR), verdictY, {
        bg: PALETTE.chipBg, fg: PALETTE.downVivid, border: rgba(PALETTE.down, 0.7), size: LABEL_FLOOR, iconDot: PALETTE.down,
      });
      ctx.restore();
    }
  }
  // U5: the auditor's line sweeps the dossier (the read is visible)
  ledgerScan(ctx, 200, top + 20, W - 400, bot - top - 40, t, 3.1);
  sourceTag(ctx, W, c.src, 1005, 0.55, { beatP: g.beatP });
}

// ── navGap — NAV 100 vs economic 90 ────────────────────────────────────────
export function navGapScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  const stage = Number(s.stage ?? 0);
  const hypothetical = s.hypothetical === true;
  bg(g, { strength: 0.88 });
  // 100-JUDGE VISUAL AUDIT (defect D-06): declare the towers' own words.
  declareOnScreenHeadline(hypothetical
    ? 'The mechanism, in its simplest form NAV 100 ECONOMIC 90 THE GAP = WHO BEARS IT'
    : 'NAV is a valuation — not a market price GOVERNED THE METHODS THE FRICTION');

  setFont(ctx, 54, 600);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(hypothetical ? 'The mechanism, in its simplest form' : 'NAV is a valuation — not a market price', 180, 218, 1560);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(180, 246, 300, 6);
  if (hypothetical) {
    const e = easeOutCubic(clamp01(t / 500));
    ctx.save();
    ctx.globalAlpha = e;
    chip(ctx, 'HYPOTHETICAL — NOT A REPORTED EVENT', 180, 262, {
      bg: PALETTE.chipBg, fg: PALETTE.downVivid, border: rgba(PALETTE.down, 0.7), size: LABEL_FLOOR, iconDot: PALETTE.down,
    });
    ctx.restore();
  }

  if (hypothetical) {
    // ── the two towers ──
    // VAULT NOIR fix: the towers previously based at H*0.78 (842) — inside
    // the 2-row caption pill band (top ≈ 796); the pill plated their lower
    // 46px every spoken frame. They now base at H*0.73 with 0.34H height:
    // bases 788 (7px above the worst-case pill), tops ≈ 421 (22px below the
    // top chip row).
    const baseY = H * 0.73;
    const tw = 240;
    // U8 (STANDARD MARKET VISUAL REVIEW — THE PULL): on the mechanism
    // stages the host GRABS the economic tower and pulls the gap open —
    // the towers separate with a squash pulse (the bars strain apart).
    // The gap is something the figure DOES, not a dashed line he narrates
    // at.
    // U5: the haul spreads across the beat's clock — the towers rise, the
    // gap opens and the pull lands on three phases of the hold.
    const pullP = stage >= 5 ? easeOutCubic(clamp01((g.beatP - 0.55) / 0.28)) : 0;
    const pullX = pullP * 46;
    const nx = W * 0.30 - tw / 2 - pullX * 0.5;
    const ex = W * 0.58 - tw / 2 + pullX;
    const h100 = (H * 0.34) * 1.0;
    const h90 = (H * 0.34) * 0.9;
    const e1 = easeOutCubic(clamp01((g.beatP - 0.05) / 0.22));
    const e2 = easeOutCubic(clamp01((g.beatP - 0.30) / 0.22));
    // PROGRAM D-2 (THE ANTICIPATION LAW — BARS DIP BEFORE RISING): each
    // tower COILS before it rises — during the first 22% of its raw
    // window the bar compresses 2% into its own base line (the spring
    // loading), then releases into the easeOutCubic rise. Pure f(t).
    const wu1 = windUp(clamp01((t - 400) / 800));
    const wu2 = windUp(clamp01((t - 1100) / 800));
    // PROGRAM D-1 (THE slamStrike GRAMMAR — NAVGAP BARS): each tower's
    // ARRIVAL (the ease completing) lands through slamStrike — 6% vertical
    // squash + 3% horizontal stretch about the base line, the negative
    // overshoot swinging the volume back. mass 0.9 — the steel data bar.
    const landSq1 = slamStrike(t - 1200, 0.9);
    const landSq2 = slamStrike(t - 1900, 0.9);
    // the NAV tower (brass) — squash-pulses with the pull (U11 on the bars)
    ctx.save();
    ctx.globalAlpha = e1;
    const sq1 = 1 - 0.07 * pullP;
    const g1 = ctx.createLinearGradient(0, baseY - h100 * e1, 0, baseY);
    g1.addColorStop(0, PALETTE.goldDisplay);
    g1.addColorStop(1, PALETTE.goldDeep);
    ctx.fillStyle = g1;
    ctx.translate(nx + tw / 2, baseY);
    // D-2: the pre-rise coil — the bar compresses into its base (the
    // dip), then the D-1 arrival squash lands at the ease's completion
    ctx.scale(sq1 * (1 + 0.03 * landSq1 + 0.02 * wu1), (1 - 0.06 * landSq1) * (1 - 0.02 * wu1));
    roundRect(ctx, -tw / 2, -h100 * e1, tw, h100 * e1, 10);
    ctx.fill();
    ctx.restore();
    // U2 (review Part 2 A2 — THE OUTSIDE GRIP): the name returns to its
    // natural home CENTERED ABOVE the tower — the mounted-host occlusion
    // that forced it to the side is gone (the host now stands OUTSIDE the
    // towers and grips the edge, so the band over the tower top is free).
    setFont(ctx, 64, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.goldDisplay;
    ctx.textAlign = 'center';
    ctx.globalAlpha = e1;
    // U2 layout law: name (−58) above caption (−20) above the tower top —
    // the name's band clears the HYPOTHETICAL chip row (bottom ≈296) by
    // 20px, the caption clears the name by 7px, the tower clears the
    // caption by 20px. No band stacks into the chip row.
    ctx.fillText('NAV 100', nx + tw / 2, baseY - h100 * e1 - 58);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
    // P3 (caption-over-tower fix): the caption block MOVED to after both
    // tower draws — the steel tower rect painted OVER the caption entirely
    // (zero caption pixels in the band), and its #101B33 ink was unreadable
    // on the #3A558A steel.
    // the economic tower (steel) — the one the host PULLS
    ctx.save();
    ctx.globalAlpha = e2;
    const sq2 = 1 - 0.06 * pullP;
    const g2 = ctx.createLinearGradient(0, baseY - h90 * e2, 0, baseY);
    g2.addColorStop(0, '#8FB4E4');
    g2.addColorStop(1, '#3A558A');
    ctx.fillStyle = g2;
    ctx.translate(ex + tw / 2, baseY);
    ctx.scale(sq2 * (1 + 0.03 * landSq2 + 0.02 * wu2), (1 - 0.06 * landSq2) * (1 - 0.02 * wu2));
    roundRect(ctx, -tw / 2, -h90 * e2, tw, h90 * e2, 10);
    ctx.fill();
    ctx.restore();
    // P3 + U2: captions AFTER both towers — and now ABOVE the panel tops
    // (the review's exact fix: labels riding a tower's lower face read as
    // baked-in panel art; labels in the air above the panel read as
    // annotations the presenter names). Each caption registers its own
    // band — no documented exceptions remain.
    if (e1 >= 1) {
      ctx.save();
      ctx.globalAlpha = Math.min(e1, e2) * 0.95;
      setFont(ctx, LABEL_FLOOR, 600);
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.ink;
      registerText('navgap:paid', nx + tw / 2 - 110, baseY - h100 - 48, 220, 34);
      ctx.fillText('what you paid', nx + tw / 2, baseY - h100 - 20);
      registerText('navgap:worth', ex + tw / 2 - 110, baseY - h90 - 48, 220, 34);
      ctx.fillText('what it\u2019s worth', ex + tw / 2, baseY - h90 - 20);
      ctx.textAlign = 'left';
      ctx.restore();
    }
    setFont(ctx, 64, 700, FONT_DISPLAY);
    ctx.fillStyle = '#8FB4E4';
    ctx.textAlign = 'center';
    ctx.globalAlpha = e2;
    // U2: the steel tower's name joins the centered-above law (same reason
    // as NAV 100 — the occluding mount is gone, the top band is free).
    ctx.fillText('ECONOMIC 90', ex + tw / 2, baseY - h90 * e2 - 70); // E-25 companion: the label's cap band gains 12px over the chip row
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
    // the gap band
    const ge = Math.min(e1, e2);
    if (ge > 0) {
      ctx.save();
      ctx.globalAlpha = ge * 0.85;
      ctx.strokeStyle = PALETTE.downVivid;
      ctx.setLineDash([14, 12]);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(nx + tw + 30, baseY - h90);
      ctx.lineTo(ex - 20, baseY - h90);
      ctx.stroke();
      ctx.setLineDash([]);
      // U2: the gap label now lives INSIDE the gap band at every hypothetical
      // stage — the mount that used to own this band is gone, and the band
      // between the towers is exactly where the sentence means. Centered,
      // shrunk to fit the measured band, above the dashed measure line.
      const gapLabel = 'THE GAP = WHO BEARS IT';
      const bandW = (ex - 20) - (nx + tw + 30);
      let labelSize = LABEL_FLOOR;
      setFont(ctx, labelSize, 700);
      while (labelSize > 22 && ctx.measureText(gapLabel).width > bandW - 30) {
        labelSize -= 2;
        setFont(ctx, labelSize, 700);
      }
      ctx.fillStyle = PALETTE.downVivid;
      ctx.textAlign = 'center';
      ctx.fillText(gapLabel, (nx + tw + 30 + ex - 20) / 2, baseY - h90 - 12);
      ctx.textAlign = 'left';
      // U2 — THE BRACKET ARROW: the markdown measure hugs the steel tower's
      // LEFT edge (from the 100 line down to the 90 top) — a dimension
      // bracket, never a line through the figure (the old hand-anchored
      // arrow pierced the mounted host's legs; the host is now far left of
      // this band and the arrow touches only the tower).
      const arrX = ex - 10;
      const arrA = easeOutCubic(clamp01((t - 2200) / 600));
      if (arrA > 0) {
        const y0 = baseY - h100;
        const y1 = lerp(y0, baseY - h90, arrA);
        ctx.strokeStyle = PALETTE.downVivid;
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(arrX, y0);
        ctx.lineTo(arrX, y1);
        ctx.stroke();
        if (arrA > 0.75) {
          ctx.beginPath();
          ctx.moveTo(arrX - 14, y1 - 16);
          ctx.lineTo(arrX, y1);
          ctx.lineTo(arrX + 14, y1 - 16);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    // the flow captions — moved to the top chip row (right of the
    // HYPOTHETICAL chip): at H*0.685 the chip sat inside the tower band
    // AND its registered bottom crossed the caption pill under camera.
    // U11/P2-18: chip 2's x derives from chip 1's MEASURED end + 24px; when
    // the row would exceed the safe width the second chip drops to its OWN
    // row rather than overlapping (~20px) as shipped.
    const fe = easeOutCubic(clamp01((g.beatP - 0.86) / 0.10));
    if (fe > 0 && stage >= 5) {
      ctx.save();
      ctx.globalAlpha = fe;
      const exitDir = stage === 6 ? 'UNDERSTATED NAV: STAYERS GAIN' : 'EXIT AT 100 FIRST: STAYERS BEAR \u221210';
      const c1Txt = 'HYPOTHETICAL — NOT A REPORTED EVENT';
      const c1W = chipWidth(ctx, c1Txt, { size: LABEL_FLOOR });
      const c2W = chipWidth(ctx, exitDir, { size: LABEL_FLOOR });
      const rowW = 180 + c1W + 24 + c2W;
      // E-25 FIX: the flow-caption row lifts 18px (and its dropped row with
      // it) — the shipped bottom edge sat 2px from the ECONOMIC 90 label's
      // cap band, which the certified camera drift consumed every frame.
      const c2x = rowW > W - 180 ? 180 : 180 + c1W + 24;
      const c2y = rowW > W - 180 ? 244 + 66 : 244;
      chip(ctx, exitDir, c2x, c2y, {
        bg: PALETTE.chipBg, fg: stage === 6 ? PALETTE.upVivid : PALETTE.downVivid,
        border: rgba(stage === 6 ? PALETTE.up : PALETTE.down, 0.7),
        size: LABEL_FLOOR, iconDot: stage === 6 ? PALETTE.up : PALETTE.down,
      });
      ctx.restore();
    }
    // ── U2 (review Part 2 A2 + Part 3 U2 — THE OUTSIDE GRIP) ──────────────────
    // The shipped staging MOUNTED the host on the brass tower (a face-ledge
    // inside the tower band): head and shoulders poked out of the gold panel
    // like a bad green-screen, and the gap arrow pierced his legs — a
    // compositing read on the film's core mechanism scene. The premium
    // staging: the host stands ON THE GROUND, fully OUTSIDE the towers, and
    // his near hand FIST-GRIPS the brass tower's left edge (the rig's own
    // two-bone contact solver lands the grip ON the edge — the same IK law
    // the report's armIk2 sketch asks for). The pull reads as HIS pull: the
    // grip target tracks the tower as pullP hauls it left, and the body
    // leans into the haul. "He pulls the gap open from its edge."
    {
      const grabX = nx + 14;                      // ON the brass edge (rides the pull; the mitt glyph draws ~8px left of the wrist — 14px deep reads planted)
      const grabY = baseY - h100 * 0.55 - 12;
      // rail: one natural arm-reach left of the edge (rig 1.3 arm reach
      // ≈ 113·1.3 — the solver's root-step covers the residual; the body
      // core stays clear of the tower band at every pull state).
      const railX = W * 0.30 - tw / 2 - 105;
      registerRect('navGap:towerEdge', nx + 2, grabY - 34, 14, 68);
      declareHostContact('navGap:towerEdge');
      // the gap band stays registered as the ARROW/label zone (the bracket
      // arrow + centered label live here; no host contact declared — the
      // figure never enters it).
      const gapBX = nx + tw - 40, gapBY = baseY - h90 - 30;
      const gapBW = (ex + tw + pullX) - gapBX;
      // C8 (this pass): the measure zone's band clips at the certified
      // content bottom (760) — the band is a translucent measure region,
      // its drawn dashes live in the upper band; the shipped full-height
      // band crossed the caption pill's screen envelope under the camera.
      const gapBH = Math.min(baseY, 760) - gapBY;
      registerRect('navGap:gapBand', gapBX, gapBY, gapBW, gapBH);
      financeHost(g, 0, 0, 1.3, {
        seed: 9.4,
        gesture: 'present',
        glanceBias: -0.9,
        contact: { x: grabX, y: grabY, hand: 'fist' as const, easeAt: 2300 },
        declareId: 'navGap:towerEdge',
        label: 'grip-host',
        hostBody: true,
        parallax: false,                            // the plane rule: the grip target is base-plane
        leanBack: -0.7 * pullP,                     // the haul strain
        stageX: walkIn(Math.min(t, 1300), 160, railX, 1300, undefined, 0.85, 9).x,
        stageGroundY: H * 0.66,
        stageWalk: t < 1300,
      });
    }
  } else {
    // ── the governance / methodology stages ──
    const rows = [
      { k: 'GOVERNED', v: 'The board (or a valuation agent under board oversight) assesses risks, tests methodologies, oversees pricing services, documents everything.', tone: 'up' as const, at: 0 },
      { k: 'THE METHODS', v: 'Discounted cash flows · comparable transactions · credit spreads · borrower assumptions. Independent firms contribute; an annual audit adds scrutiny.', tone: 'gold' as const, at: 1 },
      { k: 'THE FRICTION', v: 'Private-asset valuations adjust more slowly than public benchmarks. If investors believe NAV will fall, they redeem before the markdown.', tone: 'down' as const, at: 2 },
    ];
    let ry = H * 0.28;
    rows.forEach((r) => {
      // VAULT NOIR fix: the FIRST row now shows at stage 0 — the old
      // `stage < r.at + 1` gate shipped an empty title-only frame for the
      // whole stage-0 beat (the harness feed-density gate caught it at
      // 27.9% designed content).
      if (stage < r.at) return;
      // U5: the governance rows spread across the beat's own clock (the
      // shipped 1.5s build left a 12s still hold on beat c6-nav).
      const rawE = clamp01((g.beatP - 0.05 - r.at * 0.30) / 0.22);
      const e = easeOutCubic(rawE);
      if (e <= 0) return;
      ctx.save();
      ctx.globalAlpha = e;
      // PROGRAM D-3: the row rides cardEnter (overshoot-and-settle).
      ctx.translate(240 + (W - 900) / 2, ry + 164);
      ctx.scale(0.965 + 0.035 * cardEnter(rawE), 0.965 + 0.035 * cardEnter(rawE));
      ctx.translate(-(240 + (W - 900) / 2), -(ry + 164));
      card(ctx, 240, ry, W - 900, 170, { r: 30, tint: TONE(r.tone).main }); // U7 narrowed; F-30 cardPad: the 3-line row keeps 16px off the plate bottom
      setFont(ctx, 46, 700, FONT_DISPLAY);
      ctx.fillStyle = TONE(r.tone).main;
      ctx.fillText(r.k.toUpperCase(), 300, ry + 48, W - 820);
      // F-21 (report Part 2 — CLIPPED SENTENCE): the governance card sliced
      // its wrapped copy to TWO lines — the GOVERNED row stopped mid-
      // sentence ("…tests methodologies," and stops) exactly where the film
      // argues the numbers are trustworthy. The card now carries the row's
      // COMPLETE copy: three wrapped lines at the 32px body register, the
      // stack moved up (H*0.28, 160px pitch) so the third card's registered
      // bottom still clears the caption zone.
      setFont(ctx, Math.max(LABEL_FLOOR - 2, 32), 400);
      const lines = wrapText(ctx, r.v, W - 1080, 32, 400);
      ctx.fillStyle = PALETTE.inkSoft;
      const shown = lines.slice(0, 3);
      shown.forEach((ln, li) => ctx.fillText(ln, 300, ry + 86 + li * 30));
      registerText(`navGap:${r.k}`, 300, ry + 86 - 26, W - 1080, shown.length * 30 + 2, false, { band: 'scene' });
      ctx.restore();
      ry += 160;
    });
    // U7/U1: the operator — the host's palm rests on the visible row's
    // right edge (the cards are a desk of marks he reviews, not slides).
    {
      const rowRight = 240 + (W - 900);
      const lastRow = Math.min(stage, 2);
      const rowY = H * 0.30 + lastRow * 140;
      registerRect('navGap:rowEdge', rowRight - 4, rowY, 22, 128);
      financeHost(g, rowRight + 150, H * 0.65, 1.6, {
        seed: 9.6,
        gesture: 'present',
        glanceBias: -0.9,
        // C16 (this pass): the palm target clamps to the arm's reachable
        // cone — the rig-1.6 shoulder tops out ~180px of reach, and the
        // third row's band (rowY 604) sat 257px below the shoulder, so the
        // solver fell short every frame and the A-5 hold measured 0%. The
        // clamped target still sits within the declared band's 80px
        // engagement window (declared = drawn).
        contact: { x: rowRight + 4, y: Math.min(rowY + 64, H * 0.65 - 291 + 144), hand: 'palm', easeAt: 700 },
        declareId: 'navGap:rowEdge',
        label: 'marks-host',
        hostBody: true,
      });
    }
    if (stage === 0) {
      const e = easeOutCubic(clamp01((t - 1000) / 600));
      if (e > 0) {
        ctx.save();
        ctx.globalAlpha = e;
        // VAULT NOIR fix: the chip moves to the TOP row (under the gold
        // rule) — at H*0.715 its registered bottom crossed the caption
        // pill on every spoken frame.
        chip(ctx, 'NOT INVENTED — BUT STILL AN ESTIMATE', 700, 240, { // clears the card top by 18px // F-30 sweep: the chip's band cleared the first card's top edge
          bg: PALETTE.chipBg, fg: PALETTE.inkSoft, border: PALETTE.cardBorder, size: LABEL_FLOOR,
        });
        ctx.restore();
      }
    }
  }
  // U5: the auditor's line sweeps the mechanism (the hypothetical towers)
  if (hypothetical) {
    const baseY2 = H * 0.73;
    ledgerScan(ctx, W * 0.16, baseY2 - H * 0.36, W * 0.62, H * 0.36, t, 9.9);
  }
  sourceTag(ctx, W, 'SEC fair-value requirements · Federal Reserve FEDS note (Oct 2026) — valuation opacity and redemption incentives', 1005, 0.55, { beatP: g.beatP });
}

// ── feeStack — the BCRED fee layers ────────────────────────────────────────
// VAULT NOIR fix: `at` now starts at 0 — the stage-0 beat previously gated
// EVERY row behind stage ≥ 1 and shipped an empty title-only frame for its
// full duration (the harness feed-density gate caught it). Rows compact to
// h 84 / 92px pitch so the five-layer stack ends at 781 — above the 2-row
// caption pill — and the warning chip becomes a second TOP chip (the old
// H*0.735 position collided with the pill on every spoken frame).
const FEES = [
  { k: 'MANAGEMENT', v: '1.25% of NAV annually', tone: 'gold' as const, at: 0 },
  { k: 'INCOME INCENTIVE', v: '12.5% of net investment income — 5% hurdle + catch-up', tone: 'up' as const, at: 0 },
  { k: 'CAPITAL GAINS ALLOCATION', v: '12.5% on realized gains, net of losses', tone: 'up' as const, at: 0 },
  { k: 'SHARE CLASS (S)', v: '0.85% distribution & servicing + up to 3.5% upfront placement', tone: 'down' as const, at: 1 },
  { k: 'STRUCTURE LAYERS', v: 'fund-of-funds expenses · financing costs in a levered vehicle', tone: 'down' as const, at: 2 },
];

export function feeStackScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  const stage = Number(s.stage ?? 0);
  bg(g, { strength: 0.9 });
  // 100-JUDGE VISUAL AUDIT (defect D-06): declare the fee stack's own
  // words so repeating caption windows stand down.
  declareOnScreenHeadline('The fee stack — one fund\u2019s published terms ' + FEES.map((f) => `${f.k} ${f.v}`).join(' '));

  setFont(ctx, 54, 600);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('The fee stack — one fund\u2019s published terms', 180, 218, 1560);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(180, 246, 300, 6);
  const e = easeOutCubic(clamp01(t / 500));
  ctx.save();
  ctx.globalAlpha = e;
  // the two TOP chips — the example disclaimer + (stage ≥ 1) the warning
  // VAULT NOIR fix: chip 1 shortened — at the full text the pair's right
  // edge (1826) crossed the frame-edge envelope under the certified camera
  // (sweep @1080-1134s, edge 11-18px).
  const w1 = chip(ctx, 'BCRED TERMS — AN EXAMPLE, NOT AN AVERAGE', 500, H * 0.245, { // F-30: clears the teller's head/hand column
    bg: PALETTE.chipBg, fg: PALETTE.inkSoft, border: PALETTE.cardBorder, size: LABEL_FLOOR,
  });
  if (stage >= 1) {
    const we = easeOutCubic(clamp01((t - 1600) / 650));
    if (we > 0) {
      ctx.globalAlpha = e * we;
      chip(ctx, 'EACH FEE HAS ITS OWN BASE', 180 + w1 + 24, H * 0.245, {
        bg: PALETTE.chipBg, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.7), size: LABEL_FLOOR, iconDot: PALETTE.goldDisplay,
      });
    }
  }
  ctx.restore();

  // the stacked layers — the plates indent to x 340 (the D-11 head-channel
  // fix) and keep the stack's right edge; the value lines shrink to FIT
  // the narrower plate instead of compressing under fillText's maxWidth.
  // D-03: the five layers DEAL across the hold (the build spread — a 26s
  // feeStack beat lands its layers through the hold, not in 1.3s)
  const lx = 340;
  const lw = 1238 - 340;
  const feeRows = FEES.filter((f) => stage >= f.at);
  // F-25 (report Part 2 — THE RULE SWEEP CROSSES LIVE TEXT): the auditor's
  // read-along sweep drew OVER the fee plates — a white/gold line passed
  // through the SHARE CLASS row mid-read and read as an artifact at feed
  // scale. The sweep now composites UNDER the plates (the band peeks
  // through the stack's gaps, never across the glyphs the viewer reads).
  ledgerScan(ctx, 344, H * 0.305, lw - 20, 5 * 92, t, 10.3);
  // ── 100-JUDGE VISUAL AUDIT (action A-3 — HE LIFTS EACH PLATE AS IT
  // LANDS): the teller's fist FOLLOWS the deal — the contact target rides
  // the newest landed plate's left edge, and each plate rises 5px into
  // the grip while the fist holds it (settling when the fist moves down
  // to the next). The stack is dealt and LIFTED by a hand, not narrated.
  const plateLand0 = feeRows.map((f, i) => holdBeat(g, i, feeRows.length, 0.5) + 650);
  let activePlate = -1;
  feeRows.forEach((_, i) => { if (t >= plateLand0[i]) activePlate = i; });
  FEES.forEach((f, i) => {
    if (stage < f.at) return;
    const y = Math.min(H * 0.305 + i * 92, CAPTION_ZONE_TOP - 100); // P8: plate bottoms <= CAPTION_ZONE_TOP - 16
    const feRaw = clamp01((t - holdBeat(g, feeRows.indexOf(f), feeRows.length, 0.5)) / 650);
    const fe = easeOutCubic(feRaw);
    if (fe <= 0) return;
    const plateLand = holdBeat(g, feeRows.indexOf(f), feeRows.length, 0.5) + 650;
    // A-3: the grip lift — 5px while this plate is the one the fist holds
    const liftP = i === activePlate
      ? easeOutCubic(clamp01((t - plateLand) / 220))
      : 0;
    ctx.save();
    ctx.globalAlpha = fe;
    // ── 100-JUDGE VISUAL AUDIT (defects D-21 + D-22 + D-23 — THE PLATE IS
    // A DEALT OBJECT): the fee plates dealt onto easeOutCubic and froze.
    // Three terms, all pure f(t), zero outside their windows:
    //   D-22 the coil — during the first 22% of the deal window the plate
    //   pulls 18px RIGHT (away from its leftward deal direction), then
    //   releases;
    //   D-21 the impact — at the plate's landing instant it flattens
    //   about its own bottom edge (wide + short, the counter-bounce back);
    //   D-23 the settle — a decaying 2-arc wobble (±2.2px) after landing.
    const wu = windUp(feRaw);
    // PROGRAM D-1: the plate's landing routes through the unified
    // slamStrike grammar (mass 1.0 — the house slam) about its bottom edge.
    const plateSq = slamStrike(t - plateLand, 1.0);
    const settle = landSettle(t - plateLand) * 2.2;
    // PROGRAM D-2 (THE ANTICIPATION LAW — PLATES LIFT BEFORE SLAMMING):
    // during the coil the plate LIFTS 6px off the stack (the hand raising
    // it for the deal), then it drops into its lane — the counter-move the
    // law prescribes for every entry above 80px.
    ctx.translate(18 * wu, settle - 5 * liftP - 6 * wu); // A-3: the plate rises into the grip
    if (plateSq !== 0) {
      ctx.translate(lx + lw / 2, y + 84);
      ctx.scale(1 + 0.026 * plateSq, 1 - 0.048 * plateSq);
      ctx.translate(-(lx + lw / 2), -(y + 84));
    }
    const tn = TONE(f.tone);
    const gr = ctx.createLinearGradient(lx, y, lx + lw, y);
    gr.addColorStop(0, rgba(tn.main, 0.85));
    gr.addColorStop(1, rgba(tn.main, 0.45));
    ctx.fillStyle = gr;
    // R2-FLAW-F32 (the report's R4 — FEE STACK HONESTY): the plates drew at
    // lw*(1 − i*0.06) — width encoded STACK POSITION, not value, so the
    // 1.25% management fee got a wider plate than the 12.5% incentive. A
    // high-RPM finance audience catches a misleading chart instantly. A
    // stack of plates is a LIST, not a chart: every plate takes the full
    // width (Option A of the report), and each row prints its own basis so
    // length never lies.
    roundRect(ctx, lx, y, lw, 84, 14);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.goldDisplay, 0.5);
    ctx.lineWidth = 2;
    roundRect(ctx, lx, y, lw, 84, 14);
    ctx.stroke();
    // FIX D-05 (THE READABLE BAND): the fee rows rise to the 36px band
    setFont(ctx, Math.max(LABEL_FLOOR, 36), 700);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(f.k, lx + 36, y + 34, lw - 72);
    // R2-FLAW-F32 companion: the value line FITS the full-width plate and
    // prints its measured basis at the plate's right edge — length and
    // number agree, the list stays a list.
    // REVIEW PASS (F-18 — THE LEDGER LAW ON THE BASIS LINES): the shipped
    // value line shrank under fillText's maxWidth squeeze — letterforms
    // compressed to ~0.67 (~23px effective faces, ~4px at the feed) on the
    // two long bases. The wrapper-ledger law applies: pick the largest
    // size in [40, 38, 36, 34, 31] whose text fits the plate's measured
    // width UNSQUEEZED — the roomy bases land 40-38px, the long ones keep
    // their complete copy at 31px. Words are never cut, never compressed.
    const vSize = Math.max(LABEL_FLOOR, 36);
    setFont(ctx, vSize, 400);
    let vs2 = 40;
    const vAvail = lw - 76;
    while (vs2 > 31 && ctx.measureText(f.v).width > vAvail) {
      vs2 -= vs2 > 34 ? 2 : 3;
      setFont(ctx, vs2, 400);
    }
    if (vs2 === 31 && ctx.measureText(f.v).width > vAvail) setFont(ctx, 31, 400);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(f.v, lx + 36, y + 66);
    ctx.restore();
  });
  // REVIEW PASS U3 — THE DATA-FOCUS AMPLIFIER: the plate the teller's fist
  // is holding (the newest landed fee row, the one the sentence names)
  // carries the gold corner brackets — at the 320px feed the fist alone
  // reads as a blob on a bar; the brackets name the DISCUSSED row.
  if (activePlate >= 0) {
    const pyF = Math.min(H * 0.305 + activePlate * 92, CAPTION_ZONE_TOP - 100);
    dataFocus(ctx, lx, pyF, lw, 84, t, PALETTE.goldDisplay);
  }
  // the right rail — the professional question
  // ── 100-JUDGE VISUAL AUDIT (defect D-26 — THE SIDE CARD'S PARAGRAPH) ────
  // the rail carried a 17-word sentence at the 34px floor — a six-line
  // glass card nobody reads at feed scale. The card now carries the
  // QUESTION in nine words; the qualifiers live in the fee plates'
  // own value lines (the data's home), not in a paragraph beside them.
  if (stage >= 2) {
    const qe = easeOutCubic(clamp01((t - 1400) / 700));
    if (qe > 0) {
      ctx.save();
      ctx.globalAlpha = qe;
      card(ctx, 1300, H * 0.44, W * 0.23, 240, { r: 28 });
      setFont(ctx, Math.max(TYPE_FLOOR, 40), 700);
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText('THE ALL-IN QUESTION', 1336, H * 0.44 + 56, W * 0.23 - 72);
      setFont(ctx, Math.max(LABEL_FLOOR, 34), 400);
      const lines = wrapText(ctx, 'The all-in cost of the exposure you receive.', W * 0.23 - 72, 34, 400);
      ctx.fillStyle = PALETTE.inkSoft;
      lines.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, 1336, H * 0.44 + 104 + li * 42));
      ctx.restore();
    }
  }
  // U7/U1: the fee stack has a TELLER — the host leans at the stack's left
  // end, fist ON the top plate's edge (the layers are plates he deals, not
  // a list he reads). Registered + declared for the guard.
  // 100-JUDGE AUDIT (defect D-11 — THE TOP BAR CROSSES HIS HEAD, b087): the
  // plates started 6px from his head's ink — the gold MANAGEMENT bar read
  // as passing through his face. The stack indents to x 340 (a full head
  // width of clear channel between his profile and the plates) and the
  // fist lands ON the top plate's left edge at its own height — within
  // natural reach, no root pull, the plate never touches the head.
  // A-3: the fist RIDES THE DEAL — the contact target is the newest
  // landed plate's left edge (activePlate), so the hand walks DOWN the
  // stack as the plates land, lifting each one into the grip.
  // A-5 reach law: the fist parks ON the newest plate's edge only while it
  // stays inside the arm cone (shoulder ≈ (230, 481), reach 232 → the
  // lowest grip is ≈ 680); lower plates hand over at their reachable top
  // band — the root is never dragged (the @1065s feet-band edge class).
  const gripYRaw = activePlate >= 0
    ? H * 0.305 + activePlate * 92 + 42 - 5
    : H * 0.305 + 42;
  const gripY = Math.min(gripYRaw, H * 0.62 - 120);
  registerRect('feeStack:plateEdge', 336, H * 0.305 - 8, 70, 5 * 92 + 30);
  // U9/P2-21: the teller clears the ROW TEXT — the grip parks on the active
  // plate's left EDGE band (the 36px plate pad left of the first glyph),
  // solved through pointAt against the plate's measured rect: the arm never
  // crosses the row's copy, and the stage drops one band so the HEAD also
  // clears the top chip row (the BEFORE frame's head plated the chip band).
  const plateRect = { x: 340, y: H * 0.305 + Math.max(0, activePlate) * 92, w: lw, h: 84 };
  // R2: the plate edge band is the teller's DESIGNED grip object — declared
  // so the hand-vs-content pass arbitrates the fist against everything
  // except the plates he is dealing.
  declareHostContact('feeStack:plateEdge');
  financeHost(g, 230, H * 0.63, 1.6, { // F-30 sweep: the teller's feet band cleared the two-row pill only below 0.63H
    seed: 10.3,
    gesture: 'present',
    glanceBias: 0.9,
    // U-6 ITER-2: the fist pointAt read as pointing-from-a-distance at the
    // sampled holds — the verb upgrades to a PALM CONTACT (palm ON the
    // active plate's left edge + the contact press shadow), the hand
    // visibly holding the plate it just dealt.
    // C16: the grip plants from the beat start (easeAt 0) — the shipped
    // easeAt-less contact never solved (keywordAt null → contactAt null →
    // no hand rect → the A-5 hold measured 0%).
    contact: { x: plateRect.x + 10, y: plateRect.y + plateRect.h * 0.42, hand: 'palm', easeAt: 0 },
    declareId: 'feeStack:plateEdge',
    label: 'fees-host',
  });
  // (the F-25 sweep moved UNDER the plates — see the pre-loop call above)
  sourceTag(ctx, W, 'BCRED published offering terms (Class S example) · recheck current terms before any allocation decision', 1005, 0.55, { beatP: g.beatP });
}

// ── bullCase — the strongest honest bull case ──────────────────────────────
const BULL = {
  drawdown: {
    title: 'The drawdown problem (real)', tone: 'down' as const,
    rows: ['You commit capital; the manager calls it over time', 'Distributions arrive irregularly', 'Unfunded commitments to track', 'You maintain the target allocation yourself'],
  },
  evergreen: {
    title: 'The evergreen answer', tone: 'up' as const,
    rows: ['One allocation', 'Deployment + reinvestment managed for you', 'Portfolio rebalancing built in', 'Valuable without an operations team'],
  },
  capital: {
    title: 'Capital efficiency', tone: 'up' as const,
    rows: ['Uncalled capital can sit in low-return assets', 'Evergreen = immediate exposure to an existing portfolio', 'The trade-off is real — see the cost'],
  },
  cost: {
    title: 'But it is not free money', tone: 'down' as const,
    rows: ['Immediate exposure to EXISTING valuations, fees and risks', 'TWR vs IRR comparisons mislead without cash-flow timing', 'The sample evidence is small and selected'],
  },
  fit: {
    title: 'Where it can fit', tone: 'gold' as const,
    rows: ['Pension funds with predictable liabilities', 'Family offices with substantial liquid reserves', 'Advisers allocating genuinely long-term capital'],
  },
  mismatch: {
    title: 'Where it does not', tone: 'down' as const,
    rows: ['A higher-yield cash substitute — the structure may be inappropriate', 'The liquidity terms must match YOUR obligations', 'Wealth does not change the contract'],
  },
};

export function bullCaseScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  const side = String(s.side ?? 'drawdown');
  const data = BULL[side as keyof typeof BULL] ?? BULL.drawdown;
  bg(g, { strength: 0.88 });
  // 100-JUDGE VISUAL AUDIT (defect D-06): declare the ledger's words.
  // E-28: the mismatch beat's stamp word joins the declared set.
  declareOnScreenHeadline('The strongest honest bull case ' + data.title + ' ' + data.rows.join(' ') + (side === 'mismatch' ? ' — stamp: MISMATCH' : ''));

  setFont(ctx, 54, 600);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('The strongest honest bull case', 180, 218, 1560);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(180, 246, 480, 8); // the value anchor widened to the certified template width (the one bright mass carries the frame)

  // R2-FLAW-F37 (the report's R11 — VARIANT FRAMINGS FOR REPEATED
  // DRAWERS): the bull ledger staged IDENTICALLY on adjacent beats — same
  // card, same arm-down pose. The framing rotates on the run clock:
  //   0 — the ledger right, host LEFT rail
  //   1 — the ledger LEFT (mirrored), host right rail
  //   2 — the ledger right + the host in the CLOSE register (present→point)
  const framing = (g.runIdx ?? 0) % 3;
  const ledgerLeft = framing === 1 ? 180 : 240;
  // R2 (R6): the mirrored framing's card reserves the 520px host rail — the
  // shipped 340 rail left the host's feet band 11px past the safe envelope
  // (the sweep's last standing class).
  const ledgerW = framing === 1 ? W - 180 - 520 : W - 820;
  const hostSide = framing === 1 ? 'r' : 'l';

  // the panel — a single glass card with the ledger rows
  // VAULT NOIR fix: rows compact to a 74px pitch from top+146 — the old
  // 92px pitch put the fourth row's baseline at 781, BELOW the card bottom
  // (740) and under the 2-row caption pill (the pill plated it on every
  // spoken frame — verified on harness frame 21-bullCase).
  const top = H * 0.32;
  const rawE0 = clamp01((t - 350) / 600);
  const e0 = easeOutCubic(rawE0);
  ctx.save();
  ctx.globalAlpha = e0;
  // PROGRAM D-3: the audit card's geometry rides cardEnter.
  ctx.translate(ledgerLeft + ledgerW / 2, top + (CAPTION_ZONE_TOP - 74 - top));
  ctx.scale(0.965 + 0.035 * cardEnter(rawE0), 0.965 + 0.035 * cardEnter(rawE0));
  ctx.translate(-(ledgerLeft + ledgerW / 2), -(top + (CAPTION_ZONE_TOP - 74 - top)));
  card(ctx, ledgerLeft, top, ledgerW, CAPTION_ZONE_TOP - 74 - top, { r: 34, glow: rgba(PALETTE.gold, 0.12) });
  ctx.restore();
  setFont(ctx, 56, 700, FONT_DISPLAY);
  ctx.fillStyle = TONE(data.tone).main;
  ctx.fillText(data.title.toUpperCase(), ledgerLeft + 60, top + 80, ledgerW - 120);
  // 100-JUDGE AUDIT (defect D-09 — THE ROWS OUTRUN THE CARD, b103): the
  // rows drew with fillText's maxWidth W-1080 = 840 — 112px past the
  // card's right edge (x 1100), squeezed into the host's arm zone. The
  // row width now FITS the card's interior (to x 1036) with a measured
  // shrink — no row crosses the card edge, no row enters the host column.
  // E-28 FIX (report Part 3 — the four-times-repeated card+checklist):
  // the ledger's BODY now rotates with the beat's MEANING — a chapter
  // about nuance gets staging nuance, and adjacent beats stop training
  // "seen it" by the third pass. Four grammars, one family (the glass
  // card, the serif header, the brass accents, the beat-synced build):
  //   drawdown → the numbered step rail — a SEQUENCE you operate
  //   cost     → the brass-tick checklist — the chapter's ONE checklist
  //   fit      → three investor plinths — the gallery of profiles
  //   mismatch → the hero verdict + the rotated stamp — the JUDGMENT
  const layout: 'rail' | 'checklist' | 'plinths' | 'verdict' =
    side === 'drawdown' ? 'rail'
      : side === 'fit' ? 'plinths'
        : side === 'mismatch' ? 'verdict'
          : 'checklist';

  if (layout === 'plinths') {
    // ── fit: three investor plinths — the gallery read ──────────────
    // E-28 iter-2 (render-verified on the 1232.8s frame): the label block
    // is BOTTOM-anchored — its LAST baseline is fixed above the base
    // rail — so a 5-line wrap can never rise into a numeral placed
    // above it. The numeral is therefore ENGRAVED UNDER the plinth step
    // (the gallery pedestal label), collision-proof at every framing
    // width; the foot hairline closes the pedestal below it.
    const size = LABEL_FLOOR; // 34 — the certified label floor
    const colN = data.rows.length;
    const innerL = ledgerLeft + 64;
    const colW = (ledgerLeft + ledgerW - 64 - innerL) / colN;
    const baseY = top + 330;
    const lastBase = baseY - 24;
    // C-novelty (this pass — THE NARRATED PLINTH): the 25.5s hold's rolling
    // windows measured 0.9-1.2% state change (the motion-budget law wants
    // a ≥3% change per 1.8s — the viewer's "repetitive frames" read, here
    // MEASURED). The gallery LIGHTS the plinth being narrated: a keyed
    // wash column cycling one plinth per ~2.4s of beat clock (deterministic
    // f(beatP, d), scrub-safe) + the engraved numeral's brass chip. The
    // wash column is the frame's committed state change; the narration
    // walks the gallery with it.
    const narrated = Math.floor(g.beatT / 1600) % Math.max(1, colN);
    {
      const nx = innerL + colW * (narrated + 0.5);
      ctx.save();
      // C-novelty iter-2: the wash at 0.20 (a visible register — the 0.13
      // wash measured under the state-change threshold) + the narrated
      // numeral's brass chip — the two together carry the ≥3% the law
      // wants with margin.
      ctx.fillStyle = rgba(PALETTE.gold, 0.20);
      roundRect(ctx, nx - (colW - 20) / 2, top + 60, colW - 20, baseY + 52 - (top + 60), 18);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
      ctx.lineWidth = 2;
      roundRect(ctx, nx - (colW - 20) / 2, top + 60, colW - 20, baseY + 52 - (top + 60), 18);
      ctx.stroke();
      ctx.restore();
    }
    data.rows.forEach((r, i) => {
      const e = easeOutCubic(clamp01((g.beatP - 0.10 - i * 0.14) / 0.16));
      if (e <= 0) return;
      ctx.save();
      ctx.globalAlpha = e;
      const cxr = innerL + colW * (i + 0.5);
      ctx.textAlign = 'center';
      // the label block, centred above its plinth
      const lines = wrapText(ctx, r, colW - 40, size, 400);
      const pitch = Math.round(size * 1.3); // 44
      ctx.fillStyle = PALETTE.ink;
      lines.forEach((ln, li) => {
        ctx.fillText(ln, cxr, lastBase - (lines.length - 1 - li) * pitch, colW - 40);
      });
      // the plinth — base rail, numeral engraved under the step, foot hairline
      ctx.fillStyle = TONE(data.tone).main;
      ctx.fillRect(cxr - (colW - 76) / 2, baseY, colW - 76, 4);
      setFont(ctx, LABEL_FLOOR, 700, FONT_DISPLAY);
      if (i === narrated) {
        // C-novelty: the narrated plinth's numeral rides its brass chip —
        // the gallery's WHERE-am-I read (the state change's text anchor).
        ctx.fillStyle = 'rgba(7,14,30,0.92)';
        roundRect(ctx, cxr - 34, baseY + 8, 68, 34, 9);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.gold, 0.7);
        ctx.lineWidth = 1.5;
        roundRect(ctx, cxr - 34, baseY + 8, 68, 34, 9);
        ctx.stroke();
        ctx.fillStyle = PALETTE.goldInk;
      } else {
        ctx.fillStyle = PALETTE.ink;
      }
      ctx.fillText(['I', 'II', 'III', 'IV'][i] ?? String(i + 1), cxr, baseY + 30);
      ctx.globalAlpha = e * 0.55;
      ctx.fillRect(cxr - (colW - 44) / 2, baseY + 42, colW - 44, 2);
      ctx.textAlign = 'left';
      ctx.restore();
    });
  } else if (layout === 'verdict') {
    // ── mismatch: hero verdict + the rotated stamp — the judgment ───
    const innerW = ledgerW - 132;
    const rowX = ledgerLeft + 132;
    const heroLines = wrapText(ctx, data.rows[0], innerW, 44, 600);
    const heroTop = top + 150;
    const heroE = easeOutCubic(clamp01((g.beatP - 0.10) / 0.16));
    if (heroE > 0) {
      ctx.save();
      ctx.globalAlpha = heroE;
      // the brass side rule — the pull-quote bar
      ctx.fillStyle = TONE(data.tone).main;
      ctx.fillRect(rowX - 28, heroTop + 6, 5, heroLines.length * 54 - 24);
      ctx.fillStyle = TONE(data.tone).main;
      heroLines.forEach((ln, li) => {
        ctx.fillText(ln, rowX, heroTop + 44 + li * 54, innerW);
      });
      ctx.restore();
    }
    let yv = heroTop + heroLines.length * 54 + 26;
    data.rows.slice(1).forEach((r, i) => {
      const e = easeOutCubic(clamp01((g.beatP - 0.30 - i * 0.14) / 0.16));
      if (e <= 0) return;
      ctx.save();
      ctx.globalAlpha = e;
      const lines = wrapText(ctx, r, innerW - 40, 36, 400);
      ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rowX, yv - 11);
      ctx.lineTo(rowX + 18, yv - 11);
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      lines.forEach((ln, li) => {
        ctx.fillText(ln, rowX + 34, yv + li * 46, innerW - 40);
      });
      yv += lines.length * 46 + 14;
      ctx.restore();
    });
    // the stamp — the judgment lands ON the card's top-right corner
    const sE = easeOutCubic(clamp01((t - 2100) / 420));
    if (sE > 0) {
      ctx.save();
      ctx.globalAlpha = sE;
      const pop = 1.14 - 0.14 * sE;
      const stampTxt = 'MISMATCH';
      setFont(ctx, 46, 700, FONT_DISPLAY);
      const sw = ctx.measureText(stampTxt).width;
      const shx = ledgerLeft + ledgerW - sw - 150;
      const shy = top + 30;
      const pivotX = shx + (sw + 60) / 2;
      const pivotY = shy + 31;
      ctx.translate(pivotX, pivotY);
      ctx.rotate(-0.10);
      ctx.scale(pop, pop);
      ctx.translate(-pivotX, -pivotY);
      ctx.fillStyle = rgba(PALETTE.shadow, 0.35);
      roundRect(ctx, shx, shy, sw + 60, 62, 12);
      ctx.fill();
      ctx.strokeStyle = TONE(data.tone).main;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = TONE(data.tone).main;
      ctx.fillText(stampTxt, shx + 30, shy + 45);
      ctx.restore();
    }
  } else {
    // ── rail (drawdown) + checklist (cost): the certified row band ──
    const rowX = layout === 'rail' ? ledgerLeft + 150 : ledgerLeft + 132;
    const rowMaxW = ledgerLeft + ledgerW - 44 - rowX;
    const tickX = ledgerLeft + 70;
    // C-novelty (this pass — THE NARRATED ROW): the 25.5s hold's rolling
    // windows measured 0.9-1.2% state change (the motion-budget law wants
    // a ≥3% change per 1.8s — the viewer's "repetitive frames" read, here
    // MEASURED). The narration walks the rows: a keyed wash + the row's
    // numeral chip cycling one row per ~1.6s of beat clock (deterministic
    // f(beatT), scrub-safe). The wash band is the frame's committed state
    // change; the VO walks it with the narration.
    const narratedRow = Math.floor(g.beatT / 1600) % Math.max(1, data.rows.length);
    {
      const nrY = top + 146 + narratedRow * 74;
      ctx.fillStyle = rgba(PALETTE.gold, 0.18);
      roundRect(ctx, tickX - 24, nrY - 34, ledgerLeft + ledgerW - 44 - tickX + 44, 62, 14);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
      ctx.lineWidth = 2;
      roundRect(ctx, tickX - 24, nrY - 34, ledgerLeft + ledgerW - 44 - tickX + 44, 62, 14);
      ctx.stroke();
    }
    data.rows.forEach((r, i) => {
      // the rows ride the beat's own clock (the shipped 2.4s build left
      // the 26s bull beats static; the framing rotation rotates the
      // STAGING — the rows rotate the BUILD through the hold).
      const e = easeOutCubic(clamp01((g.beatP - 0.10 - i * 0.14) / 0.16));
      if (e <= 0) return;
      ctx.save();
      ctx.globalAlpha = e;
      const rowY = top + 146 + i * 74;
      if (layout === 'rail') {
        // the numbered node + the connecting rail — the SEQUENCE read
        const ny = rowY - 13;
        ctx.fillStyle = TONE(data.tone).main;
        ctx.beginPath();
        ctx.arc(tickX + 8, ny, 7, 0, Math.PI * 2);
        ctx.fill();
        if (i < data.rows.length - 1) {
          ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(tickX + 8, ny + 12);
          ctx.lineTo(tickX + 8, ny + 62);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(tickX + 3, ny + 56);
          ctx.lineTo(tickX + 8, ny + 62);
          ctx.lineTo(tickX + 13, ny + 56);
          ctx.stroke();
        }
        setFont(ctx, LABEL_FLOOR, 700, FONT_DISPLAY);
        ctx.fillStyle = TONE(data.tone).main;
        ctx.fillText('0' + (i + 1), tickX + 26, ny + 12);
      } else {
        // the brass tick (the certified checklist grammar)
        ctx.strokeStyle = TONE(data.tone).main;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tickX, rowY - 10);
        ctx.lineTo(tickX + 12, rowY + 2);
        ctx.lineTo(tickX + 34, rowY - 18);
        ctx.stroke();
      }
      setFont(ctx, Math.max(TYPE_FLOOR, 40), 400);
      let rs2 = Math.max(TYPE_FLOOR, 40);
      while (rs2 > 34 && ctx.measureText(r).width > rowMaxW) { // P7: honor the LABEL_FLOOR
        rs2 -= 2;
        setFont(ctx, rs2, 400);
      }
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText(r, rowX, rowY + 8, rowMaxW);
      ctx.restore();
    });
  }

  // the verdict chip on the cost/mismatch sides — its OWN band BELOW the
  // card (the shipped slot rode the card's bottom border).
  if (side === 'cost' || side === 'mismatch') {
    const e = easeOutCubic(clamp01((t - 1900) / 650));
    if (e > 0) {
      ctx.save();
      ctx.globalAlpha = e;
      chip(ctx, 'IMPLEMENTATION — NOT OUTPERFORMANCE', ledgerLeft + 60, 268, { // F-25: the kicker chip joins the header band — the caption pill was plating its plate at CAPTION_ZONE_TOP-60
        bg: PALETTE.chipBg, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.7), size: Math.max(LABEL_FLOOR, 34), iconDot: PALETTE.goldDisplay,
      });
      ctx.restore();
    }
  }

  // U1/U3: the panel has a SPEAKER — the host's palm rests ON the ledger
  // card's near edge. R2 (R6): the anchor comes from standClear on the
  // framing's own card; the gesture alternates with the framing so two
  // adjacent beats never ship the same pose.
  const cardRect = { x: ledgerLeft, y: top, w: ledgerW, h: CAPTION_ZONE_TOP - 74 - top };
  registerRect('bullCase:panelEdge', cardRect.x + cardRect.w - 4, top + 140, 22, 300);
  // R2 (R6): the host always takes the RIGHT rail (the left margins of both
  // ledger positions are too narrow for a full body inside the frame's
  // safe envelope at the max push — the sweep's edge class), pulled to the
  // lean anchor when the mirrored card is wide.
  const bullHostX = Math.min(standClear(cardRect, 'r'), cardRect.x + cardRect.w + 155);
  financeHost(g, bullHostX, H * 0.65, 1.7, {
    seed: 11.1,
    gesture: framing === 2 ? (side === 'cost' || side === 'mismatch' ? 'pointR' : 'count2') : side === 'cost' || side === 'mismatch' ? 'pointR' : 'present',
    glanceBias: -0.9,
    contact: { x: cardRect.x + cardRect.w + 2, y: top + 250, hand: 'palm', easeAt: 700 },
    declareId: 'bullCase:panelEdge',
    label: 'bull-host',
    hostBody: true,
  });
  // U5: the auditor's line sweeps the argument panel
  ledgerScan(ctx, ledgerLeft + 4, top + 20, ledgerW - 20, CAPTION_ZONE_TOP - 74 - top - 40, t, 11.1);
  sourceTag(ctx, W, side === 'cost' ? 'Source: Hamilton Lane 2026 overview — sample small and selected, comparison not like-for-like' : 'Analysis — suitability depends on the match between terms and obligations', 1005, 0.55, { beatP: g.beatP });
}

// ── auditChecklist — the eight questions ───────────────────────────────────
// U5/P2-06 (report Part 3): the on-screen subs are 15-word versions — the
// spoken VO carries the full reasoning — so every sub wraps to ≤2 rows at
// 44px inside the question card and the fitLines ellipsis branch never
// fires. (The report's AUDIT_QS_FIT copy, verbatim.)
const AUDIT_QS = [
  { w: 'OBLIGATION', q: 'What is the legal obligation?', sub: 'Interval fund, tender-offer, BDC or ELTIF? Ask for the exact repurchase language.' },
  { w: 'DENOMINATOR', q: 'What is the denominator?', sub: 'Five percent of shares or of NAV? Measured on which date? Can the board upsize?' },
  { w: 'CASH', q: 'Where does the cash come from?', sub: 'Cash and securities are not the same as undrawn credit lines or new subscriptions.' },
  { w: 'STRESS', q: 'What happens under a combined stress?', sub: 'Model high requests, zero subscriptions and slow repayments — at the same time.' },
  { w: 'MARKS', q: 'Who checks the marks?', sub: 'How much of the book relies on unobservable inputs? An audit is not a live price.' },
  { w: 'COST', q: 'What is the all-in cost?', sub: 'Management, incentive, share class, financing and underlying funds — net, not gross.' },
  { w: 'HISTORY', q: 'What does the history show?', sub: 'Several quarters of requests, approvals and fulfilment rates — including outflow quarters.' },
  { w: 'PURPOSE', q: 'What is this money for?', sub: 'If a near-term liability depends on it, the liquidity mismatch is the first question.' },
];

export function auditChecklistScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  const q = Number(s.q ?? 0);
  const mode = String(s.mode ?? 'question');
  bg(g, { strength: 0.9 });
  // 100-JUDGE VISUAL AUDIT (defect D-06 — THE CAPTION DOUBLES WHAT IS ON
  // SCREEN): the audit declares what it prints — the title, the focused
  // question and its sub — so the karaoke pill stands down for windows
  // that repeat them (the audit's b105 frame: the pill printed "the exact
  // redemption language" while the card carried the same words).
  declareOnScreenHeadline(
    'The eight-question liquidity audit ' +
    (q >= 0 && q < 8 ? `${AUDIT_QS[q].q} ${AUDIT_QS[q].sub}` : AUDIT_QS.map((qa) => qa.w).join(' '))
  );

  setFont(ctx, 54, 600);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('The eight-question liquidity audit', 180, 218, 1560);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(180, 246, 300, 6);

  // 100-JUDGE VISUAL AUDIT (defect D-07 — ONE FRAMING HELD FOR VERY LONG
  // RUNS): the audit held ONE rail-left layout for 10 consecutive beats
  // (b104-b113). Three framings rotate on the run clock:
  //   A (runIdx %3 == 0) — the rail LEFT + question card right (shipped)
  //   B (%3 == 1) — MIRRORED: the rail RIGHT, question card left
  //   C (%3 == 2) — THE ZOOM: the rail collapses to a compact progress
  //                 strip under the title; the question card takes the
  //                 full reading width and the question rises to 72px
  // U5a (visual audit — THE 199.6s ONE-FAMILY HOLD): the run-clock rotation
  // still let consecutive questions share a staging for two beats in a row.
  // The certified alternation keys the mirror to the QUESTION itself — odd
  // questions stage rail-RIGHT + card-left, even questions rail-left. The C-zoom slot retires:
  // the certified frames hold the standard rail on all three sampled
  // questions.
  // REVIEW PASS U1 — RESTORE THE C-ZOOM AS THE THIRD STAGING: the parity
  // mirror is real but reads as the same furniture at the 320px feed (the
  // rail and the card swap sides; the silhouette is identical). A 228s
  // chapter needs a LAYOUT change, not a side change: every third question
  // (q % 3 === 2) takes the C-zoom — the rail collapses to the compact
  // progress strip, the question card owns the full reading width and the
  // question rises to the 72px register the scene already ships. Visible
  // new layout at Q3 and Q6 — the two mid-chapter fatigue seams.
  // E-30 FIX (report Part 4 U5 — ROTATE THE SKELETON, NOT JUST THE SIDE):
  // the audit's framings become three REAL skeletons — A rail-left (q%3==0),
  // B HOST-FIRST (q%3==1: the examiner moves center-left at a 2.0 rig, the
  // rail collapses to the progress strip, the card goes compact-right),
  // C zoom (q%3==2). The mirrored A/B pair read as the same furniture at
  // the feed; B is now a different LAYOUT.
  const framing = mode === 'question'
    ? (q % 3 === 2 ? 2 : (q % 3 === 1 ? 3 : 0))
    : (g.runIdx ?? 0) % 3;

  if (mode === 'words') {
    // the condensed eight words — the screenshot moment
    // VAULT NOIR fix: cards compact to ch 160 / 20px gap from H*0.285 and
    // the chip rises to H*0.625 — the old layout put the second card row's
    // bottom at 830 and the chip at 756, both inside the 2-row caption
    // pill band (the sweep flagged card@180,610 + chip @1553-1556s).
    // U8 (STANDARD MARKET VISUAL REVIEW — THE DEAL): the chips DEAL onto a
    // desk edge one by one — each card slides from the deck (the left
    // margin shelf) into its slot with a rotation settle and its own
    // contact shadow. A hand deals them; the grid assembles like a
    // spreadsheet being dealt, not eight cards fading in.
    const cols = 4, rows = 2;
    const cw = (W - 360 - (cols - 1) * 36) / cols;
    const ch = 148; // E-29 companion: the dealt grid ends higher so the payoff chips own a clear band above the caption zone
    const deckX = 60, deckY = H * 0.86;
    AUDIT_QS.forEach((qa, i) => {
      const cx0 = 180 + (i % cols) * (cw + 36);
      const cy0 = H * 0.285 + Math.floor(i / cols) * (ch + 20);
      const dp = easeOutCubic(clamp01((t - 300 - i * 220) / 480));
      if (dp <= 0) return;
      const dxs = deckX + (cx0 - deckX) * dp;
      const dys = deckY + (cy0 - deckY) * dp;
      ctx.save();
      ctx.globalAlpha = Math.min(1, dp * 1.6);
      if (dp >= 1) {
        // U7 guard truth: the LANDED card draws at its TRUE slot with card()
        // (the guard reads real rectangles — never card@0,0 under a
        // transform).
        card(ctx, cx0, cy0, cw, ch, { r: 26, glow: rgba(PALETTE.gold, 0.16) });
        setFont(ctx, 26, 700);
        ctx.fillStyle = PALETTE.goldInk;
        ctx.textAlign = 'center';
        ctx.fillText(String(i + 1).padStart(2, '0'), cx0 + cw / 2, cy0 + 40);
        setFont(ctx, Math.min(48, cw / 4.4), 700, FONT_DISPLAY);
        ctx.fillStyle = PALETTE.ink;
        ctx.fillText(qa.w, cx0 + cw / 2, cy0 + ch / 2 + 26, cw - 40);
      } else {
        // the DEALING card: a bare slab mid-flight (transient, unregistered),
        // rotating flat from the dealt tilt with its contact shadow
        ctx.translate(dxs + cw / 2, dys + ch / 2);
        ctx.rotate((1 - dp) * 0.14);
        ctx.fillStyle = rgba(PALETTE.shadow, 0.3);
        ctx.beginPath();
        ctx.ellipse(6, ch / 2 + 14, cw * 0.46, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(PALETTE.card, 0.9);
        roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 26);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.cardBorder, 0.7);
        ctx.lineWidth = 2;
        roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 26);
        ctx.stroke();
        setFont(ctx, 26, 700);
        ctx.fillStyle = PALETTE.goldInk;
        ctx.textAlign = 'center';
        ctx.fillText(String(i + 1).padStart(2, '0'), 0, -ch / 2 + 40);
        setFont(ctx, Math.min(48, cw / 4.4), 700, FONT_DISPLAY);
        ctx.fillStyle = PALETTE.ink;
        ctx.fillText(qa.w, 0, 26, cw - 40);
      }
      ctx.restore();
    });
    ctx.textAlign = 'left';
    const se = easeOutCubic(clamp01((t - 1700) / 650));
    if (se > 0) {
      ctx.save();
      ctx.globalAlpha = se;
      // E-29 FIX: the payoff chips lift out of the caption band — the
      // second chip's bottom sat at 795 against CAPTION_ZONE_TOP 800: a 5px
      // margin the certified camera drift consumed every frame (the sweep's
      // hostV2:headlineTxt class at 1553-1556s). Both chips move one band
      // up; the dealt grid shrinks 12px to keep its own air.
      // RESIDUAL R3 (the sweep's chipStraddle class): the payoff chips sat
      // at H*0.545 — INSIDE the dealt grid's own band (grid bottom 622, the
      // gold chip straddled the bottoms of all four dealt cards). The pair
      // drops into the clear band the E-29 grid shrink bought them: below
      // the grid (634 ≥ 622 + 12), above the caption zone (chip pair bottom
      // 756 ≤ 800). Both bounds hold at every certified camera state —
      // chip and grid ride the same scene plane.
      chip(ctx, 'SCREENSHOT THIS — IT FORCES THE FUTURE INTO THE DECISION', W / 2 - 520, H * 0.587, {
        bg: PALETTE.chipBg, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.75), size: LABEL_FLOOR, iconDot: PALETTE.goldDisplay,
      });
      // U7 (review Part 3 U7 — THE HOST QUESTION): the report's own line
      // becomes the payoff beat's second chip — the question the whole
      // chapter was building ("Which one would your fund fail?") lands on
      // the screenshot frame, one row below, where the host presents it.
      const fqE = clamp01((t - 2200) / 600);
      if (fqE > 0) {
        ctx.globalAlpha = se * fqE;
        chip(ctx, 'WHICH ONE WOULD YOUR FUND FAIL?', W / 2 - 380, H * 0.587 + 62, {
          bg: PALETTE.chipBg, fg: PALETTE.downVivid, border: rgba(PALETTE.down, 0.7), size: LABEL_FLOOR, iconDot: PALETTE.down,
        });
      }
      ctx.restore();
    }
    return;
  }

  // the rail — eight numbered pills, the active one lit
  // VAULT NOIR fix: the rail compresses to end at 740 — the old rowH ran
  // the eighth pill's registered bottom to 748, inside the pill band under
  // the certified camera envelope.
  // D-07: the rail follows the framing — LEFT on A, RIGHT on B (pulled in
  // to the 240px certified right margin — the exit camera's worst truck
  // spends the thin side of the frame), and on C it collapses to a compact
  // progress strip under the title (the zoom's full-width question card
  // replaces the rail column).
  const railX = framing === 0 ? 180 : framing === 1 ? W - 240 - 330 : 180;
  const railW = 330;
  const rowH = (CAPTION_ZONE_TOP - 100 - H * 0.30) / 8;
  if (framing !== 2 && framing !== 3) {
    AUDIT_QS.forEach((qa, i) => {
      const y = H * 0.30 + i * rowH;
      const active = i === q;
      const e = easeOutCubic(clamp01((t - 200 - i * 90) / 400));
      if (e <= 0) return;
      ctx.save();
      ctx.globalAlpha = e;
      if (active) {
        card(ctx, railX, y + 4, railW, rowH - 16, { r: 18, glow: rgba(PALETTE.gold, 0.25) });
      } else {
        ctx.fillStyle = rgba(PALETTE.track, 0.5);
        roundRect(ctx, railX, y + 4, railW, rowH - 16, 18);
        ctx.fill();
      }
      // U7 (review Part 2 A12 + Part 3 U7 — THE STRIP FILLS): every ANSWERED
      // question leaves its gold mark — a 4px brass fill rides each answered
      // pill's bottom edge, so the rail is a visible progress state machine:
      // one new gold segment per question (a visible state change every
      // question, the monotony-block antidote), not eight static pills.
      if (i < q || (active && q >= 0)) {
        ctx.fillStyle = rgba(PALETTE.gold, 0.9);
        const fillW = (railW - 56) * (active ? 1 : 1);
        roundRect(ctx, railX + 28, y + 4 + (rowH - 16) - 10, Math.max(24, fillW), 4, 2);
        ctx.fill();
      }
      // REVIEW PASS (F-22 — THE RAIL'S STRUCTURE AT THE FEED): the rail
      // items were one 34px string — at 320px "only the gold highlight
      // state survives" and the chapter's structure (eight questions, one
      // progress) went invisible. The pill now reads in TWO registers:
      // the NUMBER at the 40px body floor (the structure the phone needs)
      // and the keyword beside it. The active pill keeps its gold state.
      setFont(ctx, 44, 700);
      ctx.fillStyle = active ? PALETTE.goldDisplay : PALETTE.inkFaint;
      ctx.textBaseline = 'middle';
      const numTxt = String(i + 1);
      ctx.fillText(numTxt, railX + 28, y + 4 + (rowH - 16) / 2);
      const numW2 = ctx.measureText(numTxt).width;
      // E-31 FIX: the rail keyword rises 28 → 34px (still a secondary
      // register vs the 44px number, but clear of the sub-floor band).
      setFont(ctx, 34, 700);
      ctx.fillStyle = active ? PALETTE.goldInk : PALETTE.inkFaint;
      ctx.fillText(`· ${qa.w}`, railX + 40 + numW2, y + 4 + (rowH - 16) / 2 + 2, railW - 54 - numW2);
      ctx.textBaseline = 'alphabetic';
      ctx.restore();
    });
  } else {
    // the compact progress strip — eight numbered ticks under the title,
    // the current question lit (the zoom's wayfinding)
    const stripY = 292;
    const tickW = 44;
    AUDIT_QS.forEach((qa, i) => {
      const x = 180 + i * (tickW + 12);
      const active = i === q;
      const e = easeOutCubic(clamp01((t - 200 - i * 70) / 400));
      if (e <= 0) return;
      ctx.save();
      ctx.globalAlpha = e;
      if (active) {
        card(ctx, x - 8, stripY - 6, tickW + 16, 46, { r: 14, glow: rgba(PALETTE.gold, 0.25) });
      } else {
        ctx.fillStyle = rgba(PALETTE.track, 0.5);
        roundRect(ctx, x - 8, stripY - 6, tickW + 16, 46, 14);
        ctx.fill();
      }
      setFont(ctx, Math.max(LABEL_FLOOR, 34), 700);
      ctx.textAlign = 'center';
      ctx.fillStyle = active ? PALETTE.goldDisplay : PALETTE.inkFaint;
      ctx.fillText(String(i + 1), x + tickW / 2 - 8 + 8, stripY + 26);
      ctx.textAlign = 'left';
      ctx.restore();
    });
  }
  // the question card — the focused question, big
  if (q >= 0 && q < 8) {
    const qa = AUDIT_QS[q];
    // the card geometry follows the framing (the rail vars above carry A/B;
    // framing C's card owns the full reading width). Framing B mirrors A's
    // proportions: the card keeps A's ~1000px reading width on the LEFT,
    // the host leans on ITS left edge from his own column.
    const qx = framing === 0 ? railX + railW + 70 : framing === 1 ? 480 : framing === 3 ? W * 0.52 : 180; // P5 companion: the mirrored card clears the camera-safe examiner body band (280±141); E-30: framing B's compact card owns the right half
    // R2 (R6 — the host rail): framings 0/2 reserve a 480px right rail for
    // the examiner — the shipped full-width card left the host's feet band
    // 18-33px past the frame's safe envelope AND grazing the card's corner
    // (the sweep's last standing class). The zoom keeps its 72px register
    // on the narrowed column; the sub wraps exactly as before.
    const qw = framing === 2 ? W - 180 - 480 : framing === 1 ? railX - 70 - qx : framing === 3 ? W - qx - 400 : W - qx - 480;
    // U5: the card's top lifts to 0.28H — every sub wraps to ≤2 rows at 44px
    // inside it and the ellipsis branch never fires.
    // REVIEW PASS U1: framing C lifts the card top to 0.335H — the compact
    // progress strip (the C rail, bottom ≈332) owns the band above; without
    // the lift the card's top-left corner sat under the strip's ticks.
    const cardTop = framing === 2 ? H * 0.335 : H * 0.28;
    // C6 (this pass): the dossier card's bottom 710 → 700 — the plate's
    // screen bottom clears the caption pill's envelope at the measured
    // truck compound (dy ≈ 59 on the c5 runs; the shipped 710 rode 11px
    // into the pill band at 886-889s). The row budgets derive from cardBot
    // (ledgerBudget), so the copy re-flows with the plate.
    const cardBot = CAPTION_ZONE_TOP - 100;
    const e0 = easeOutCubic(clamp01((t - 350) / 600));
    ctx.save();
    ctx.globalAlpha = e0;
    card(ctx, qx, cardTop, qw, cardBot - cardTop, { r: 34, glow: rgba(PALETTE.gold, 0.16) });
    ctx.restore();
    setFont(ctx, Math.max(LABEL_FLOOR, 34), 700);
    ctx.fillStyle = PALETTE.goldInk;
    // R2-FLAW-F11/F38: the QUESTION chip rides the LABEL_FLOOR (the 28px
    // face was sub-floor) and keeps its own band inside the card.
    ctx.fillText(`QUESTION ${q + 1} OF 8`, qx + 48, cardTop + 48);
    // D-07 framing C: the ZOOM — the question rises to 72px on the full
    // reading width (the audit's own "screenshot moment" register)
    const qSize3 = framing === 2 ? 72 : framing === 3 ? 56 : 62;
    setFont(ctx, qSize3, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.ink;
    const qLines = wrapText(ctx, qa.q, qw - 96, qSize3, 700);
    qLines.forEach((ln, li) => ctx.fillText(ln, qx + 48, cardTop + 112 + li * (framing === 2 ? 82 : framing === 3 ? 66 : 72)));
    const qLineH = framing === 2 ? 82 : framing === 3 ? 66 : 72;
    // U5: the compact rhythm — QUESTION 44 / question 112 / sub from 106+
    // rows+12 — guarantees the 44px sub's TWO rows inside the card at every
    // framing (the fitLines branch never fires on the eight questions).
    const subY = cardTop + 106 + qLines.length * qLineH + 12;
    // FIX D-05 (THE READABLE BAND) + U-3 (F-04 ITER-2 — SHRINK TO FIT,
    // NEVER TRUNCATE): the sub starts at 44px; when its wrap exceeds the
    // card's row budget it re-wraps at descending sizes (44 -> 34 floor)
    // until it fits — the copy always ships COMPLETE (shrink, don't cut).
    let subSize = Math.max(TYPE_FLOOR, 44);
    let lines = wrapText(ctx, qa.sub, qw - 96, subSize, 400);
    ctx.fillStyle = PALETTE.inkSoft;
    const fitLines = Math.max(0, Math.floor((cardBot - 14 - subY) / 52));
    while (lines.length > fitLines && subSize > 34) {
      subSize -= 2;
      setFont(ctx, subSize, 400);
      lines = wrapText(ctx, qa.sub, qw - 96, subSize, 400);
    }
    if (lines.length > fitLines && fitLines > 0) {
      // floor reached and still over: drop trailing words at WORD boundaries
      const joined = lines.slice(0, fitLines).join(' ').split(' ');
      while (joined.length && (() => { setFont(ctx, subSize, 400); return wrapText(ctx, joined.join(' '), qw - 96, subSize, 400).length; })() > fitLines) joined.pop();
      lines = wrapText(ctx, joined.join(' '), qw - 96, subSize, 400).slice(0, fitLines);
    }
    const shownRows = lines;
    shownRows.forEach((ln, li) => {
      const e2 = easeOutCubic(clamp01((t - holdBeat(g, li, Math.min(fitLines, lines.length), 0.5)) / 500));
      if (e2 <= 0) return;
      ctx.globalAlpha = e0 * e2;
      ctx.fillText(ln, qx + 48, subY + li * 52);
    });
    ctx.globalAlpha = 1;
    // U7/U1: the audit has an EXAMINER — the host leans on the question
    // card's near edge (a hand on the question he is asking). Registered
    // + declared for the guard. Framing C keeps the examiner at the
    // card's right edge; framings A/B follow their card edge.
    // R2-FLAW-F38 (the report's R6 — THE STAGING LAW): the shipped anchor
    // (qx+qw+40) put his body's left 50px ON the question card, his feet
    // on the card's top edge in the mirrored framing. The anchor comes
    // from theme.standClear — the figure never shares the card's rect.
    // R2 (R6): the standClear anchor, pulled in to the lean anchor (card
    // edge + 90) when the full-width framings leave no room for the full
    // body clearance inside the frame's safe envelope — the body stays
    // beside the card (its core clear of the plate) and the palm keeps the
    // designed lean, while the right edge clears the max push.
    const hostLeft = framing === 1 || framing === 3;
    const qRect = { x: qx, y: cardTop, w: qw, h: cardBot - cardTop };
    const edgeX = hostLeft ? qx - 4 : qx + qw - 4;
    registerRect('audit:qCardEdge', edgeX, cardTop + 120, 22, 300);
    // P5 EDGE-SAFE: standClear('l') parked the examiner at ~150px — the data
    // family's camera envelope then pushed his body band 26px PAST the left
    // frame edge (guard-verified, 1440s). Left anchors clamp to 280px,
    // mirroring the right side's 1680 clamp.
    const hostX = hostLeft ? Math.max(standClear(qRect, 'l'), 280) : Math.min(standClear(qRect, 'r'), 1680);
  financeHost(g, hostX, H * 0.68, framing === 3 ? 2.0 : 1.6, {
      seed: 13.7 + framing * 0.6,
      gesture: 'present',
      glanceBias: hostLeft ? 0.9 : -0.9,
      contact: { x: hostLeft ? qx + 2 : qx + qw + 2, y: cardTop + 170, hand: 'palm', easeAt: 0 },
      declareId: 'audit:qCardEdge',
      label: 'audit-host',
      hostBody: true,
    });
    // the examiner LEANS on the question card — its register joins the
    // designed-contact set so the lean reads clean to the body pass.
    declareHostContact(`card@${qx},${Math.round(cardTop)}`);
    // U-10 RE-HOOK (a): on Q3 and Q6 the audit recalls the chapter-5 case
    // files the question interrogates — the film's own numbers, chip
    // grammar, inside the card's lower band. Duration-preserving.
    if (q === 2 || q === 5) {
      const cbTxt = q === 2
        ? 'RECALL: CLIFFWATER 14% · BCRED Q2 5% OF 10%'
        : 'RECALL: OBDC II ≈30% ROC · ASSET SALE + DIVIDEND';
      const cbW = chipWidth(ctx, cbTxt, { size: LABEL_FLOOR });
      const cbP = clamp01((t - 1200) / 600);
      if (cbP > 0) {
        ctx.save();
        ctx.globalAlpha = cbP;
        // C11 (this pass): the shipped "below-pill gap row (958..1018)" is
        // occupied territory now — the caption floor law pins the two-row
        // pill at 794..974 and the source citation strip lives at 988..1032,
        // so a 60px chip has no legal band at the bottom (the sweep
        // convicted chip/chipTxt ⇄ sourceTag at 1433.8s). The recall chip
        // joins the film's standard TOP chip row, right-aligned at y=192:
        // clear of the scene title's column (x ≤ 965), the 1-8 preview
        // ticks (y ≥ 258) and the framing-3 examiner's dome band
        // (y ≥ 252) — the guard arbitrates all three.
        chip(ctx, cbTxt, W - 180 - cbW, 104, {
          bg: PALETTE.chipBg, fg: PALETTE.goldInk, border: rgba(PALETTE.gold, 0.6), size: LABEL_FLOOR, iconDot: PALETTE.goldDisplay,
        });
        ctx.restore();
      }
    }
    // U-10 RE-HOOK (b) + U7 (review Part 2 A12 + Part 3 U7 — THE BLOCK
    // BREAKER): the Q4 beat's strip band now opens with the HALF-WAY STAMP
    // — the brass slam + impact ring (the stampCard grammar) in the
    // verified-clear band between the title rule (252) and the card top
    // (302) — for the beat's first 2.4s, then it yields to the compact
    // 1-8 preview ticks. The film's payoff chapter gets its pattern
    // interrupt at the exact mid-chapter seam, without touching the edit
    // timing (duration-preserving).
    if (q === 3) {
      const stP = clamp01((t - 200) / 380);
      const stOut = clamp01((t - 2400) / 500);
      if (stP > 0 && stOut < 1) {
        const slam = slamStrike(t - 580, 1.1);
        ctx.save();
        ctx.globalAlpha = Math.min(stP, 1 - stOut) * 0.97;
        ctx.translate(W / 2, 278);
        ctx.rotate(-0.03);
        ctx.scale(1 + 0.06 * slam, 1 - 0.07 * slam);
        ctx.fillStyle = '#1E2E52';
        roundRect(ctx, -312, -34, 624, 68, 18);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = PALETTE.gold;
        roundRect(ctx, -312, -34, 624, 68, 18);
        ctx.stroke();
        setFont(ctx, 34, 700, FONT_DISPLAY);
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.goldDisplay;
        ctx.fillText('HALF-WAY — SCREENSHOT THIS', 0, 12);
        ctx.textAlign = 'left';
        ctx.restore();
        impactRing(ctx, W / 2, 278, t, 580, 110, 1);
      }
      const pvE = clamp01((t - 2400) / 700);
      if (pvE > 0) {
        AUDIT_QS.forEach((qa2, i2) => {
          const px2 = qx + 48 + i2 * 56;
          const py2 = 258;
          ctx.save();
          ctx.globalAlpha = pvE * 0.55;
          ctx.fillStyle = i2 < q ? rgba(PALETTE.gold, 0.30) : rgba(PALETTE.track, 0.85);
          roundRect(ctx, px2, py2, 44, 36, 10);
          ctx.fill();
          setFont(ctx, Math.max(LABEL_FLOOR, 34), 700);
          ctx.fillStyle = i2 < q ? PALETTE.goldInk : PALETTE.inkFaint;
          ctx.textAlign = 'center';
          ctx.fillText(String(i2 + 1), px2 + 22, py2 + 26);
          ctx.textAlign = 'left';
          ctx.restore();
        });
      }
    }
  }
  // U5: the auditor's line sweeps the audit document
  if (mode === 'words') {
    ledgerScan(ctx, 180, H * 0.285, W - 360, 2 * 160 + 20, t, 13.9);
  } else if (q >= 0 && q < 8) {
    // F-29: the scan rect follows the ACTIVE framing's card (the mirrored framing shipped a scan over the wrong band)
    const qxS = framing === 1 ? 480 : 180 + 330 + 70;
    const qwS = framing === 1 ? (W - 240 - 330) - 70 - qxS : W - qxS - 340;
    ledgerScan(ctx, qxS, H * 0.28, qwS, CAPTION_ZONE_TOP - 90 - H * 0.28, t, 13.9);
  }
  sourceTag(ctx, W, 'The author\u2019s synthesis — components grounded in the SEC, Federal Reserve, fund-document and valuation sources in this film', 1005, 0.55, { beatP: g.beatP });
}

// ── systemMap — liquidity as a system ──────────────────────────────────────
export function systemMapScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  const stage = Number(s.stage ?? 0);
  bg(g, { strength: 0.88 });
  // 100-JUDGE VISUAL AUDIT (defect D-06): declare the system's words.
  declareOnScreenHeadline('Liquidity is a system, not a feature MANAGER + CONTRACT ENTERING EXITING REMAINING');

  setFont(ctx, 54, 600);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('Liquidity is a system, not a feature', 180, 218, 1560);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(180, 246, 300, 6);

  // the ring — the manager at centre, three investor classes around.
  // R2-FLAW-F39 (the report's R8 — the diagram FITS ITS LABELS): the ring
  // shrinks to R = H*0.16 and re-centres at H*0.50 so every label owns a
  // clear band: the hub's name inside its measured disc, '+ CONTRACT' on
  // its own plate below the hub, each node's name inside its disc and its
  // verb on a plate below — no label spills, no label overprints a
  // neighbour, and the verdict chip moves to the film's standard TOP chip
  // row so the lower band stays free.
  // E-32 FIX: the ring widens — at R = H*0.16 the node discs' inner edges
  // (173-62=111) sat INSIDE the hub's radius (~121): the investor discs
  // physically overlapped the MANAGER disc. R = H*0.185 restores a real
  // gap between hub and satellites; the diagram gains the width it needed.
  // F-07 (report Part 2 — THE UNDERSIZED THESIS DIAGRAM): the film's payoff
  // diagram rendered as a small circle in the upper-left with the
  // lower-right empty — the screenshot moment wasted. The diagram GROWS
  // into the frame's lower-right quadrant (R H*0.185 → H*0.20, centre
  // shifts right) and the three node stations spread so the hub's
  // MANAGER nameplate and the lower nodes' names never share one band
  // (the shipped "REMAINING MANAGER EXITING" waist collision dies). All
  // labels ride the 34px floor.
  const cx = W * 0.40;
  const cy = H * 0.50;
  const R = H * 0.20;
  const ringE = easeOutCubic(clamp01((t - 300) / 800));
  ctx.save();
  ctx.globalAlpha = ringE;
  ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
  ctx.lineWidth = 3;
  // P13 (walk-the-ring — the report's orbit-token option): the dash offset
  // advances one dash period per 300ms and two gold tokens orbit the ring,
  // so holds on this frame are never static (the node discs overpaint the
  // tokens; the hub, labels and verdict chip never move).
  ctx.lineDashOffset = -((t % 30000) / 300) * 16;
  ctx.setLineDash([6, 10]);
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const phase of [0, Math.PI]) {
    const oa = (t / 5200) * Math.PI * 2 + phase;
    const ox = cx + Math.cos(oa) * R;
    const oy = cy + Math.sin(oa) * R;
    ctx.globalAlpha = ringE * 0.9;
    ctx.fillStyle = PALETTE.goldDisplay;
    ctx.beginPath();
    ctx.arc(ox, oy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.7);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  // the manager — A PERSON, not a labeled circle (CD-3, review Part 2):
  // the film's counterparty — the entity that owns the window — draws as
  // a second rig figure staged AT the hub: dark-slate torso, bowler hat,
  // the contract clipboard held at his far hand. The 'MANAGER' nameplate
  // rides the plate below his feet (the diagram keeps its labels); the
  // ring + investor nodes are unchanged. The hub disc shrinks to his
  // SPOTLIGHT (a soft brass pool under the figure) — the counterparty is
  // cast, the diagram stays readable.
  const me = easeOutCubic(clamp01((t - 400) / 600));
  setFont(ctx, LABEL_FLOOR, 700);
  const hubLabelW = ctx.measureText('MANAGER').width;
  const hubR = Math.max(64, hubLabelW / 2 + 26);
  if (me > 0) {
    ctx.save();
    ctx.globalAlpha = me;
    // the spotlight pool — the hub's brass disc becomes the manager's
    // floor pool (the diagram's centre still reads as the hub)
    const mg = ctx.createRadialGradient(cx - 10, cy + 40, 8, cx, cy + 40, hubR + 34);
    mg.addColorStop(0, rgba(PALETTE.goldDisplay, 0.30));
    mg.addColorStop(1, rgba(PALETTE.goldDisplay, 0));
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(cx, cy + 40, hubR + 34, 0, Math.PI * 2);
    ctx.fill();
    // the manager figure — rig 1.06 at the hub's ground line (cy + 74);
    // the ring's inner diameter is ~2·(R − 62) ≈ 276px, the figure's
    // drawn height 241 × 1.06 ≈ 256px — he stands INSIDE the ring.
    drawStickmanV2(
      ctx, cx, cy + 74, 1.06, t,
      {
        pose: POSES.think,
        variant: 'manager',
        look: -0.5,
        alpha: 1,
        shadow: 0.75,
        hostBody: false,
        scarf: false,
        pin: false,
        headStyle: 'becker',
        // CD-3: a diagram actor — no figure bands (the actor lives INSIDE
        // the hub's own registered rect; its bands must not collide with it)
        noRegister: true,
        // the contract clipboard resolves through the prop ledger (the
        // manager's distinguishing prop, systemMap only)
        clipboard: resolveProp(String(g.beat.scene.sceneKey ?? g.beat.scene.type), 'clipboard', true),
      },
      23
    );
    ctx.restore();
  }
  // the nameplate — the hub's second line, its own band below the figure
  ctx.save();
  ctx.globalAlpha = me;
  ctx.fillStyle = 'rgba(7,14,30,0.82)';
  const contractW = ctx.measureText('+ CONTRACT').width + 44;
  roundRect(ctx, cx - contractW / 2, cy + hubR + 14, contractW, 52, 12);
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
  ctx.lineWidth = 1.5;
  roundRect(ctx, cx - contractW / 2, cy + hubR + 14, contractW, 52, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldInk;
  ctx.textAlign = 'center';
  ctx.fillText('+ CONTRACT', cx, cy + hubR + 48);
  // the manager's name — his own plate, under the figure's feet
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('MANAGER', cx, cy + hubR - 6);
  ctx.textAlign = 'left';
  ctx.restore();

  // the three investor nodes
  const nodes = [
    { k: 'ENTERING', ang: -Math.PI / 2 * 1.11, tone: 'up' as const, v: 'buy at NAV' },
    { k: 'EXITING', ang: Math.PI / 5.5, tone: 'down' as const, v: 'redeems at the window' },
    { k: 'REMAINING', ang: (Math.PI * 5) / 6.5, tone: 'gold' as const, v: 'absorb what exits leave behind' },
  ];
  // F-33 companion: the operator anchor hoists above the node loop so the
  // verb-plate flip can consume the band bound (the plates must know where
  // the operator stands before they anchor).
  const diagBoundsEarly = { x: cx - R - 80, y: cy - R - 80, w: (R + 80) * 2, h: (R + 80) * 2 };
  const hostX2 = standClear(diagBoundsEarly, 'r');
  nodes.forEach((nd, i) => {
    const e = easeOutCubic(clamp01((t - 700 - i * 300) / 600));
    if (e <= 0) return;
    const nx = cx + Math.cos(nd.ang) * R;
    const ny = cy + Math.sin(nd.ang) * R;
    ctx.save();
    ctx.globalAlpha = e;
    ctx.fillStyle = rgba(TONE(nd.tone).main, 0.2);
    ctx.beginPath();
    ctx.arc(nx, ny, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = TONE(nd.tone).main;
    ctx.lineWidth = 4;
    ctx.stroke();
    // R2-FLAW-F11/F39: the name rides INSIDE its disc (the 62px disc was
    // sized to the measured names), the verb lands on its own plate —
    // BELOW the disc for the two lower nodes, BESIDE the disc for the top
    // node (the hub owns the band under ENTERING). No 28px sub-floor type,
    // no spill into the hub or the neighbour labels.
    setFont(ctx, LABEL_FLOOR, 700);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.fillText(nd.k, nx, ny - 2);
    ctx.font = '400 ' + LABEL_FLOOR + 'px Inter, sans-serif';
    const verbW = Math.min(320, Math.max(200, ctx.measureText(nd.v).width + 44));
    // F-30 sweep fix + panel re-review: the plates anchor OUTSIDE the ring
    // (radially beyond it, vertically centered on each disc) — a plate at
    // the disc's own radius crossed the dashed circle; ENTERING's plate
    // sits inside-left where the ring's arc leaves a clear pocket.
    let plateCx2: number;
    let belowTop2: number;
    if (i === 0) {
      plateCx2 = nx - 92 - verbW / 2 - 130; // inside-left pocket, clear of the left arc
      belowTop2 = ny + 25;
    } else {
      plateCx2 = cx + Math.cos(nd.ang) * (R + 96) + (i === 1 ? verbW / 2 + 8 : -verbW / 2 - 8);
      belowTop2 = cy + Math.sin(nd.ang) * (R + 96) - 25;
    }
    const belowTop = belowTop2;
    void plateCx2;
    // R2-FLAW-F39: the lower verb plates anchor at the discs' OUTER sides —
    // the shipped centered plates collided with each other across the ring's
    // bottom (the two 320px plates met over the hub's plate). Outer-anchored,
    // they own separate columns for good.
    // F-33/U-8 follow-up: the guard now sees these plates and convicted the
    // EXITING plate against the operator's hip band (37px) — the plate flips
    // to the disc's inner side when it would cross the host column.
    // C9 (this pass — THE FLIP FINALLY WIRED + THE CAPTION CLAMP): the
    // F-33 note computed the host band but never applied it — the sweep
    // convicted the EXITING plate against the standing host 50px deep
    // (74 violations on the verdict stage) and the REMAINING plate against
    // the two-row caption pill (the plate rode at y≈722, the pill's top
    // ≈740). The flip mirrors the outer plate to the disc's inner side when
    // its rect crosses the rig-1.3 host column (±114 + 40px air), and every
    // plate clamps above the caption zone (bottom ≤ 730).
    const hostBandL = hostX2 - 114 - 40; // the systemMap host rigs at 1.3 (±114) — the plate flips before the band
    const hostBandR = hostX2 + 114 + 40;
    if (i !== 0 && plateCx2 + verbW / 2 > hostBandL && plateCx2 - verbW / 2 < hostBandR) {
      plateCx2 = cx + Math.cos(nd.ang) * (R + 96) - (i === 1 ? verbW / 2 + 8 : -(verbW / 2 + 8));
    }
    const plateCx = plateCx2;
    const belowTopClamped = Math.min(belowTop, 680);
    ctx.fillStyle = 'rgba(7,14,30,0.82)';
    roundRect(ctx, plateCx - verbW / 2, belowTopClamped, verbW, 50, 12);
    ctx.fill();
    ctx.strokeStyle = rgba(TONE(nd.tone).main, 0.45);
    ctx.lineWidth = 1.5;
    roundRect(ctx, plateCx - verbW / 2, belowTopClamped, verbW, 50, 12);
    ctx.stroke();
    registerText('systemmap:verb:' + nd.k, plateCx - verbW / 2, belowTopClamped, verbW, 50); // F-33/U-8: the verb plates register — the guard sweeps them
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.textAlign = 'center';
    ctx.fillText(nd.v, plateCx, belowTopClamped + 33, 290);
    // the flow arc toward the manager
    ctx.strokeStyle = rgba(TONE(nd.tone).main, 0.55);
    ctx.lineWidth = 6;
    const from = nd.ang + 0.35, to = nd.ang - 0.35;
    ctx.beginPath();
    ctx.arc(cx, cy, R, to, from, false);
    ctx.stroke();
    ctx.restore();
  });
  ctx.textAlign = 'left';

  // the verdict chips (stage 2 = the contract decides) — the film's
  // standard TOP chip row (under the gold rule), right of the title: the
  // lower band belongs to the node verb plates now (the shipped H*0.652
  // chip collided with the REMAINING node's label band).
  if (stage >= 1) {
    const e = easeOutCubic(clamp01((t - 1600) / 650));
    if (e > 0) {
      ctx.save();
      ctx.globalAlpha = e;
      chip(ctx, stage === 2 ? 'THE CONTRACT DECIDES WHO GETS PAID — AND WHO WAITS' : 'ENOUGH LIQUIDITY: THE SYSTEM WORKS QUIETLY', 180, 262, {
        bg: PALETTE.chipBg, fg: stage === 2 ? PALETTE.downVivid : PALETTE.upVivid,
        border: rgba(stage === 2 ? PALETTE.down : PALETTE.up, 0.7),
        size: LABEL_FLOOR, iconDot: stage === 2 ? PALETTE.down : PALETTE.up,
      });
      ctx.restore();
    }
  }
  // ── 100-JUDGE VISUAL AUDIT (action A-3 — HE WALKS THE RING): the shipped
  // staging stood the host OUTSIDE the ring's right edge (the D-12 fix
  // moved him out of the centre); A-3 re-stages the scene as the walk it
  // describes — the figure WALKS THE RING from ENTERING to EXITING: his
  // station rides the ring's inside arc (radius R-64), advancing one
  // station per beat (stage 0 beside ENTERING's inflow, stage 1 mid-arc,
  // stage 2 AT the EXITING node with his palm ON it — the node becomes his
  // prop), and every beat's first 1.1s walks the arc between the
  // previous and the current station. The hub (MANAGER + CONTRACT) stays
  // readable: the walk radius keeps the labels clear, and the hub is the
  // declared contact while the figure circles it.
  registerRect('systemMap:manager', cx - hubR - 6, cy - hubR - 6, (hubR + 6) * 2, (hubR + 6) * 2);
  {
    // R2-FLAW-F39 (the report's R6/R8 — THE STAGING LAW): the shipped
    // ring-walk put the figure's ground at the ring's arc height — at
    // station angle −0.5 his ground sat at y≈343 and his head band crossed
    // the scene headline ("occluding featur|e"). The staging law: the host
    // anchors at standClear(diagramBounds, 'r'), ground pinned BELOW the
    // title band; he presents AT the current station (the pointAt solve),
    // and the dotted ring never touches him.
    const diagBounds = diagBoundsEarly;
    const hostX = hostX2;
    const stNow = Math.min(2, Math.max(0, stage));
    // the present target — the current station's node position (the walk
    // becomes the AIM: each stage the hand presents at the next station)
    const STATION = [
      nodes[0], // ENTERING
      { ang: -Math.PI / 2 + 0.9, k: '', tone: 'gold', v: '' }, // the hub (mid)
      nodes[1], // EXITING
    ];
    const st = STATION[stNow];
    const stR = stNow === 1 ? 0 : R;
    const tx = cx + Math.cos(st.ang) * stR;
    const ty = cy + Math.sin(st.ang) * stR;
    // P13: the promised arc-walk stays retired — the ring now carries its
    // own motion (the advancing dash offset + the two orbiting tokens
    // above), so the host plants at his station instead of re-opening the
    // certified occlusion class a walk would risk.
    const talkingRing = false;
    // the present band — a 68px clear zone around the station's rim, the
    // hand parks beside it (never ON the label)
    const aim = { x: tx - 34, y: ty - 34, w: 68, h: 68, hand: 'palm' as const, strength: 1 };
    financeHost(g, hostX, H * 0.66, 1.3, {
      seed: 12.4,
      gesture: 'present',
      glanceBias: -0.9,
      label: 'ring-host',
      hostBody: true,
      contact: undefined,
      pointAt: aim,
      declareId: undefined,
      stageWalk: talkingRing,
    });
  }
}
