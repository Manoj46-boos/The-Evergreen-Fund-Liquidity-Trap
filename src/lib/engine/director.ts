/**
 * The Director — draws any frame of the video at time t.
 * Scene registry, scene-group persistence (beats sharing a sceneKey),
 * Ken Burns camera, chapter cards, captions, watermark, progress bar,
 * grain, vignette, and the global light fades.
 */

import { clamp01, easeInQuad, easeInOutSine, easeOutCubic } from './easing';
import { PALETTE, paintBg, rgba, hexLerp as mixHex2, FONT_DISPLAY, FONT_UI, drawRoomRail, drawChapterRoom, getRoomFamily, setRoomFamily, setWashChapter, setStageCam, scenePlate, type ChapterRoomData } from './theme';
import { drawGrain, lightVignette, bokehField, scalePunch, camState, guardCamState, irisWipe, fgBokeh, dofPass, chapterAccent, dataFocus, drawPct3D } from './effects';
import { drawParticles, emitterKindFor } from './particles';
import { drawCaptions, drawChapterCard, drawChapterLabel, drawProgressBar, drawWatermark } from './textfx';
import { Timeline, TimelineBeat, beatAt } from './timeline';
import { CANONICAL_CHAPTER_TOTAL } from './script-data';
import { SceneCtx, SceneDrawer, REACTIONS, reactionAt, resetHeadlineDedup } from './scene-context';
import { collisionGuard, collisionGuard as guardRef, resetGuard, setGuardOverlay, setGuardCamera, collectViolations, guardRects, resetFigureBands } from './collision';
import { AMP, HERO } from './perception';
// PHASE 1 (100-Judge audit Table 6): per-frame registry resets for the
// scale law + the prop ledger (the harness asserts them per evidence frame).
import { resetFigureRegistry } from './scale-law';
// PHASE 3 COMPOSITION (Visual Audit — Composition & value): the per-frame
// family context (scene drawers read it to register occupancy) + the
// occupancy registry reset beside the scale-law reset.
import { setFrameContext, resetOccupancy, familyOf } from './composition';
import { resetPropLedger, resetPropDraws } from './scene-props';
import { hostScene, splitNumbersScene, divergeKScene, channelIntroScene, recapSplitScene, paradoxResolveScene } from './scenes-host';
import {
  chartTwinScene, chartJourneyScene, pieChartScene, dotGridScene, magChipsScene,
  barsCompareScene, trioConvergeScene, kDefScene, credibilityChipsScene, gasPumpScene,
  recessionGaugeScene, aiDatacenterScene, statCardsScene, ownerWorkerScene, fundSplitScene, oddsSpreadScene,
} from './scenes-data';
import {
  bigTextScene, stampCardScene, quoteCardScene, takeawaysScene, commentPromptScene, endScreenScene,
} from './scenes-text';
// VAULT NOIR v3 — the Evergreen scene set
import {
  statRevealScene, wrapperMatrixScene, flowLiquidityScene, prorationDemoScene,
  caseFilesScene, navGapScene, feeStackScene, bullCaseScene, auditChecklistScene, systemMapScene,
} from './scenes-finance';

export const SCENES: Record<string, SceneDrawer> = {
  host: hostScene,
  splitNumbers: splitNumbersScene,
  divergeK: divergeKScene,
  channelIntro: channelIntroScene,
  chartTwin: chartTwinScene,
  chartJourney: chartJourneyScene,
  pieChart: pieChartScene,
  dotGrid: dotGridScene,
  magChips: magChipsScene,
  barsCompare: barsCompareScene,
  trioConverge: trioConvergeScene,
  kDef: kDefScene,
  credibilityChips: credibilityChipsScene,
  gasPump: gasPumpScene,
  recessionGauge: recessionGaugeScene,
  aiDatacenter: aiDatacenterScene,
  statCards: statCardsScene,
  ownerWorker: ownerWorkerScene,
  fundSplit: fundSplitScene,
  oddsSpread: oddsSpreadScene,
  bigText: bigTextScene,
  stampCard: stampCardScene,
  quoteCard: quoteCardScene,
  takeaways: takeawaysScene,
  commentPrompt: commentPromptScene,
  endScreen: endScreenScene,
  recapSplit: recapSplitScene,
  paradoxResolve: paradoxResolveScene,
  // ── VAULT NOIR v3 ──
  statReveal: statRevealScene,
  wrapperMatrix: wrapperMatrixScene,
  flowLiquidity: flowLiquidityScene,
  prorationDemo: prorationDemoScene,
  caseFiles: caseFilesScene,
  navGap: navGapScene,
  feeStack: feeStackScene,
  bullCase: bullCaseScene,
  auditChecklist: auditChecklistScene,
  systemMap: systemMapScene,
};

export interface RenderOptions {
  captions: 'karaoke' | 'simple' | 'off';
  channelName: string;
  nextVideoTitle: string;
  watermark: boolean;
  progressBar: boolean;
}

/** v8: the chapter color journey — a whisper tint rotation so a 20-minute
 *  film travels through color instead of one flat white. Market chapters
 *  lean teal, mood/hardship chapters lean coral, resolution chapters lean
 *  gold. Applied at 3-4% alpha in paintBg: lightness untouched, but the
 *  eye registers "new room" at every chapter card. */
const CHAPTER_TONES: Array<'up' | 'down' | 'gold' | 'neutral'> = [
  'neutral', // ch1 — the number that changes the question
  'up',      // ch2 — the structural shift (flow / growth)
  'gold',    // ch3 — the four wrappers (the contract)
  'down',    // ch4 — when everyone asks to leave (the trap mechanics)
  'down',    // ch5 — 2026: the three cases
  'up',      // ch6 — valuation & fees (the numbers)
  'gold',    // ch7 — the serious bull case (the honest brass)
  'gold',    // ch8 — the eight-question audit (the payoff)
  'up',      // ch9 — the conclusion: liquidity is a system
];

interface Group {
  startMs: number;
  endMs: number;
  beatIdx: number; // index into timeline.beats
}

function computeGroups(tl: Timeline): Group[] {
  const groups: Group[] = [];
  // 100-JUDGE PANEL / Phase 4 item 1 — HARD 12-SECOND SCENE CAPS (report
  // §6 Phase 4, p.18: "Split any group over 12s at its natural sentence
  // seam (the reframe machinery already exists; the timeline builder
  // needs the cap). Removes the swipe-risk pattern the film's own audit
  // flagged.").
  // The Kurzgesagt law: if the script advances, the image advances. A
  // scene group (consecutive beats sharing a sceneKey) held longer than
  // 12s reads as a still page with a voice over it — the retention risk
  // the report's own audit flagged. Measured on the real timeline: 40 of
  // 48 groups ran over (worst 79.9s), so the cap is the single biggest
  // rhythm change in the film.
  // MECHANISM: every beat boundary is a natural seam (a beat owns its
  // sentences); INSIDE a >12s beat the sentence startMs values are the
  // seams. The split boundary list for a run is therefore: the run's
  // first beat's start, then every later beat's start, then every
  // mid-beat sentence start (of beats longer than the cap) — then the
  // seams are greedily packed so no group exceeds the cap. The scene
  // drawer is unchanged — the SAME scene renders on both sides
  // (sceneKey is equal); gt resets at the new group's start, which is
  // exactly the reframe/reset machinery the camera grammar, exits,
  // bokeh/particle phase and reaction clock already run on at every
  // group start. Deterministic: a pure function of the timeline.
  const SCENE_CAP_MS = 12000;
  // pass 1 — build the run of consecutive beats sharing a sceneKey,
  // collecting all sentence seams as candidate boundaries.
  let i = 0;
  while (i < tl.beats.length) {
    const key = tl.beats[i].beat.scene.sceneKey;
    let end = i;
    while (end + 1 < tl.beats.length && tl.beats[end + 1].beat.scene.sceneKey === key) end++;
    // DOSSIER FOLLOW-UP (vision-verified defect): the cold-open re-cut's
    // choreography (conflict 0-1.7s → shock close-up 2.4-4.8s → tear
    // 4.8-7.1s → presentation) is keyed to GROUP-LOCAL time. The 12s cap
    // re-split the ~19s opening beat at its sentence seam, the group clock
    // RESET, and the entire opening REPLAYED on the second group — numbers
    // re-slamming, the shock re-entering, the K re-tearing mid-beat (the
    // harness pick frame caught the replay's dead gap: a lone host, no K).
    // Beats flagged `opening: true` are EXEMPT from the cap: their internal
    // rhythm IS the anti-swipe rhythm (a visible event every ~2s), and the
    // absolute choreography must never reset. Pure function of the script.
    const noCap = tl.beats.slice(i, end + 1).some((b) => (b.beat.scene as any).opening === true);
    // the seam candidates for this run (absolute ms, ascending)
    const seams: number[] = [];
    for (let b = i; b <= end; b++) {
      const beat = tl.beats[b];
      seams.push(beat.startMs);
      if (beat.endMs - beat.startMs > SCENE_CAP_MS) {
        // long beat: its sentence starts are the inner seams (skip the
        // first — it is beat.startMs, already pushed)
        for (const s of beat.sentences.slice(1)) {
          seams.push(s.startMs);
        }
      }
    }
    // pass 2 — greedy pack: for the current group start, take the FARTHEST
    // seam that keeps the span ≤ cap (always at least one seam: the next,
    // because a sentence is the atomic rhythm unit — a >12s sentence
    // stays whole; the report caps groups, not sentences). Close there
    // and restart. The tail closes at the run's end.
    // noCap runs push ONE group spanning the whole beat (choreography-safe).
    const runStart = seams[0];
    const runEnd = tl.beats[end].endMs;
    if (noCap) {
      groups.push({ startMs: runStart, endMs: runEnd, beatIdx: i });
      i = end + 1;
      continue;
    }
    let gFrom = runStart;
    while (gFrom < runEnd) {
      // candidates: every seam after gFrom (plus the run end)
      let gTo = gFrom;
      for (let si = 0; si < seams.length; si++) {
        const cand = seams[si];
        if (cand > gFrom && cand - gFrom <= SCENE_CAP_MS) {
          gTo = cand;
        }
      }
      if (runEnd - gFrom <= SCENE_CAP_MS) {
        gTo = runEnd; // the whole tail fits
      }
      if (gTo <= gFrom) {
        // no seam fits — a single >cap sentence span: keep it WHOLE (a
        // sentence is the atomic rhythm unit; the report caps groups,
        // not sentences) — progress is guaranteed because the next
        // iteration's seam scan starts after gFrom, and runEnd always
        // terminates the loop when the tail fits
        gTo = runEnd;
      }
      groups.push({ startMs: gFrom, endMs: gTo, beatIdx: i });
      gFrom = gTo;
    }
    i = end + 1;
  }
  return groups;
}

let cachedTimeline: Timeline | null = null;
let cachedGroups: Group[] = [];

/** P1-6 (report §12.6): the film's sentences as one flat, absolute-time
 *  list — the talk-cycle grammar keys to SENTENCES, and sentences must not
 *  restart at beat or group boundaries (a thought spans beats; the pose
 *  must span with it). Memoized per timeline like the group map. */
interface FlatSentence {
  lineId: string;
  startMs: number;
  endMs: number;
}
let cachedSentTl: Timeline | null = null;
let cachedSentences: FlatSentence[] = [];
function sentencesFor(tl: Timeline): FlatSentence[] {
  if (cachedSentTl !== tl) {
    cachedSentences = [];
    for (const b of tl.beats) {
      for (const s of b.sentences) {
        cachedSentences.push({ lineId: s.lineId, startMs: s.startMs, endMs: s.startMs + s.audioDurMs });
      }
    }
    cachedSentTl = tl;
  }
  return cachedSentences;
}

/** PANEL-9 R5: scene drawers that threw during this render (deduped).
 *  Read by the studio after a render to list every silently-failed scene. */
export const sceneRenderErrors: { scene: string; message: string }[] = [];

function groupsFor(tl: Timeline): Group[] {
  if (cachedTimeline !== tl) {
    cachedGroups = computeGroups(tl);
    cachedTimeline = tl;
  }
  return cachedGroups;
}

function groupAt(tl: Timeline, tMs: number): Group | null {
  const gs = groupsFor(tl);
  let lo = 0;
  let hi = gs.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const g = gs[mid];
    if (tMs < g.startMs) hi = mid - 1;
    else if (tMs >= g.endMs) lo = mid + 1;
    else return g;
  }
  return gs.length ? gs[Math.min(gs.length - 1, Math.max(0, lo))] : null;
}

/**
 * P1-2 (report) — ONE hero camera move per chapter: the single amplified
 * gesture that anchors its chapter, on top of the always-on drift. Each is a
 * pure function of (gt, groupDur) — scrub-deterministic like everything
 * else — and each chapter's hero scene was picked from the actual script
 * structure. Amplitudes were chosen so bottom-zone content stays clear of
 * the caption pill under the guard's exact-camera mode (setGuardCamera):
 * pushes are capped (+0.035..0.04), trucks are horizontal-only (the pill's
 * y-band never moves).
 * PANEL-10: the LAST rise (ch7 fundSplit) is gone — a rise translates the
 * whole canvas, so it lifted the scene title into the fixed watermark band
 * (D-08) and the callback chip into the caption pill (D-09) in the same
 * breath. Lesson: rises are only safe on scenes with no furniture within
 * amt px of either band; every hero move is now truck or push/pullback,
 * and guard v2 (edge + fixed-furniture checks) sweeps all of them.
 */
// ── U-4 (F-03 — THE DWELL LAW): per-type focus anchors for the sub-cut
// punch. Design-grid px (1920×1080) + a modest 0.06-0.10 scale step — the
// punch reads as a cut to the focal mass, never as a zoom effect, and
// stays inside the certified camera envelope (the exit release prevents
// compounding with the exit grammar).
const DWELL_FOCUS: Record<string, { px: number; py: number; s: number }> = {
  statReveal: { px: 1150, py: 400, s: 0.08 },
  bigText: { px: 720, py: 470, s: 0.07 },
  host: { px: 780, py: 470, s: 0.07 },
  trioConverge: { px: 960, py: 470, s: 0.08 },
  barsCompare: { px: 700, py: 450, s: 0.08 },
  stampCard: { px: 1080, py: 460, s: 0.07 },
  quoteCard: { px: 760, py: 450, s: 0.07 },
  statCards: { px: 640, py: 430, s: 0.09 },
  splitNumbers: { px: 960, py: 480, s: 0.07 },
  oddsSpread: { px: 860, py: 480, s: 0.08 },
  wrapperMatrix: { px: 960, py: 500, s: 0.07 },
  ownerWorker: { px: 960, py: 450, s: 0.07 },
  flowLiquidity: { px: 1160, py: 480, s: 0.08 },
  prorationDemo: { px: 780, py: 470, s: 0.08 },
  caseFiles: { px: 880, py: 470, s: 0.08 },
  navGap: { px: 960, py: 500, s: 0.08 },
  aiDatacenter: { px: 900, py: 480, s: 0.07 },
  chartJourney: { px: 820, py: 480, s: 0.08 },
  feeStack: { px: 880, py: 500, s: 0.08 },
  bullCase: { px: 960, py: 490, s: 0.07 },
  auditChecklist: { px: 1000, py: 460, s: 0.08 },
  systemMap: { px: 900, py: 520, s: 0.08 },
  commentPrompt: { px: 760, py: 460, s: 0.07 },
  endScreen: { px: 620, py: 470, s: 0.06 },
};
const HERO_MOVES: Record<number, { scene: string; key?: string; move: 'pullback' | 'push' | 'truck' | 'rise'; amt: number }> = {
  // P1-9 (report §12.9): every hero amplitude ×1.4 — the v3 camera nearly
  // doubled v2 and still read sub-threshold on a phone; the panel's bar for
  // a "hero" gesture is a move you can screenshot.
  //
  // AUDIT-2 / §10.3 (report Phase 2 — "raise the camera register"): trucks
  // ×1.52 to the report's 320px target, pushes and pullbacks to ~9-12%,
  // re-certified against the guard sweep (tools/render-check.mjs, dense
  // exit/mid grid + edge checks). A tripod with a tremor is now an
  // operator; the amplitudes below are what the guard still certifies
  // clean with content envelopes unchanged.
  //
  // PHASE-0 (100-judge report §6, Fix 4 — DOUBLE THE HERO AMPLITUDES):
  // the pixel audit's direction verdict: "camera amplitude sub-perceptual
  // at the phone gate — pushes ride 0.93-1.09, drift 52/32px; single-digit
  // pixel motion for most of the film". The report's prescription: pull-
  // backs to ~0.15-0.18, trucks to 300-400px, one guard re-sweep as the
  // referee. fundSplit's truck holds at 60 (the QA-SWEEP corridor note
  // below — the host corridor has no headroom; its 24% empty-band fix
  // came from content, not camera). takeaways' push holds (the reading
  // column owns the width).
  // U-15 (100-JUDGE VISUAL AUDIT — THE COLD OPEN'S DOLLY): the old ch1 hero
  // move targeted 'divergeK' — a scene that no longer exists in this film's
  // script (the cold open is statReveal/c1-open), so chapter 1 shipped with
  // NO hero gesture at all. The audit hands the move to the cold open: a 6%
  // dolly across the FIRST EIGHT SECONDS (the three-beat choreography's own
  // camera), then held. The `key` field scopes the move to the sceneKey —
  // the finale's statReveal reprise (c9-return) keeps its own grammar.
  0: { scene: 'statReveal', key: 'c1-open', move: 'push', amt: 0.06 },
  1: { scene: 'barsCompare', move: 'truck', amt: 120 },       // P1 HERO RETARGET: this film's ch2 hero is the launches/assets bars — chartJourney never occurs in chapter 2
  2: { scene: 'wrapperMatrix', move: 'truck', amt: 100 },     // P1 HERO RETARGET: the four wrappers own chapter 3
  3: { scene: 'flowLiquidity', move: 'truck', amt: 110 },     // P1 HERO RETARGET: the cash plumbing owns chapter 4
  4: { scene: 'caseFiles', move: 'truck', amt: 90 },          // P1 HERO RETARGET: the dossier owns chapter 5
  5: { scene: 'navGap', move: 'push', amt: 0.08 },            // P1 HERO RETARGET: the NAV gap owns chapter 6
  // QA-SWEEP: fundSplit's truck 110 → 60 — the ±55px swing (plus drift ±22
  // and the 0.40× foreground parallax on the side host) squeezed the host
  // corridor between the right stat-card column (right edge 1446) and the
  // frame edge past what any static position satisfies: at 110 the guard's
  // edge rule flagged 11-28px clips at the group exit. At 60 the corridor
  // clears both sides with margin; the twist still travels.
  6: { scene: 'bullCase', move: 'truck', amt: 90 },           // P1 HERO RETARGET: the bull case owns chapter 7 (fundSplit never occurs)
  7: { scene: 'auditChecklist', move: 'push', amt: 0.07 },    // P1 HERO RETARGET: the eight-question audit owns chapter 8
  8: { scene: 'endScreen', move: 'pullback', amt: 0.18 },     // ch9 — the wide farewell (1.8x)
};

/**
 * Camera v3 (v8 panel). v2 fixed the wobble and added parallax, but the
 * AMPLITUDE was below perception: 0.028 scale over a 6-8s scene is ~30px
 * of edge motion at 1080p — invisible next to a 40px caption. v3 nearly
 * doubles every value: single-subject scenes push 0.052, bigText dollies
 * 0.08, comparisons pull -0.026, drift runs 22/13px. Still slow, still
 * scene-intent-driven, still a pure function of (gt, groupDur) — but now
 * it FELT on a phone screen, which is where the audience actually is.
 * P1-2 (report) adds: the bigText ANTICIPATION pull-back (a 2.2% recoil
 * during the first 700ms that releases into the dolly — the wind-up every
 * slam needs), the per-chapter hero moves above, and the scene EXIT
 * envelope (content drifts up 30px and dissolves through light in the last
 * 420ms of every group — scenes used to cut off mid-life).
 */
function cameraV2(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  gt: number,
  groupDur: number,
  sceneType: string,
  chapterIdx: number,
  groupIdx: number,
  sceneKey: string,
  /** PHASE 3: the timeline's FINAL group skips the exit grammar entirely —
   *  the film ENDS on its host; an exit animation on the outro both crops
   *  the full-figure close-up (the lift pushed the apex band past the top
   *  edge, sweep-verified) and animates a cut to nothing. */
  isFinalGroup = false,
  /** 100-JUDGE VISUAL AUDIT (defect D-25 — THE HOST WALKS HIS OWN SCENE
   *  OUT): the LEAD beat's scene type for this group (the group's first
   *  beat, passed from drawFrame). HOST-led groups upgrade exit style 0
   *  to the character walk-out — the camera-only lift/truck never walks
   *  a presenter off, and the character exit keyed to groupIdx parity
   *  sampled host groups only ~22% of the time. */
  groupLeadType = 'host',
  /** PROGRAM E-5 (100-JUDGE VISUAL AUDIT — BREAK THE LONG RUNS): the
   *  focused wrapper index for wrapperMatrix groups — each wrapper gets
   *  its own HERO TRUCK (the HERO_MOVES grammar): the camera trucks
   *  toward the focused column, eased on the group clock, exactly zero
   *  at both ends. Same amplitudes the guard certified for fundSplit's
   *  truck (60px). */
  wrapperFocus = -1,
  /** U-4 (F-03 — THE DWELL LAW): the beat's dwell plan (sub-cuts + streak
   *  staging flag) and its absolute clock — the camera switches state at
   *  each 18s seam INSIDE the hold. Duration-preserving by design.
   *  U5b: stage rotates std/alt/desk — three framings per streak. */
  dwell?: { subCount: number; stage?: 'std' | 'alt' | 'desk' },
  dwellBeat?: { startMs: number; endMs: number; beatIndex: number; tMs: number }
): void {
  const p = clamp01(gt / Math.max(1, groupDur));
  // scenes that present a single subject push in; comparison scenes pull out
  // AUDIT-2 / §10.3 (report Phase 2): the register rises to the panel's
  // numbers — single-subject pushes 0.052 → 0.12, bigText dollies
  // 0.08 → 0.14, comparisons −0.026 → −0.045, drift 22/13 → 34/20. The
  // code's own history conceded the v3 values "still do not FELT on a
  // phone"; these are the report's amplitudes, guard-sweep certified.
  const isComparison =
    sceneType.includes('split') || sceneType.includes('Compare') ||
    sceneType === 'ownerWorker' || sceneType === 'trioConverge';
  // PLAYBOOK D1 (report §8.3 — OPERATOR PERSONALITIES): uniform camera
  // grammar reads as template. Each scene FAMILY now gets its own
  // operator:
  //   STAT rooms (statCards/gauge/pie/dot/fundSplit) — TRIPOD: the
  //     breathing zoom is CUT; one slow push on the hero number only.
  //   JOURNEY charts (chartJourney/chartTwin) — TRACKING: the camera
  //     leads the draw-on head (the existing chartJourney truck,
  //     extended to the twin charts at half weight).
  //   STATEMENT beats (bigText/stampCard) — HARD CUT, ZERO MOTION for
  //     the first 500ms: stillness IS the emphasis (the anticipation
  //     recoil and dolly release AFTER the still frame).
  //   HOST/editorial — keeps the breathing zoom (the house grammar).
  const isStat =
    sceneType === 'statCards' || sceneType === 'recessionGauge' ||
    sceneType === 'pieChart' || sceneType === 'dotGrid' || sceneType === 'fundSplit';
  const isStatement = sceneType === 'bigText' || sceneType === 'stampCard';
  const isJourney = sceneType === 'chartJourney' || sceneType === 'chartTwin';
  let camScale: number;
  if (isStat) {
    // TRIPOD: locked scale, ONE slow push to the hero number — the push
    // releases after the number lands (~1.6s), 0.06 of travel, held.
    const pushT = easeInOutSine(clamp01((gt - 1600) / Math.max(1, groupDur - 1600)));
    camScale = 1.0 + 0.06 * pushT;
  } else if (isStatement) {
    // STATEMENT: dead still for 500ms, then the dolly releases into it.
    const rel = easeInOutSine(clamp01((gt - 500) / Math.max(1, groupDur - 500)));
    camScale = 0.94 + (AMP.bigTextDolly + 0.04) * rel;
  } else {
    const target = sceneType === 'bigText' ? AMP.bigTextDolly : isComparison ? -0.036 : sceneType === 'statReveal' ? 0.10 : sceneType === 'navGap' ? 0.08 : sceneType === 'prorationDemo' ? 0.08 : AMP.scenePush; // P2/P3 + F-14 BOTTOM-HEAVY LAW: statReveal 0.10, navGap 0.08, prorationDemo 0.08 (content runs to the caption zone)
    // PHASE-3 (report §11 Phase 3): the camera base was probed as a presenting-
    // scale lever (0.93 → 1.0 for the host stage) and MEASURED against the
    // figure's real envelope: at 1.0 the 2.8 figure's egg dome slices at y=0
    // (head-probe row 0 on the editorial beat — the round-2 head-crop class
    // returns). The 0.93 pull-back is what buys the vertical envelope the
    // 2.8 scale needs (head top ~49, shoes ~791, shadow ~847 — clear of both
    // caption pills); it STAYS. The presenting scale rides HOST_SCALE alone
    // (2.4 → 2.8, +17% linear, +36% figure ink area) — the report's own
    // fallback governs the remainder ("take the area from the empty left
    // third; the composition has headroom to give").
    const zBase = sceneType === 'bigText' ? 0.90 : isComparison ? 1.0 : 0.93;
    camScale = zBase + target * easeInOutSine(p);
  }
  // P1-2: anticipation pull-back before bigText — recoil up to 3.2% during
  // the first 700ms, releasing straight into the dolly.
  // BLUEPRINT Phase 1: the recoil rises 0.032 -> 0.06 (AMP.anticipation)
  // — "the wind-up must be felt".
  // PLAYBOOK D1: the recoil waits out the 500ms dead-still window (the
  // hard cut lands FIRST; the wind-up belongs to the release, not the
  // statement's arrival).
  if (sceneType === 'bigText' && gt > 500 && gt < 1200) {
    camScale *= 1 - AMP.anticipation * Math.sin(((gt - 500) / 700) * Math.PI);
  }
  // slow consistent drift, always screen-left-to-right (no beatIndex term)
  // PREMIUM UPGRADE FIX 4 (100-judge critique §5.1): 22/13 → 52/32 — the
  // baseline drift rises above the 6px phone-feed perception threshold
  // (52px at 1080p = 8.7px at the 320px gate). The settling frame BREATHES.
  // PLAYBOOK D1: STAT rooms and STATEMENT beats run TRIPOD/dead-still —
  // the drift mutes to a whisper there (the number is the event; the
  // camera must not compete with it).
  const driftK = isStat ? 0.25 : isStatement ? 0.1 : 1;
  let camX = Math.sin(gt / 7300) * 52 * driftK;
  let camY = Math.cos(gt / 9100) * 32 * driftK;
  // AUDIT-2 / §10.3 (report Phase 2): THE WHIP-TRUCK — every scene-group
  // entry lands with a fast 300ms camera settle from a displaced start
  // (~40px horizontal + a 3px drop), direction alternating by group
  // parity. Premium flat-animation moves the camera boldly BETWEEN stage
  // zones instead of dissolving between them; a tripod with a tremor is
  // now an operator. Exactly 0 at gt ≥ 300 — the handoff to the drift is
  // pop-free, and it stays a pure function of (gt, groupIdx).
  if (gt < 300) {
    const dir = groupIdx % 2 === 0 ? 1 : -1;
    const whip = 1 - easeOutCubic(clamp01(gt / 300));
    // BLUEPRINT Phase 5 (report §11): the whip-truck doubles 40 -> 90px
    // (AMP.whipPx) — scene entries land as an operator's settle, paired
    // with the Phase-4 smear on the slam cuts.
    camX += dir * AMP.whipPx * whip;
    camY += 4 * whip;
  }
  // P2 U10 (SIMPLIFY THE CAMERA — RETIRED): the micro-event scheduler
  // (a 700ms push + 14px truck every ~4s in chapters 1-3) fought the
  // ambient drift — constant small motion reads nervous, not premium.
  // Fewer, larger events own the frame now: the whip, one hero move per
  // chapter (the hero map), the reaction pushes, and the U14 pattern
  // interrupts (scene/body events, not camera noise). The first-60s
  // cadence is enforced by the interrupt sweep (tools/interrupt-sweep.mjs)
  // instead of a camera tick.
  const _ = chapterIdx; // kept: the chapter-1-3 scope remains meaningful for the sweep
  // PLAYBOOK D1 + D3 follow-up: the chartJourney legacy tracking term is
  // RETIRED — the ch2/ch3 hero TRUCKS (±150-190px) already lead the
  // draw-on; stacking the old ±32px term on top pushed the chart's
  // left edge past the frame bound (the two moves fought each other).
  // chartTwin keeps its (smaller, symmetric) tracking term below.
  // PLAYBOOK D1: the TRACKING operator extends to chartTwin at half
  // weight — the twin charts draw on like the journey does.
  // D3 follow-up: the truck now CENTERS on the draw window's midpoint
  // (the ±16px symmetric sweep keeps the left plot's registered edge
  // inside the frame at every certified camera state; the old −32px
  // one-sided pull dragged the plot's x=190 edge past the bound).
  if (sceneType === 'chartTwin') {
    const drawP = clamp01(gt / 2600);
    camX += (0.5 - easeOutCubic(drawP)) * 32;
  }
  // P1-2: the chapter's hero move — one amplified gesture per chapter.
  // U-15: a move MAY be scoped to one sceneKey (`key`) — the cold open's
  // 6% dolly rides the FIRST EIGHT SECONDS (eased over 8000ms, held after)
  // instead of the whole group. The scene-type match STAYS the primary
  // gate (a chapter's hero move belongs to its hero scene only — dropping
  // it would ride every scene in the chapter and sweep-violate every
  // certified envelope).
  const hero = HERO_MOVES[chapterIdx];
  const heroScoped =
    !!hero && hero.scene === sceneType && (!hero.key || hero.key === sceneKey);
  let roll = 0; // P1-9: 0.2° roll rides the trucks (see HERO_MOVES note)
  // P2-4 (100-judge audit, Table 4 — "one true dolly-with-rotate on the
  // formation"): the cold open's K formation gets the film's only
  // combined camera gesture — through the tear (gt 4.4-7.1s) the camera
  // PUSHES IN 5% while ROLLING 0.35° into the strike, both eased and
  // exactly zero at each end (no pop in, no pop out). Dolly + rotate in
  // one operator's move — the camera answers the event.
  if (sceneType === 'divergeK' && sceneKey === 'c1-k-open' && gt > 4400) {
    // panel r3 findings applied: (1) the push HELDS (the old gt<7100 guard
    // popped the scale back −7% in one frame at the window edge); (2) the
    // roll RISES WITH THE DOLLY AND HOLDS into the settle (the sin(πe)
    // wrapper returned it to zero exactly when the stills were judged —
    // correctly invisible); (3) 0.8° — the panel's readability floor —
    // releasing across the scene's long tail so the next cut is level.
    const e = easeInOutSine(clamp01((gt - 4400) / 2700));
    const rel = gt > 8200 ? easeInOutSine(clamp01((gt - 8200) / 2400)) : 0;
    camScale += 0.07 * e;
    roll += 1.1 * (1 - rel) * (Math.PI / 180); // panel r4: 1.1° — unmistakable on the rules, still subtle
  }
  if (hero && heroScoped) {
    // U-15: the cold open's dolly releases across the first 8 seconds and
    // HOLDS (the panel's hold-the-move rule from the divergeK dolly — a
    // windowed move pops the scale back at its edge).
    const heroE = hero.key === 'c1-open'
      ? easeInOutSine(clamp01(gt / 8000))
      : easeInOutSine(p);
    if (hero.move === 'pullback') camScale -= hero.amt * heroE;
    else if (hero.move === 'push') camScale += hero.amt * heroE;
    else if (hero.move === 'truck') {
      camX += hero.amt * (heroE - 0.5);
      // the roll peaks mid-truck and is exactly 0 at both ends — no pop in,
      // no pop out; ≤3.4px of corner displacement at 0.2°
      roll = 0.2 * (Math.PI / 180) * Math.sin(Math.PI * heroE);
    }
    else if (hero.move === 'rise') camY -= hero.amt * heroE;
  }
  // PROGRAM E-5 — THE PER-WRAPPER HERO TRUCK: wrapperMatrix's four-column
  // row gets a HERO_MOVES-grade truck per focused wrapper — the camera
  // eases toward the focused column over the group's body and holds, then
  // releases FULLY by p 0.82 — the exit grammar owns the final band and
  // the two cameras must never compound (the sweep convicted the compound:
  // a 25px truck + the exit drift walked the left-rail host's feet band
  // past the frame edge). Amplitude 44px (inside fundSplit's certified 60px
  // corridor); the sign follows the focused column's side. Pure f(gt,
  // focus).
  if (sceneType === 'wrapperMatrix' && wrapperFocus >= 0) {
    const wE = easeInOutSine(p);
    const release = p > 0.70 ? 1 - easeInOutSine(clamp01((p - 0.70) / 0.12)) : 1;
    camX += 44 * ((wrapperFocus - 1.5) / 1.5) * wE * release;
  }
  // AUDIT-ROUND-2 (fix 27 — SCENE-GROUP CAPS, the mid-scene REFRAME): any
  // group longer than 12 seconds holding ONE staging is a swipe risk
  // ("scene groups holding one staging for ten to twenty seconds with
  // gesture cycling as the only novelty"). At the group's mid-seam the
  // camera now REFRAMES — a 300ms eased truck to a new framing offset that
  // HOLDS through the scene's body, then eases back out through the final
  // 15% so the exit grammar never compounds with it (the guard's edge
  // envelope is certified for the exit stack alone — sweeping taught us the
  // hard way that a reframe HELD to the last frame pushes edge-marginal
  // content past the frame bounds). Same content, new staging — an internal
  // payoff at the seam, on every long scene in the film (host scenes already
  // walk between the widened stage blocks — fix 15; this covers the data
  // rooms). Pure function of (gt, groupDur) — scrub-safe, guard-clean.
  // 100-JUDGE PANEL / Phase 4 item 4.1 — BREAK THE LONG HOLDS: the rule is
  // "no scene group over ≈30s without a reframe, prop arrival, or sub-cut",
  // and the film holds THREE 42-50s stages (D-07: aiDatacenter c6-ai 49.9s,
  // fundSplit c8-fund 42.5s, oddsSpread c8-odds 50.1s — the three longest
  // single-scene holds on the map). Their groups get the reframe at the
  // same amplitudes from 9s (the cap's windows run 8-13s there), and the
  // scenes themselves carry the OTHER half of the fix: a second CONTENT
  // arrival at the stage's own 55% seam (see the drawers — beatP-keyed, so
  // it lands once per stage no matter where the cap's seams fall).
  // P2 U10 (SIMPLIFY THE CAMERA — RETIRED): the mid-scene reframe is the
  // second system that fought the drift (the audit: "two systems fighting").
  // The long-stage anti-boredom duty it carried moves to the scenes' own
  // content arrivals at the 55% seam (which exist in the drawers) and the
  // chapter hero move — the operator now SETTLES between events, which is
  // what a premium operator does. _groupDur kept for the sweep scripts.
  {
    void groupDur; void groupIdx;
  }
  // ── U-4 (VISUAL QUALITY JUDGMENT F-03 — THE DWELL LAW, camera pass) ───────
  // Duration-preserving: the beat's startMs/endMs are NEVER touched (the
  // runtime stays exactly as scripted). What changes is the camera INSIDE
  // a hold: a beat longer than 18s renders ceil(dur/18s) camera states.
  // U5b (report Part 3 — THE RETENTION PACING LAW): the sub-cut is a
  // PERCEPTIBLE EVENT, not a scale step. The old 0.06-0.10 punch read as
  // nothing at the feed (F-08's pixel-identical frames), so:
  //   • SCALE_STEP rises to 0.16 (the report's number) with a crisp 4-frame
  //     push-in at each sub-cut seam (PUSH_FRAMES — the cut's own impact),
  //   • odd sub-cuts punch toward the scene's focus anchor, even sub-cuts
  //     hold the certified wide — wide → focal → wide → focal …
  //   • a 3rd+ consecutive beat of one scene type carries the stage flag:
  //     'alt' (the mirrored ±34px truck — the old reframe) and 'desk' (the
  //     desk-level framing — the camera drops toward the desk line and eases
  //     right: a THIRD setup, so a streak reads as three rooms, not one).
  // F-23 (report Part 2 — SUB-CUT COLLISIONS): the punch pivot Y is clamped
  // to 430 design px so the tightened framing never pushes the reading
  // column's body copy under the caption band (the sweep referees).
  // Benchmarks: visual change every 10-20s, pattern interrupt every 25-40s
  // (report Part 3.1). Pure f(t, beat) — scrub-safe.
  {
    const dwellPlan = dwell && dwellBeat ? dwell : null;
    if (dwellPlan && dwellBeat) {
      const tAbs = dwellBeat!.tMs;
      const bStart = dwellBeat!.startMs;
      const beatDur = Math.max(1, dwellBeat!.endMs - dwellBeat!.startMs);
      const subLen = beatDur / dwellPlan.subCount;
      const sub = Math.min(dwellPlan.subCount - 1, Math.max(0, Math.floor((tAbs - bStart) / subLen)));
      const seam = Math.max(0, (tAbs - bStart) - sub * subLen);
      // U5b: the sub-cut's own 4-frame push — scale snaps to the new framing
      // with a fast settle (≈170ms = 4 frames at 24fps) instead of a slow
      // 300ms ease that hid the state change.
      const PUSH_FRAMES = 4;
      const settleMs = (PUSH_FRAMES * 1000) / 24;
      const settle = easeInOutSine(clamp01(seam / settleMs));
      const release = sub === dwellPlan.subCount - 1
        ? 1 - easeInOutSine(clamp01((seam - subLen * 0.88) / Math.max(1, subLen * 0.12)))
        : 1;
      const k = settle * release;
      // F-23: the pivot Y clamp — anchors sit at or above 430 design px so
      // the punch never drives card body into the caption band.
      // U5b iter-2 (verified on the seam render): the 1.06 certified camera
      // cap consumed the whole 0.16 scale step on stat-family scenes whose
      // base push already rides ~1.06 — the sub-cut shipped invisible. The
      // framing switch now SPENDS THE ENVELOPE: the scale gain is clamped to
      // what the 1.06 cap allows and the PIVOT TRAVEL doubles (0.16 factor)
      // — the framing change reads as a recomposition (content shifts toward
      // the focus anchor), never as a zoom, and never leaves the envelope.
      const rawF = DWELL_FOCUS[sceneType] ?? { px: 960, py: 430, s: 0.16 };
      const f = { px: rawF.px, py: Math.min(rawF.py, 430), s: 0.16 }; // SCALE_STEP: the report's 0.16
      if (sub % 2 === 1) {
        const scaleGain = Math.min(f.s, Math.max(0, 1.06 - camScale));
        camScale += scaleGain * k;
        camX += (W / 2 - f.px * (W / 1920)) * 0.16 * k;
        camY += (H / 2 - f.py * (H / 1080)) * 0.16 * k;
      }
      // U5b: the streak framing rotation — 'alt' keeps the certified mirrored
      // truck; 'desk' is the third setup: a visible vertical reframe (drop to
      // the desk line) plus a lateral ease, released before the exit grammar.
      if (dwellPlan.stage === 'alt') {
        const inE = easeInOutSine(clamp01(gt / 400));
        const outR = 1 - easeInOutSine(clamp01((p - 0.88) / 0.12));
        camX += (dwellBeat!.beatIndex % 2 === 0 ? -34 : 34) * inE * outR;
      } else if (dwellPlan.stage === 'desk') {
        const inE = easeInOutSine(clamp01(gt / 400));
        const outR = 1 - easeInOutSine(clamp01((p - 0.88) / 0.12));
        camY += 30 * inE * outR;                       // the desk-level drop
        camX += 26 * inE * outR;                       // the third-setup offset
        camScale += 0.045 * inE * outR;                // a closer, lower room
      }
    }
  }
  // PANEL-12 / P2-6 (report §14.6): THE REACTION SHOT — a held-expression
  // beat on the twist (c8-fund), the paradox resolve (c7-paradox) and the
  // final takeaway (c9-three). The camera pushes toward the host's head
  // zone (pivot = his chest, so the head RISES into frame while the feet
  // stay clear of the caption band), while the scene's host renders at
  // faceScale 1.4 with the talk envelope paused — the same clock (both
  // consume reactionAt(), a pure function of sceneKey/gt/groupDur, so
  // they can never drift apart).
  // Amplitudes are calibrated per scene against the collision guard's
  // EXACT-camera pass: the paradox/takeaway frames carry wide reading
  // columns (1800px) that a 1.3× push would shove past the frame edge,
  // so those run gentler and let the face close-up carry the emotion;
  // fundSplit's right-column host can take the full travel. The guard
  // sweep (tools/render-check.mjs, dense exit/mid grid) is the referee.
  const rP = reactionAt(sceneKey, gt, groupDur);
  // the pre-reaction camera (the reaction beat is guard-exempt — see the
  // guardCamState publish below the exit grammar)
  // C3 (this pass): the exempted guard camera carries the CERTIFIED
  // envelope — the shipped prS captured the hero push UN-clamped (1.19
  // under the 1.06 law) and the reaction-window samples convicted content
  // the drawn camera never cropped (the c4-trade tile-exit class).
  const prX = camX, prY = camY, prS = Math.min(camScale, 1.06);
  if (rP > 0) {
    const spec = REACTIONS[sceneKey];
    const rs = 1 + spec.amp * rP;
    // VAULT NOIR v3: resolution-aware pivots (design 1920×1080 → canvas)
    const px0 = (spec.px ?? 960) * (W / 1920);
    const py0 = (spec.py ?? 540) * (H / 1080);
    camX = camX * rs + (W / 2 - px0) * (rs - 1);
    camY = camY * rs + (H / 2 - py0) * (rs - 1);
    camScale *= rs;
  }
  // P1-2 + PANEL-12/P2-2 (report §14.2): scene EXIT — a 4-GRAMMAR
  // ROTATION, stable and ordered by group index (deterministic):
  //   0 — the ivory lift (the house style; kept)
  //   1 — truck-out: the camera slides left and breathes out as the scene
  //       recedes (replaces the lift on every third group)
  //   2 — the K-wipe-through: the brand's own sweep CLOSES a scene (it
  //       already opens every chapter) — drawn over the frame in
  //       drawFrame's exit block; the camera itself holds still.
  //   3 — THE CHARACTER EXIT (PHASE 3, audit §8): the host WALKS the
  //       scene out, taking the last word with him — camera HOLDS while
  //       camState.exitCharP carries the exit progress to scenes-host,
  //       which plays the keyed walk cycle toward the stage edge. The
  //       audit: "camera-only exits are why scene changes feel like
  //       slide transitions."
  // The exit-lift monotony was the panel's finding: one repeated gesture
  // is not a rotation, and the visual interrupt cadence must match the
  // score's. Short groups (< 1.4s) never exit-animate (no flicker).
  // ── 100-JUDGE VISUAL AUDIT (defect D-25 — EXITS ARE FADES) ────────────────
  // two shipped gaps the defect names, fixed here:
  //   1. "the host almost never walks a scene out" — the character exit
  //      keyed to groupIdx parity, so HOST-led groups sampled it ~22% of
  //      the time (and the 2.65 main host was walkable-guarded out of it
  //      entirely). HOST-LED groups now take the character exit on styles
  //      0 AND 3 (groupLeadType passed from drawFrame) — 58% coverage —
  //      and the walkable guard opens to the full-figure host (the head
  //      headroom check unchanged).
  //   2. "the dead frame a fade leaves behind" — style 2's camera held
  //      still while the wipe's alpha envelope died to zero before the
  //      cut (a held, emptying frame). Style 2 now carries the apex-safe
  //      truck like styles 1/3 — the frame keeps moving through the cut.
  let charExit = 0;
  // P2-30 (report Part 2, fix "Skip"): the exit grammar SKIPS the short
  // 2.5-4s beat class — an exit inside a beat that young reads as exit
  // flicker (the frame starts leaving while the sentence is still landing).
  // The four-style rotation keeps cycling on the beats long enough to read
  // an exit (the U-14 rotation note above still holds for those).
  if (groupDur > 4000 && !isFinalGroup) {
    const exitP = clamp01((gt - (groupDur - 420)) / 420);
    // 100-JUDGE VISUAL AUDIT (U-14 — STYLES 2/3 MUST APPEAR IN REELS): the
    // rotation keyed on groupIdx parity alone, so the sampled reels only
    // ever drew lift and truck — the iris exit and the character walk-out
    // were "coded but unsampled". The rotation now keys on groupIdx +
    // chapterIdx: every chapter cycles the four grammars from a different
    // phase, so any multi-chapter reel demonstrates all four exits.
    // Deterministic, scrub-safe; each style's camera behaviour is the
    // certified one (the guard sweep arbitrates the envelopes).
    const exitStyle = (((groupIdx + chapterIdx) % 4) + 4) % 4;
    // D-25: HOST-LED groups upgrade style 0 (the camera-only lift that
    // full-figure host scenes already decline) to the CHARACTER EXIT —
    // the host takes his own scene out instead of the camera sliding.
    const exitStyleEff = exitStyle === 0 && groupLeadType === 'host' ? 3 : exitStyle;
    if (exitP > 0) {
      const e = Math.pow(exitP, 1.5);
      if (exitStyleEff === 0) {
        // the house lift — lift 34px, recede 1.5%
        // PHASE 3 sweep finding: on FULL-FIGURE HOST scenes (type 'host')
        // the lift's camY pushes the registered apex band past the top
        // edge (c9-close: apex design top 59.7 at rig 2.64, groundY 696;
        // screen top = 30.9 + camY·1.06 -> -5px at e=1 — a crop the old
        // %3 rotation never landed on this group). The audit's own rule
        // — "the exit stack yields when it would crop" — applied to the
        // lift: host scenes take the TRUCK (side motion, apex-safe).
        if (sceneType === 'host') {
          camX -= 26 * easeInQuad(exitP);
          camScale *= 1 - 0.012 * exitP;
        } else {
          camY -= 34 * e;
          camScale *= 1 - 0.015 * e;
        }
      } else if (exitStyleEff === 1) {
        // truck-out — slide 26px left, breathe out 1.2%
        camX -= 26 * easeInQuad(exitP);
        camScale *= 1 - 0.012 * exitP;
      } else if (exitStyleEff === 2) {
        // D-25: the K-wipe closes the scene AND the camera carries the
        // apex-safe truck — no more held, emptying frame before the cut.
        camX -= 26 * easeInQuad(exitP);
        camScale *= 1 - 0.012 * exitP;
      }
      // exitStyleEff 3: the character walks the scene out AND the camera
      // carries the apex-safe truck — groups whose only host cannot walk
      // (perched side hosts, the close-up outro) still get a visible exit,
      // never a dead hold; walkable hosts compound the walk on top.
      if (exitStyleEff === 3) {
        charExit = e;
        camX -= 26 * easeInQuad(exitP);
        camScale *= 1 - 0.012 * exitP;
      }
    }
  }
  camState.exitCharP = charExit;
  // PLAYBOOK D3 (report §8.3 — KILL THE EDGE-VIOLATION CLASS): the
  // sweep's 1,227 edge violations were exit-window content pushed past
  // the frame bound by the exit grammar + max push scale compounding.
  // The exit stack now yields when it would crop: exit lifts/trucks are
  // clamped so the effective scale NEVER exceeds 1.06 during the exit
  // window (the certified envelope for the shipped layouts). This
  // is the structural fix — layouts no longer depend on per-scene
  // hand-tuning to stay inside the frame.
  // VAULT NOIR fix (harness dense sweep @1163.3s): the 0.22 scenePush
  // under the 1.12 cap drove the full-figure host room to scale 1.12 —
  // the 2.65 rig's crown (design top ≈ 39) transformed to −47px: the
  // presenter shipped decapitated for the punch's length. The cap
  // returns to the certified 1.06 envelope (the exit-recede value this
  // file already trusts): the push still travels 13% from the 0.93 base,
  // and every registered bottom ≤ 766 clears the worst-case pill band
  // at (y−540)·1.06+540+34. Data-scene slams keep their punch through
  // the cut transient (scalePunch), which the guard already exempts.
  if (camScale > 1.06) camScale = 1.06;
  if (groupDur > 1400) {
    const exitP0 = clamp01((gt - (groupDur - 420)) / 420);
    if (exitP0 > 0 && camScale > 1.06) {
      // the exit recede must not compound with a high push: trade the
      // scale for pure motion (the lift/truck still reads; the crop dies)
      camScale = 1.06 + (camScale - 1.06) * (1 - exitP0);
    }
  }
  camState.dx = camX * camScale;
  camState.dy = camY * camScale;
  camState.scale = camScale;
  // BP-2 (review Part 2 — THE PARALLAX LAW): the stage's deep layers read
  // this snapshot to move at 0.15-0.88× of the camera — the depth stack
  // that turns pushes into a CAMERA (see theme.setStageCam / stage.ts).
  setStageCam(camState.dx, camState.dy, camState.scale);
  // guardCamState carries the PRE-REACTION camera for the collision guard:
  // the reaction push is a 1.2s emotional BEAT — the same transient class
  // as the cut punch (scalePunch), which the guard already exempts by
  // design (it is not part of camState either). Steady framing (push,
  // drift, whip, hero moves, exit grammar) is asserted exactly; the beat
  // crops the way every close-up in flat-animation cinema does. The exit
  // grammar and the reaction window never co-occur (gt 0.42d vs d-420),
  // so the pre-reaction stash is exact whenever a reaction is live.
  guardCamState.dx = rP > 0 ? prX : camX;
  guardCamState.dy = rP > 0 ? prY : camY;
  guardCamState.scale = rP > 0 ? prS : camScale;
  // C4 (this pass): the guard camera publishes BEFORE the scene draw — the
  // room furniture that registers camera-riding bands (the data shelf) reads
  // guardCamera() during bg; the shipped publish sat after the scene loop,
  // so those bands registered against a null camera (raw design px) and the
  // guard convicted scene titles against the phantom band. The post-loop
  // publish below stays (idempotent, covers the overlay layer).
  if (collisionGuard.enabled) setGuardCamera(guardCamState.dx, guardCamState.dy, guardCamState.scale);
  // VAULT NOIR v3: the camera stack pivots on the FRAME centre (any canvas
  // size composes identically to the 1080p design)
  ctx.translate(W / 2 + camX, H / 2 + camY);
  ctx.scale(camScale, camScale);
  ctx.translate(-W / 2, -H / 2);
  // P1-9: the truck roll — applied around the frame centre after the
  // camera stack so it reads as the camera body tilting, not the scene
  if (roll !== 0) {
    ctx.translate(W / 2, H / 2);
    ctx.rotate(roll);
    ctx.translate(-W / 2, -H / 2);
  }
}

/** P1-2 — per-chapter ENTRY styles: each chapter's first scene group opens
 *  with its own signature entrance (rotating family of four, all light-
 *  register: white/ivory washes, never dark). Drawn over the scene, under
 *  the captions, decaying inside 520ms. */
function chapterEntry(ctx: CanvasRenderingContext2D, W: number, H: number, gt: number, chapterIdx: number): void {
  const DUR = 520;
  if (gt < 0 || gt > DUR) return;
  const p = clamp01(gt / DUR);
  const fade = 1 - p;
  const style = chapterIdx % 4;
  ctx.save();
  if (style === 0) {
    // settle — a soft navy glass veil thins out while the content settles
    ctx.globalAlpha = 0.42 * fade;
    ctx.fillStyle = PALETTE.bgTop;
    ctx.fillRect(0, 0, W, H);
  } else if (style === 1) {
    // 100-JUDGE VISUAL AUDIT (U-14 — THE CHAPTER-ENTRY IRIS BECOMES THE %
    // GLYPH DILATING, NOT A RING): the entry iris was a dark glass ring
    // retreating from the centre — a generic lens open, the quietest
    // reading of the brand's own transition. The entry is now the FILM's
    // signature object doing it: the struck-brass % GLYPH dilates from
    // the vault's centre (scale 0.30 → 1.55, the same ease the ring rode)
    // under the thinning navy veil — the chapter opens THROUGH the film's
    // own mark, the one transition no template video has.
    const k = 0.12 + 0.95 * easeOutCubic(p);
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.78);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(Math.min(0.98, k), 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(10,20,44,${0.62 * fade})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // the % glyph — dilating, brass, the film's own mark opening the chapter
    ctx.save();
    ctx.translate(W / 2, H / 2);
    const gScale = 0.30 + 1.25 * easeOutCubic(p);
    ctx.scale(gScale, gScale);
    ctx.globalAlpha = 0.85 * fade;
    drawPct3D(ctx, 0, 0, 150, p, gt);
    ctx.restore();
  } else if (style === 2) {
    // wipe — a navy slab slides off right, revealing the scene behind it
    const x = easeOutCubic(p) * W;
    ctx.globalAlpha = 0.5 * fade + 0.14;
    ctx.fillStyle = PALETTE.bgTop;
    ctx.fillRect(x, 0, W - x, H);
  } else {
    // THE LIQUID-IRIS — the brand's own sweep opens the chapter (a
    // lighter, faster pass of the chapter-card transition)
    irisWipe(ctx, W, H, gt * 1.6, DUR * 1.6);
    ctx.globalAlpha = 0.2 * fade;
    ctx.fillStyle = PALETTE.bgTop;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/** Draw one complete frame of the video at absolute time tMs. */
/**
 * U6 (review Part 3 — THE FILM'S OWN DATA IN THE PROPS) — the room
 * plaque's committed read for the current beat. Every number here is the
 * film's OWN recurring data (the redemption trio the cold open stages,
 * the 50% hold the proration lesson teaches, the BBH survey's 84%, the
 * three vehicles the Fed note names) — never invented per-beat values.
 */
function roomDataFor(_scene: SceneCtx['beat']['scene']): ChapterRoomData {
  return {
    rows: [
      { k: 'REQUESTED', v: '$100,000', frac: 1 },
      { k: 'RECEIVED', v: '$50,000', frac: 0.5 },
      { k: 'HELD BACK', v: '$50,000', frac: 0.5 },
    ],
    gauge: { frac: 0.5, label: '50% HELD' },
    bars: [{ k: 'PLAN TO ADD', frac: 0.84, note: 'BBH 2026' }],
    rack: ['INTERVAL', 'TENDER', 'BDC'],
    cases: ['CLIFFWATER', 'BCRED', 'OBDC II'],
  };
}

export function drawFrame(
  ctx: CanvasRenderingContext2D,
  tl: Timeline,
  tMs: number,
  opts: RenderOptions
): void {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const t = clamp01(tMs / Math.max(1, tl.durationMs)) * tl.durationMs;
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  // 100-JUDGE PANEL REPORT (defect D11 — THE EDGE NOISE BAND): the scene
  // backgrounds paint in design space inside the camera transform, so a
  // positive camX exposed a transparent strip at the frame's left edge —
  // the grain's overlay composite over transparency printed the RAW tile
  // as RGB static down the whole strip (measured: 75px band, mean lum 115
  // vs 222 room, on every trucked scene's dense-mid frames). A screen-
  // space base coat under everything makes camera-exposed strips show
  // clean paper — the class dies for every scene and every camera state.
  // VAULT NOIR v3: the base coat is the same vertical gradient paintBg
  // fills with — camera pull-back exposes edges of BOTH at the same tones,
  // so the old flat-fill seam dies.
  {
    const bc = ctx.createLinearGradient(0, 0, 0, H);
    bc.addColorStop(0, PALETTE.bgTop);
    bc.addColorStop(0.72, mixHex2(PALETTE.bgTop, PALETTE.bgBottom, 0.85));
    bc.addColorStop(1, PALETTE.bgBottom);
    ctx.fillStyle = bc;
    ctx.fillRect(0, 0, W, H);
  }
  // v9 (report P0-1): per-frame collision-guard reset (no-op unless the
  // harness enabled it — zero cost in the studio render path)
  if (collisionGuard.enabled) resetGuard(`t=${Math.round(t)}ms`);
  resetFigureBands(); // U-2 (F-02): the always-on figure-band registry clears every frame, guard on or off
  // PHASE 1 (100-Judge audit Table 6): the scale-law figure registry and
  // the prop-ledger usage registry reset per frame alongside the guard —
  // the harness asserts THIS frame's stagings and props, never stale ones.
  resetFigureRegistry();
  resetOccupancy(); // PHASE 3: the area-occupancy registry resets with the rest
  resetPropLedger();
  resetPropDraws();
  // PHASE-0 (§7-D2): the caption-vs-headline registry resets per frame, so
  // a scene's declared headline only suppresses captions on its own frame.
  resetHeadlineDedup();

  const beat = beatAt(tl, t);
  const group = groupAt(tl, t);
  if (!beat || !group) {
    ctx.restore();
    paintBg(ctx, W, H, t);
    return;
  }

  const gt = t - group.startMs;
  const groupDur = Math.max(1, group.endMs - group.startMs);
  const bt = t - beat.startMs;
  const beatDur = Math.max(1, beat.endMs - beat.startMs);
  // PHASE 3 COMPOSITION: the frame's family context — scene drawers read
  // it to register figure/hero-object occupancy against the family floors
  // (composition.ts). Pure per-frame state, reset with the registries.
  {
    const sceneType = beat.beat.scene.type as string;
    setFrameContext({
      W, H,
      sceneKey: (beat.beat.scene as { sceneKey?: string }).sceneKey ?? sceneType,
      sceneType,
      family: familyOf(sceneType),
      t,
    });
  }
  // v8: this chapter's ambient tone rides the background wash
  const chapterTone = CHAPTER_TONES[Math.min(beat.chapter, CHAPTER_TONES.length - 1)];
  // B15 (MINT MONOTONY): the wash tint derives from the chapter.
  setWashChapter(beat.chapter);

  // speaking state + word times (local to beat)
  const wordTimes: number[] = [];
  // 100-JUDGE AUDIT (Part 8.2): the word texts, filtered and ordered EXACTLY
  // like wordTimes — the viseme estimator consumes the pair 1:1.
  const wordTexts: string[] = [];
  let speaking = false;
  for (const s of beat.sentences) {
    const sLocal = s.startMs - beat.startMs;
    // 100-JUDGE AUDIT (root-cause fix): this check compared ABSOLUTE time
    // `t` against BEAT-LOCAL `sLocal`, so `speaking` was false for every
    // beat that starts after ~30s of film time — silently zeroing the talk
    // envelope, the word-accent nods, the smear and the viseme on every
    // later beat (the panel's "frozen mouth" verdict, finally explained).
    // The correct comparison is bt (beat-local) against sLocal (beat-local).
    if (bt >= sLocal - 60 && bt <= sLocal + s.audioDurMs + 200) speaking = true;
    for (const w of s.words) {
      const wt = sLocal + w.t;
      if (wt >= bt - 2000 && wt <= bt + 400) {
        wordTimes.push(wt);
        wordTexts.push(w.w);
      }
      if (wt > bt + 400) break;
    }
  }
  // P1-6 (report §12.6): the active sentence, film-wide. The last sentence
  // that has started by t (held through the breath gap after it ends — the
  // pose holds too, then springs into the next sentence's gesture).
  const flat = sentencesFor(tl);
  let sIdx = -1;
  for (let i = 0; i < flat.length; i++) {
    if (flat[i].startMs <= t) sIdx = i;
    else break;
  }
  const activeSent = sIdx >= 0 ? flat[sIdx] : null;
  const prevSent = sIdx >= 1 ? flat[sIdx - 1] : null;
  // the same onsets poseAt consumes, in the group clock (g.t)
  const beatToGroup = beat.startMs - group.startMs;
  const gWordTimes = wordTimes.map((wt) => wt + beatToGroup);

  // P0-1 root fix (100-judge audit, Table 2): scene props INHERIT the
  // group's opening beat. Beats 2-5 of a multi-beat scene group ship `{}`
  // (the gauge group's debates/source/gaugeTo live only on beat 1), so the
  // debate cards VANISHED for ~75% of the scene — the audit frame's "left
  // 55% of the canvas empty while the headline promises contrasting
  // answers". The group is ONE continuous scene; its props must persist.
  // Current-beat keys still win (per-beat overrides stay possible).
  const groupFirstBeat = tl.beats[group.beatIdx];
  const sceneProps: Record<string, any> =
    groupFirstBeat && groupFirstBeat !== beat
      ? { ...groupFirstBeat.beat.scene, ...beat.beat.scene }
      : beat.beat.scene;
  const g: SceneCtx = {
    ctx,
    W,
    H,
    beatT: bt,
    // B18 (Visual Quality Audit — ENTRANCES STILL ON-SCREEN AT MID-SCENE):
    // the scene clock IS the beat clock now. The old g.t (= sceneT) reset
    // at every 12s-cap re-split (traced: 5738 -> 14 mid-beat), so every
    // entrance keyed on it RE-RAN mid-scene — the pie legend ghosted at
    // 55% of its beat, the +44% bar a stub at 55%, pills re-landing over
    // chart titles. beatT (t - beat.startMs) runs the whole scene run
    // continuously (traced 238 -> 13738 without a reset): entrances fire
    // ONCE, loops never snap. sceneT stays for the few callers that
    // genuinely want the re-split-local clock.
    t: bt,
    sceneT: bt + (beat.startMs - tl.beats[group.beatIdx].startMs),
    d: groupDur,
    p: clamp01(gt / groupDur),
    beatP: clamp01(bt / beatDur),
    s: sceneProps,
    beat: beat.beat,
    speaking,
    wordTimes,
    wordTexts,
    gWordTimes,
    sentenceId: activeSent?.lineId,
    prevSentenceId: prevSent?.lineId,
    sentenceT: activeSent !== null ? t - activeSent.startMs : undefined,
    sentenceDurMs: activeSent ? activeSent.endMs - activeSent.startMs : undefined,
    channelName: opts.channelName,
    nextVideoTitle: opts.nextVideoTitle,
    // 100-JUDGE PANEL / Phase 4 item 4.3: the beat's chapter index — the
    // value-plane rotation's key (theme.valuePlaneFor(g.chapterIdx)).
    chapterIdx: beat.chapter,
    // 100-JUDGE VISUAL AUDIT (D-07 — THE FRAMING ROTATION CLOCK): this
    // beat's index within its sceneKey run. The long-run scenes re-block
    // their framing from it (caseFiles %3, auditChecklist %3,
    // wrapperMatrix %2) — no scene holds one layout for 9-15 beats again.
    runIdx: runIndexOf(tl, beat),
    // PROGRAM D-4 (SECONDARY MOTION ON THE WORLD): the beat's walk phase
    // 0..1, computed from the beat's OWN walk props (walkMs / walkAcross
    // — the same clocks the scenes' walks consume). The bg() helpers
    // route it into paintBg → drawStageWorld so the desk set pieces
    // flutter under the stride. Undefined when the beat stages no walk.
    walkPhase:
      sceneProps.walkMs !== undefined && Number(sceneProps.walkMs) > 0
        ? clamp01(gt / Number(sceneProps.walkMs))
        : sceneProps.walkAcross !== undefined && sceneProps.walkAcross
          ? clamp01(gt / 2200)
          : undefined,
  };

  // scale context for non-1080p targets (design grid is 1920×1080)
  const sx = W / 1920;
  const sy = H / 1080;
  ctx.save();
  ctx.scale(sx, sy);
  // camera v2: scene-aware push/pull + consistent drift (PATCH 5)
  // P1-2: + chapter hero moves, bigText anticipation, scene exits
  // PANEL-12 / P2-2+P2-6: + exit-grammar rotation (groupIdx) and the
  // reaction-shot push (sceneKey) — both deterministic in (gt, groupDur)
  const allGroups = groupsFor(tl);
  const groupIdx = allGroups.indexOf(group);
  // D-25: the LEAD beat's type — a host-led group takes the character exit
  // on style 0 (the walk-out), not the camera-only lift.
  const leadBeat = group ? tl.beats[group.beatIdx] : null;
  const groupLeadType = leadBeat ? String(leadBeat.beat.scene.type) : String(beat.beat.scene.type);
  cameraV2(ctx, W, H, gt, groupDur, beat.beat.scene.type, beat.chapter, groupIdx, beat.beat.scene.sceneKey,
    groupIdx === allGroups.length - 1, groupLeadType,
    // PROGRAM E-5: the focused wrapper index drives wrapperMatrix's hero truck
    beat.beat.scene.type === 'wrapperMatrix'
      ? Number(beat.beat.scene.focus ?? -1)
      : -1,
    // U-4 (F-03): the dwell plan + the beat's absolute clock drive the
    // duration-preserving camera sub-cuts inside long holds
    beat.dwell,
    { startMs: beat.startMs, endMs: beat.endMs, beatIndex: beat.beatIndex, tMs: tMs });
  // 1-2% scale punch that decays over 160ms right after each hard cut
  // PANEL-12 / P2-3 (report §14.3): bigText and stampCard land the film's
  // loudest words — their punch amplifies 0.035 → 0.05 so the cut itself
  // carries the slam.
  // BLUEPRINT Phase 5 (report §11): scene changes become HARD CUTS with a
  // 5% punch on the new staging — the punch rises to 0.05 for EVERY scene
  // (AMP.cutPunch), because the ivory dissolve that used to carry scene
  // changes is now reserved for chapter boundaries.
  // P3 hero register: the statement slams punch at HERO.punch (0.075 —
  // 2.5x the ambient cut) — the cut itself carries the slam.
  const punchAmp =
    beat.beat.scene.type === 'bigText' || beat.beat.scene.type === 'stampCard'
      ? HERO.punch
      : AMP.cutPunch;
  const punch = scalePunch(gt, 200, punchAmp);
  if (punch !== 1) {
    ctx.translate(W / 2, H / 2);
    ctx.scale(punch, punch);
    ctx.translate(-W / 2, -H / 2);
  }

  const drawer = SCENES[beat.beat.scene.type] ?? hostScene;
  // PROGRAM E-1 (100-JUDGE VISUAL AUDIT — ZERO DEAD FRAMES): paint the
  // scene plate BEFORE the first drawer frame at every group boundary —
  // the room is ON the frame at gt 0 even if the drawer's content is
  // still at alpha 0 (the plate is background-grade; the drawer's own
  // bg() overpaints it harmlessly). The film's first frame is the poster
  // promise, never a bare canvas; the render sweep's frame-zero occupancy
  // floor + emptiness probe enforce it from the harness side.
  if (gt < 40) {
    scenePlate(ctx, 1920, 1080, chapterTone ?? 'neutral', 0.9, undefined,
      { furniture: beat.beat.scene.type !== 'bigText' && beat.beat.scene.type !== 'stampCard' });
  }
  // BLUEPRINT Phase 4 (report §11): the TWO-FRAME CAMERA SMEAR on data
  // slams — a 45%-alpha re-draw of the scene offset 10px for the first
  // 66ms of every bigText / stampCard group: the visible two-frame
  // discontinuity the eye reflexively tracks, the cheapest impact money
  // can buy. The ghost draws UNDER the solid pass; the guard is muted
  // for the ghost so only the solid geometry is asserted. Render cost:
  // 2 scene draws on 2 frames per slam (~+1% on cuts).
  const slamGhost =
    (beat.beat.scene.type === 'bigText' || beat.beat.scene.type === 'stampCard') && gt < 66
      ? Math.sin((gt / 66) * Math.PI)
      : 0;
  if (slamGhost > 0.02) {
    const gEnabled = guardRef.enabled;
    guardRef.enabled = false;
    ctx.save();
    ctx.globalAlpha = 0.45 * slamGhost;
    const gx = (groupIdx % 2 === 0 ? 1 : -1) * 10 * slamGhost;
    ctx.translate(gx, 0);
    try {
      g.chapterTone = chapterTone;
      drawer(g);
    } catch { /* the ghost is decorative — a throwing ghost never fails the frame */ }
    ctx.restore();
    guardRef.enabled = gEnabled;
  }
  // B9 RE-SPEC: the room-family ledger resets every frame; the scene's
  // scenePlate re-declares it and the rail draws AFTER the camera restore.
  setRoomFamily(null);
  try {
    g.chapterTone = chapterTone;
    drawer(g);
  } catch (err) {
    // PANEL-9 R5 (silent white frames): a throwing scene used to render a
    // blank background with NO trace — in a 35,049-frame render that is a
    // silent defect shipped to YouTube. The frame still renders (a bad
    // frame beats a dead render on an 8 GB laptop), but the failure is now
    // counted, logged once per scene, and surfaced to the studio UI via
    // __sceneRenderErrors so the render summary can list them.
    const sceneId = `ch${beat.chapter + 1}·${beat.beat.scene.type}@${(t / 1000).toFixed(1)}s`;
    if (!sceneRenderErrors.some((e) => e.scene === sceneId)) {
      const msg = err instanceof Error ? err.message : String(err);
      sceneRenderErrors.push({ scene: sceneId, message: msg });
      console.warn(`[director] scene render error (${sceneId}):`, msg);
    }
    paintBg(ctx, 1920, 1080, gt, chapterTone);
  }
  // ── U5 (review Part 3 — AUTO-REHOOK PULSES INSIDE LONG BEATS) ──────────
  // For any beat longer than 9 s the director schedules micro-events
  // automatically: a dataFocus() bracket pulse cycling through the beat's
  // own registered data rects every ~4.5 s, plus a 3.5% camera push pulse
  // at the same cadence (offset half a period, so a long hold changes
  // visibly every ~2.25 s — inside every 1.8s rolling window the
  // motion-budget gate samples). Zero scene code changes; pure f(gt) —
  // scrub-safe.
  {
    const beatDurMs = beat.endMs - beat.startMs;
    const inCardNow = tl.chapterCards.some((cc) => t >= cc.startMs && t < cc.endMs);
    if (beatDurMs >= 9000 && !inCardNow) {
      const PERIOD = 4500;
      const since = gt % PERIOD;
      // (a) the camera push pulse — the whole staging breathes 3.5%
      // (duty [0,1400) of each period — with the bracket's [1400,3200)
      // every 1.8s rolling window catches part of a pulse, the motion
      // floor the retention benchmarks name)
      if (since < 1400) {
        const k = Math.sin(Math.min(1, since / 900) * Math.PI * 0.5) * 0.035 * (1 - Math.max(0, (since - 900) / 500) * 0.35);
        ctx.translate(W / 2, H / 2);
        ctx.scale(1 + k, 1 + k);
        ctx.translate(-W / 2, -H / 2);
      }
      // (b) the bracket pulse — on the beat's own data rects, 1.8s window
      const bSince = (gt + PERIOD / 2) % PERIOD;
      if (bSince < 1800) {
        const rects = guardRects().filter((r) =>
          r.cls !== 'host' && r.w > 90 && r.h > 60 && r.x >= 40 && r.x + r.w <= 1880 && r.y > 100 && r.y + r.h < 780);
        if (rects.length) {
          const idx = Math.floor(gt / PERIOD) % rects.length;
          const r = rects[idx];
          const alpha = Math.sin((bSince / 1800) * Math.PI) * 0.8;
          ctx.save();
          ctx.globalAlpha = alpha;
          dataFocus(ctx, r.x, r.y, r.w, r.h, gt, PALETTE.goldDisplay);
          ctx.restore();
        }
      }
    }
  }
  // 100-JUDGE PANEL / Phase 3 item 1 — THE EMITTER PARTICLE LAYER (report
  // §6 Phase 3, p.17): world atmosphere between the scene drawer and the
  // fgBokeh lens plane — heat shimmer over the datacenter, gold motes over
  // the money rooms, cold drift over the mood chapters, dust in the walk
  // scenes. Pure functions of (t, camState), per-chapter materials via
  // emitterKindFor(), the 120-particle cap structural in particles.ts.
  // Budget note (the report's own): +8-12% per-frame render cost — well
  // inside the Dell budget; statement frames (bigText/stampCard) get none,
  // the same register the fgBokeh skip uses.
  {
    const kind = emitterKindFor(beat.beat.scene.type);
    if (kind !== 'none') {
      drawParticles(ctx, 1920, 1080, t, kind, beat.chapter * 13 + 7);
    }
  }
  // 100-JUDGE PANEL / Phase 4 item 3 — THE COMPLEMENTARY CHAPTER ACCENT
  // (report §6 Phase 4, p.18): each chapter's FIRST group carries the
  // chapter's own accent object (gold K / coral gauge / teal racks) in the
  // room's corner at background alpha — the room change lands as a
  // narrative event alongside the deepened 15-20% washes. Background
  // plane (never guard-registered), pure function of (t, camState, tone).
  {
    const firstBeatOfChapter = tl.beats.find((b) => b.chapter === beat.chapter);
    if (firstBeatOfChapter && beat.beatIndex === firstBeatOfChapter.beatIndex) {
      chapterAccent(ctx, 1920, 1080, t, chapterTone);
    }
  }
  // B19 (Visual Quality Audit — THE TEXTURE STACK NEVER COMMITS): the
  // foreground bokeh pass is CUT. The near lens plane was the audit's
  // named defect twice ("soap bubbles over data" — the panel verdict the
  // codebase already recorded once — "and are back in the render"): 18
  // soft discs at alpha 0.075-0.13 add transcode noise over every reading
  // surface and commit no depth cue. The committed depth stack is the
  // stage world's own planes + the vignette; the lens plane is gone.
  // (fgBokeh skips statement frames above — now it skips every frame.)
  ctx.restore();
  // B9 RE-SPEC (Visual Quality Audit §3.2 — FURNITURE COLLISIONS): the
  // chapter room-rail is FIXED room architecture — it draws HERE, in
  // screen space outside the camera, so its relationship to the fixed
  // watermark and the frame edges is permanent. (The camera-riding rail
  // clipped off the top edge at the raised register and slid into the
  // watermark band at the lowered drift — the audit's recurring
  // "watermark collides with the stat-chip row" class.) x >= 0.17W keeps
  // it horizontally clear of the channel lockup; see theme.drawRoomRail.
  {
    const rf = getRoomFamily();
    // E-09 FIX (the furniture diet extends to the data rooms): on data-dense
    // scenes the room rail STANDS DOWN — the top band carried the watermark,
    // the rail and (for 5s) the chapter label as parallel systems; premium
    // frames reserve edges for silence, and the reading surface keeps the
    // full width. The room architecture returns on host/statement frames.
    const DENSE_ROOMS = new Set(['wrapperMatrix', 'caseFiles', 'flowLiquidity', 'auditChecklist',
      'navGap', 'feeStack', 'statCards', 'barsCompare', 'chartJourney', 'aiDatacenter',
      'prorationDemo', 'bullCase', 'systemMap', 'oddsSpread', 'trioConverge', 'splitNumbers']);
    if (rf && !DENSE_ROOMS.has(beat.beat.scene.type)) drawRoomRail(ctx, 1920, 1080, rf, opts.channelName);
    // P2 U12 (ONE DESIGNED ROOM PER CHAPTER FAMILY): the wall object, the
    // horizon prop and the desk surface — the fundSplit grade — land right
    // after the rail, same screen-space call site, same fixed relationship
    // to the watermark. Families without a room key (the close, the end
    // screen) keep the clean stage.
    // U6 (review Part 3): the plaque receives the beat's committed data —
    // the film's own redemption queue, hold fraction, survey read and
    // vehicle list — so every prop carries information or collapses.
    // C13 (this pass): the plaque STANDS DOWN on trioConverge — the three
    // glass cards own the plaque's band and the translucent plate printed
    // the tape rows through the card's text.
    const PLAQUE_STANDDOWN = new Set(['trioConverge']);
    if (rf) drawChapterRoom(ctx, 1920, 1080, rf, roomDataFor(beat.beat.scene),
      { plaque: !PLAQUE_STANDDOWN.has(beat.beat.scene.type) });
  }
  // BLUEPRINT Phase 5 (report §11 — the reaction close-up's CONTENT
  // RECEDE): during every reaction window the data content recedes in
  // VALUE around the host's zone (a soft radial white veil, brightest at
  // the frame edges, clear at the host) while the camera pushes 0.22-0.28
  // toward him and the face draws 1.65-1.8×. The beat reads as a true
  // close-up without moving a single content rect — the guard stays
  // exact. Pure function of the same reactionAt() clock the camera and
  // the scene drawer consume; drawn under the captions.
  //
  // 100-JUDGE PANEL REPORT (defect D1 — THE DOUBLE EXPOSURE): this block
  // used to run INSIDE the camera transform, so dofPass's blurred buffer —
  // which already contains the camera's pixels — was drawn back THROUGH
  // the same transform and scaled a second time: every reaction frame
  // shipped as a double-exposure (the twist, the paradox resolve, the
  // final takeaway — the film's three most important beats). The DOF and
  // veil now composite in SCREEN space after ctx.restore(), with the
  // subject pivot mapped through the exact camera transform
  // (translate(960+camX, 540+camY) · scale(sc) · translate(-960,-540),
  // camX = camState.dx/sc because camState publishes dx = camX·sc), and
  // the disc/veil radii tracking the push so the sharp zone stays ON the
  // face at the new close-up register.
  // 100-JUDGE VISUAL AUDIT (Fix 2): the register's value is published as
  // reactionNow so the group-exit block can yield its K-wipe while a
  // reaction is live — one transition owns the frame at a time.
  let reactionNow = 0;
  {
    // 100-JUDGE VISUAL AUDIT (Fix 2 — THE REACTION REGISTER): the reaction
    // window stacked THREE value treatments on one frame — DOF blur at full
    // strength, a 0.34 white veil, and (when the window touched the group
    // exit) the K-wipe sweep + its own ivory cap. The recapSplit twist frame
    // measured every content pixel at ~25% alpha: "a loading screen" at the
    // feed, on the film's most important beat class. One register now owns
    // the close-up: the reaction veil. DOF recedes to 0.8, the veil to 0.22
    // (still a true close-up read — the face-zone disc stays sharp), and the
    // exit K-wipe YIELDS while a reaction is live (one transition at a time).
    const rP = reactionAt(beat.beat.scene.sceneKey, gt, groupDur);
    if (rP > 0.04) {
      const spec = REACTIONS[beat.beat.scene.sceneKey];
      const sc = camState.scale;
      const camXs = camState.dx / sc;
      const camYs = camState.dy / sc;
      const px = (spec?.px ?? 960);
      const py = (spec?.py ?? 540) - 140;
      const cx = sx * (960 + camXs + sc * (px - 960));
      const cy = sy * (540 + camYs + sc * (py - 540));
      const k = sc * sx; // world→screen scale factor for the disc radii
      // 100-JUDGE PANEL / Phase 3 item 3 — DEPTH OF FIELD on the reaction
      // windows (report §6 Phase 3, p.17). The blurred world composites
      // EXCEPT the host's disc — his head zone stays sharp (the close-up
      // gains literal focus), the room behind him collapses. Strength
      // rides the same reactionAt() clock as the camera push and the
      // veil; drawn BEFORE the veil so the value recede stacks on top.
      // PLAYBOOK D2: full close-up register — the clear disc to 420px so
      // the face zone stays sharp at the 0.9-1.1 push amplitudes.
      dofPass(ctx, W, H, rP * 0.8, { x: cx, y: cy, r: 420 * (W / 1920) * k });
      const veil = ctx.createRadialGradient(cx, cy, 340 * (W / 1920) * k, cx, cy, 1250 * (W / 1920) * k);
      veil.addColorStop(0, 'rgba(255,255,255,0)');
      veil.addColorStop(1, rgba('#FFFFFF', 0.22 * rP));
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, W, H);
    }
    reactionNow = rP;
  }

  // P1-2 (report) + PANEL-12/P2-2: the exit/enter dissolves — grammar-aware.
  // BLUEPRINT Phase 5 (report §11): EXITS STOP LIFTING TO IVORY EVERY
  // GROUP — the ivory veil is reserved for CHAPTER BOUNDARIES (the last
  // group of a chapter) and the K-wipe; the audit read the every-group
  // dissolve as the film BLINKING every 10-20 seconds ("segment over,
  // check your phone"). Scene changes are now hard cuts carried by the
  // 5% punch + whip-truck; the camera exit grammar (lift / truck-out /
  // K-wipe rotation) still runs — motion, not veils, closes scenes.
  // ARRIVALS keep a 140ms breath at 0.10 — enough to soften the cut's
  // jaggies, small enough to read as a hard cut.
  {
    const groups = groupsFor(tl);
    const gIdx = groups.indexOf(group);
    const isChapterBoundary =
      gIdx === groups.length - 1 || groups[gIdx + 1]?.beatIdx !== undefined
        ? (() => {
            const nextG = groups[gIdx + 1];
            const nextBeat = tl.beats[nextG?.beatIdx ?? 0];
            return nextBeat ? nextBeat.chapter !== beat.chapter : true;
          })()
        : true;
    // U-14: the overlay rotation spreads by chapter too (see the camera
    // exit above) — the iris exit and the walk-out are sampled in reels.
    const exitStyle = (((gIdx + beat.chapter) % 3) + 3) % 3;
    let white = 0;
    if (groupDur > 1400) {
      const exitP = clamp01((gt - (groupDur - 420)) / 420);
      // the ivory veil ONLY at chapter boundaries (and the K-wipe close
      // keeps its reduced 0.22 breath — the sweep carries it)
      // 100-JUDGE VISUAL AUDIT (Fix 2): the exit yields to a live reaction
      // window — veil cap 0 for the non-chapter styles and NO K-wipe while
      // reactionNow > 0.04. The twist close-up never again dissolves under
      // a transition sweep.
      const reactive = reactionNow > 0.04;
      // F-08 (VISUAL QUALITY JUDGMENT — THE IRIS NEVER SLICES HELD TEXT):
      // the mid-film brand sweep fired while a quote card still held the
      // frame (the giant ring through the headline on the rendered quote
      // beats). The sweep now fires ONLY at chapter boundaries — the
      // transition is a transition again, never a decoration over a held
      // card. Non-chapter scene exits close with the punch + whip grammar.
      const cap = reactive ? 0
        : isChapterBoundary ? (exitStyle === 0 ? 0.5 : 0.22) : 0;
      white = Math.max(white, cap * Math.pow(exitP, 1.6));
      if (exitStyle === 2 && exitP > 0 && !reactive && isChapterBoundary) {
        irisWipe(ctx, W, H, exitP * 420 * 1.6, 672);
      }
    }
    const enterP = clamp01(gt / 140);
    white = Math.max(white, 0.10 * (1 - enterP));
    if (white > 0.004) {
      ctx.save();
      ctx.globalAlpha = white;
      ctx.fillStyle = '#0A1730'; // vault navy, never stark white
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }
  // P1-2 (report): per-chapter entry style on each chapter's FIRST group
  {
    const firstBeatOfChapter = tl.beats.find((b) => b.chapter === beat.chapter);
    if (firstBeatOfChapter && group.beatIdx === tl.beats.indexOf(firstBeatOfChapter)) {
      chapterEntry(ctx, W, H, gt, beat.chapter);
    }
  }
  // P1-2: publish the exact camera so the guard asserts against what the
  // pixels actually received (hero moves included)
  if (collisionGuard.enabled) setGuardCamera(guardCamState.dx, guardCamState.dy, guardCamState.scale);

  // chapter card overlay (before captions so captions stay readable on top)
  for (const cc of tl.chapterCards) {
    if (t >= cc.startMs && t < cc.endMs) {
      // chapter cards intentionally cover the frame — the guard must not
      // read the covered scene content as a collision (P0-1)
      setGuardOverlay(true);
      const cct = t - cc.startMs;
      const overall = clamp01(t / tl.durationMs);
      // VAULT NOIR v3: the LIQUID-IRIS — the brand's own transition. A
      // brass ring dilates across the frame behind the card content for
      // the first 420ms of every chapter card: an owned piece of motion
      // grammar that no template video has. Cheap, deterministic.
      // U14 (review Part 2 A14): the sweep ends 200ms after the card's
      // content lands — the alpha runs 1 → 0 across 150-300ms and the
      // sweep is DONE by 300ms (the panel still read the 0.15-cap residue
      // crossing the numeral's foot; zero is the only yield a giant serif
      // numeral accepts). The first 150ms of sweep-over-forming-card is
      // the owned transition read.
      // AD-4: the QUIET grammar declines the iris strike — the reflection
      // chapters (5-7) crossfade on the card's own backdrop alone.
      if (!(cc.chapter >= 4 && cc.chapter <= 6)) {
        irisWipe(ctx, W, H, cct, 420, cct < 150 ? 1 : Math.max(0, 1 - (cct - 150) / 150));
      }
      // P9: the card number/tone read the chapter's CANONICAL identity
      // (cc.index/chapter are canonical now) and the map spans the film's
      // real chapter count, not the cut's.
      // REVIEW PASS (F-26 — THE CLEAN BREAK): the card's effective duration
      // shortens 250ms — its staggered exit (content, then backdrop)
      // completes INSIDE the card window, so the incoming scene's furniture
      // and headline land into a clean stage instead of competing with the
      // ghost numeral (the ~1.4s two-text-systems overlap the review timed).
      // AD-4 (review Part 2 — ONE TRANSITION GRAMMAR, NINE TIMES): the
      // card carries its act's grammar — REVEAL chapters keep the struck
      // iris, QUIET chapters (the reflection run 5-7) crossfade without
      // the strike. Premium docs vary transition energy by act.
      drawChapterCard(ctx, W, H, cct, cc.endMs - cc.startMs - 250, cc.index + 1, cc.title, overall, CANONICAL_CHAPTER_TOTAL, CHAPTER_TONES[Math.min(cc.chapter, CHAPTER_TONES.length - 1)],
        cc.chapter >= 4 && cc.chapter <= 6 ? 'quiet' : 'struck');
    }
  }

  // chapter label (first seconds of each chapter, except during chapter card)
  const chIdx = tl.chapters.findIndex((c) => t >= c.startMs && t < c.endMs);
  if (chIdx >= 0) {
    const chT = t - tl.chapters[chIdx].startMs;
    const inCard = tl.chapterCards.some((c) => t >= c.startMs && t < c.endMs);
    // F-26 companion: the label also yields 150ms PAST the card's end —
    // the break reads card → beat → label, never three systems at once.
    const justAfterCard = tl.chapterCards.some((c) => t >= c.endMs && t < c.endMs + 150);
    if (!inCard && !justAfterCard && chT < 5000 && chIdx > 0) {
      drawChapterLabel(ctx, W, tl.chapters[chIdx].title, chT);
    }
  }

  // captions
  // v9 (report P0-2): host scenes draw a ONE-ROW pill (6-word window) — the
  // host figure lives in the lower third and a 2-row pill's top edge at
  // y≈796 used to plate his feet (defect D-02, now also prevented by the
  // raised host grounds and asserted by the collision guard).
  // PLAYBOOK D3 follow-up: splitNumbers joins the 1-row class — its
  // statement chip band (rect bottom 804) sat inside the 2-row pill's
  // camera envelope (776) on wide-caption frames; a single 6-word row
  // (top 864) clears the chip by 60px.
  const isHostScene = beat.beat.scene.type === 'host';
  // PHASE-6 (report Table 2 receipt 7): the end screen joins the 1-row
  // caption class — its SUBSCRIBE strip owns the below-pill band, and a
  // 2-row caption pill descended into it (the audit frame caught both
  // texts fighting). One row keeps the pill high; the strip keeps its band.
  const isOneRowScene =
    isHostScene || beat.beat.scene.type === 'splitNumbers' || beat.beat.scene.type === 'endScreen';
  drawCaptions(ctx, W, H, t, tl.captionLines, {
    mode: opts.captions,
    // AUDIT-PATCH C1 (SENTENCE-SIZED WINDOWS): the film-wide 6-word window
    // chopped every sentence into fragments ("Because semi-liquid does not
    // mean half …") — six-word fragments with a trailing continuation mark
    // read as a broken render at feed scale, and the sliding window moves
    // words OFF the left edge mid-sentence. The window now serves the
    // SENTENCE in up to two clause-broken rows (the 2-row machinery and
    // the clause-break picker already exist); only genuinely long sentences
    // still window, and then at 12 words with the same mark. endScreen
    // keeps one row for its subscribe strip.
    maxRows: isOneRowScene ? 1 : 2,
    maxWords: beat.beat.scene.type === 'endScreen' ? 10 : 12,
    dedup: true,
  });

  // watermark — PANEL-10 (guard v2): drawn BEFORE collectViolations so its
  // registerFixed() band is part of this frame's obstacle set (the old
  // order collected first, so the watermark could never be checked). The
  // watermark sits top-left; nothing else paints over it, so the reorder
  // has no visual effect.
  // U10 (STANDARD MARKET VISUAL REVIEW — defect D22, THE FURNITURE DIET):
  // the watermark + progress bar STAND DOWN on the film's clean moments —
  // chapter cards, reaction windows and every statement beat — so every
  // chapter gets 3-4 full-bleed frames and the four fixed bands stop
  // flattening every composition. Premium films reserve furniture for
  // edges; the furniture now knows when to leave.
  const inChapterCardNow = tl.chapterCards.some((cc) => t >= cc.startMs && t < cc.endMs);
  const furnitureDiet = inChapterCardNow || reactionNow > 0.02
    || beat.beat.scene.type === 'bigText'
    || beat.beat.scene.type === 'stampCard';
  if (opts.watermark && !furnitureDiet) drawWatermark(ctx, W, opts.channelName);

  // progress bar + chapter ticks
  if (opts.progressBar && !furnitureDiet) {
    const fracs = tl.chapters.slice(1).map((c) => c.startMs / tl.durationMs);
    drawProgressBar(ctx, W, H, t / tl.durationMs, fracs);
  }

  // v9 (P0-1): stash this frame's violations for the harness to read
  // (pill + fixed furniture + frame edges — guard v2, PANEL-10)
  if (collisionGuard.enabled) collectViolations();

  // v8 finishing: grain (film texture, not noise) and a bright vignette.
  // AUDIT-ROUND-2 (fix 25 — GRAIN REGISTER): the one-size 0.85 grain on
  // character frames fought the small type (the panel: "grain stops
  // fighting small type" was the demand; D4: the overlay-composite 0.85
  // was "barely perceptible" after transcode yet still textured over the
  // reading surfaces). THREE registers now: character/host frames 0.6
  // (0.85 → 0.6 — present on the figure, off the type), data-dense frames
  // 0.5 (charts/cards — texture the plate, spare the labels), statement
  // frames stay 0.3 (clean serif plates, unchanged).
  {
    // PREMIUM UPGRADE V6: GRAIN HALVED. Premium film grain runs at 0.15-0.25
    // — felt, not seen. The old 0.3-0.6 textured the figure's limbs and the
    // small type, fighting the reading surfaces. Halved across all tiers.
    // PHASE 3 VISUAL AUDIT (Fix 4 — THE TEXTURE PASS): "grain and bokeh
    // raised to transcode-visible on figure frames only." The V6 halving
    // over-corrected for the transcode: at 0.3 the host-family grain
    // measured under the codec's noise floor at the 320px feed — the
    // texture died in delivery. FIGURE frames return to 0.55 (the
    // transcode-visible register, present ON the figure where the ink
    // mass carries it), while the data (0.25) and statement (0.15)
    // registers stay put — the report's "on figure frames only": the
    // reading surfaces stay clean.
    const sceneType = beat.beat.scene.type;
    // P2-27 (report Part 2, fix "Figure"): the FIGURE-frame register drops
    // 0.5 → 0.3 — grain that textured the figure's own 3.5px ink line work
    // fought the character at feed scale. 0.3 is the premium register the
    // pipeline's own two-tier doctrine measured transcode-visible while
    // leaving the ink crisp ("felt, not seen" — the report's benchmark).
    const grainAlpha =
      sceneType === 'bigText' || sceneType === 'stampCard' || sceneType === 'quoteCard' ? 0.15
      : ['host', 'divergeK', 'channelIntro', 'recapSplit', 'paradoxResolve',
         'ownerWorker', 'endScreen', 'commentPrompt', 'takeaways',
         'statReveal', 'caseFiles', 'bullCase', 'systemMap'].includes(sceneType) ? 0.3
      : 0.22;
    drawGrain(ctx, W, H, grainAlpha, t);
  }
  // B15 (MINT MONOTONY): the mint rooms carry the mud complaint — the
  // vignette's edge ring over the sage wash grey-greened the lower third.
  // Mint chapters run a lighter edge (0.30 -> 0.22); the gold/coral rooms
  // keep the full cinematic focus.
  lightVignette(ctx, W, H, [0, 1, 4, 5, 6, 7].includes(beat.chapter) ? 0.5 : 0.62);

  // global fades: to white at end — and THE FIRST-FRAME CONTRACT at the open.
  // 100-JUDGE VISUAL AUDIT (defect D-04 — BLANK AND NEAR-BLANK FRAMES AT
  // BOUNDARIES): the open ran a white fade-in (600ms → 180ms over the
  // project's life), which rendered FRAME ZERO as a 100%-white card — the
  // measured ink fraction of the film's first frame was 0.0%. A YouTube
  // upload's first frame is its business card (hover previews, suggested-
  // feed stills, the scrub thumbnail): it must carry the film's content
  // from pixel one. The open is now a HARD OPEN on the cold open's landing
  // (the brass glyph + the pulled slice + the $1,000,000 slot are all
  // present at frame 0 by the U-23/U-15 contract; the landing squash, the
  // impact ring and the cut punch carry the arrival energy the veil used
  // to fake). The end fade keeps its 1100ms breath.
  const fadeOut = clamp01((t - (tl.durationMs - 1100)) / 1100);
  const white = fadeOut;
  if (white > 0.001) {
    // P8 ENDING: a Vault Noir film does not end on a white flash — the
    // house lights go DOWN (near-black navy); the uploaded final frame and
    // every player end-card stay inside the film's own register.
    ctx.fillStyle = rgba('#050B18', white);
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/**
 * 100-JUDGE VISUAL AUDIT (D-07): the beat's index within its sceneKey
 * sequence — the deterministic framing-rotation key. The count walks back
 * over ALL prior beats carrying the same sceneKey (not merely adjacent
 * ones — a film's scene sequence is often interrupted by reaction beats,
 * and the framing must keep rotating across the interruption). NOTE:
 * TimelineBeat.beatIndex is the beat's index WITHIN its chapter — the walk
 * needs the beat's GLOBAL position in tl.beats, so the identity search
 * (the beats array holds this exact object) anchors it.
 */
function runIndexOf(tl: Timeline, beat: TimelineBeat): number {
  const key = (beat.beat.scene as { sceneKey?: string }).sceneKey;
  const gi = tl.beats.indexOf(beat);
  let idx = 0;
  for (let i = gi - 1; i >= 0; i--) {
    if ((tl.beats[i].beat.scene as { sceneKey?: string }).sceneKey !== key) continue;
    idx++;
  }
  return idx;
}

/** Draws a nice idle frame for the UI preview before timeline exists. */
export function drawIdleFrame(
  ctx: CanvasRenderingContext2D,
  tMs: number,
  channelName: string
): void {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const sx = W / 1920;
  const sy = H / 1080;
  // v3: no camera on the idle frame — reset the parallax state so the
  // preview doesn't inherit a stale transform from the last drawFrame
  camState.dx = 0;
  camState.dy = 0;
  camState.scale = 1;
  ctx.save();
  ctx.scale(sx, sy);
  paintBg(ctx, 1920, 1080, tMs);
  bokehField(ctx, 1920, 1080, tMs, { intensity: 1, seed: 5, gold: 0.55 });
  ctx.restore();
  // title
  ctx.save();
  ctx.scale(sx, sy);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `700 76px ${FONT_DISPLAY}`;
  ctx.fillText('The Evergreen Fund Liquidity Trap', 960, 420);
  ctx.font = `600 40px ${FONT_UI}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('what "semi-liquid" really means · a due-diligence documentary', 960, 500);
  ctx.fillStyle = PALETTE.goldDeep;
  ctx.font = `600 30px ${FONT_UI}`;
  ctx.fillText(channelName.toUpperCase() + ' · VIDEO STUDIO', 960, 940);
  ctx.restore();
  void H;
  void W;
  void easeOutCubic;
}

// ── P2 (Visual Verdict report — THE ANCHOR-ROTATION LINT) ───────────────────
// Staging variety is a retention law: no more than 2 consecutive beats with
// the same anchor (character-led vs data-led) and no more than 2 consecutive
// beats on the same staging pattern (scene type). The lint walks the flat
// beat sequence, classifies each beat by its scene type, and reports every
// run of 3+ that would train the viewer that "the next 10 seconds look like
// the last". The render harness prints the result on every run.
const ANCHOR_CHARACTER_LED = new Set([
  'host', 'channelIntro', 'divergeK', 'ownerWorker', 'stampCard',
  'quoteCard', 'commentPrompt', 'endScreen', 'takeaways',
]);

export interface AnchorViolation {
  sceneKey: string;
  sceneType: string;
  kind: 'anchor' | 'pattern';
  runLen: number;
}

export function anchorRotationViolations(tl: Timeline): AnchorViolation[] {
  const out: AnchorViolation[] = [];
  // collapse consecutive beats that share a sceneKey (one staging)
  type Run = { key: string; type: string; len: number };
  const runs: Run[] = [];
  for (const b of tl.beats) {
    const s = b.beat.scene as { sceneKey?: string; type: string };
    const key = s.sceneKey ?? s.type;
    const last = runs[runs.length - 1];
    if (last && last.key === key) last.len += 1;
    else runs.push({ key, type: s.type, len: 1 });
  }
  let i = 0;
  while (i < runs.length) {
    const cls = (r: Run): 'character' | 'data' =>
      ANCHOR_CHARACTER_LED.has(r.type) ? 'character' : 'data';
    // anchor run: consecutive stagings of the same class
    let j = i;
    while (j + 1 < runs.length && cls(runs[j + 1]) === cls(runs[i])) j++;
    const anchorLen = j - i + 1;
    if (anchorLen > 2) {
      out.push({ sceneKey: runs[i].key, sceneType: runs[i].type, kind: 'anchor', runLen: anchorLen });
    }
    // pattern run: consecutive stagings of the same TYPE
    let k = i;
    while (k + 1 < runs.length && runs[k + 1].type === runs[i].type) k++;
    const patternLen = k - i + 1;
    if (patternLen > 2) {
      out.push({ sceneKey: runs[i].key, sceneType: runs[i].type, kind: 'pattern', runLen: patternLen });
    }
    i = Math.max(j, k) + 1;
  }
  return out;
}
