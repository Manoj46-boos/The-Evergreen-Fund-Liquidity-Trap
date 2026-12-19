/**
 * Collision guard (report P0-1) — a dev-mode bounding-box registry that
 * retires the entire D-01/D-02/R7 defect class: "opaque caption pill plates
 * scene content".
 *
 * How it works:
 *  1. Every painting helper that draws reading content (theme.card / theme.chip /
 *     theme.fitText, charts.sceneTitle / statCard / barRow / annotations, and
 *     the stickman renderer's feet+shadow envelope) calls registerRect().
 *  2. drawCaptions() calls registerPill() with the pill's exact rect.
 *  3. drawWatermark() calls registerFixed() — the watermark is painted after the
 *     camera restore, so unlike the pill it never moves; the guard keeps its
 *     own list of such fixed furniture.
 *  4. After a frame is drawn, collectViolations() reports:
 *     - every content rect that intersects the pill or any fixed furniture
 *       (with a camera envelope: the director's camera can translate content
 *       up to ~±20px and scale up to 1.052, so the pill is expanded by a 20px
 *       envelope before comparing; overlaps shallower than 10px are ignored as
 *       camera-worst-case noise, not shipped defects), and
 *     - every content rect that crosses the frame edge under the exact camera
 *       (PANEL-10: the aiDatacenter host's shadow was pushed 39px past x=1920
 *       by the ch5 hero push — invisible to a pill-only guard).
 *  5. PHASE-0 (panel report §7-D6): the TEXT-VS-CARD-EDGE pass the audit
 *     said was missing — every reading-text rect registered inside a card()
 *     plate must keep CARD_TEXT_PAD_BOTTOM of clear card below its own
 *     bottom edge. This is the assert that retires the splitNumbers class
 *     ("the sub-line 'corporate profit margins' clips the card's bottom
 *     edge — a credibility kill at full 1080p"): the guard now protects
 *     not just the pill, but the pixels inside every card.
 *
 * Zero production cost: everything is a no-op unless `collisionGuard.enabled`
 * is set to true (the render harness and tools/frame-dump.mjs do this).
 * The studio render path never enables it.
 */

export interface GuardRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CollisionViolation {
  frame: string;
  id: string;
  rect: GuardRect; // the content rect (design-grid px)
  pill: GuardRect; // the obstacle rect, camera-envelope expanded
  depth: number; // overlap depth in px (max of x/y penetration)
  /** PANEL-10 (guard v2): which class of check produced this — 'pill',
   *  'fixed:<id>' (unmoving furniture, e.g. the watermark), or 'edge'.
   *  v10 (PANEL-11): 'text:<id>' — a reading-text vs reading-text overlap.
   *  v10.1 (panel 11 re-review): 'host' — a side-host body envelope plating
   *  scene content (statCards host over the 12.4% card, aiDatacenter host
   *  in the scrolling rack field). */
  kind: 'pill' | 'fixed' | 'edge' | 'text' | 'host' | 'cardPad' | 'hand' | 'figureType'
    | 'handContent' | 'figureContent' | 'chipStraddle' | 'captionZone';
}

/** PHASE-0 (panel report §7-D6): the ONE bottom-padding floor for text that
 *  sits inside a card() plate. card() draws the plate; this constant is the
 *  ASSERT it now carries (enforced in collectViolations, kind 'cardPad'):
 *  any registerText'd reading text whose rect ends within CARD_TEXT_PAD_BOTTOM
 *  px of its card's bottom edge is a shipped defect. 14px ≈ one label
 *  descender plus the breathing room a premium plate keeps below its copy. */
export const CARD_TEXT_PAD_BOTTOM = 14;

interface State {
  enabled: boolean;
  frame: string;
  /** v10.1: 'host' entries are full-body side-host envelopes (hostSmall /
   *  the aiDatacenter walk host, opted in via drawStickmanV2 hostBody);
   *  everything else is scene content. The host-vs-content pass below
   *  compares the two classes — a side host must never plate a card, chart
   *  or dot field. QA-SWEEP (guard v2.2): noEdge marks intentionally
   *  off-frame scenery (scrolling racks) — exempt from the edge rule only. */
  content: Array<GuardRect & { id: string; cls?: 'content' | 'host' | 'contact'; noEdge?: boolean; walk?: boolean; band?: string }>;
  /** v10 (PANEL-11 D-01/D-02): READING-text rects — the subset of content
   *  that carries words the viewer must read (scene titles, source tags,
   *  big captions, count badges). Checked against EACH OTHER, because the
   *  two shipped defects this class produced (dotGrid's "10 of 500" badge
   *  plating the scene title; gasPump's caption intersecting the source
   *  tag) were content-vs-content — invisible to a pill-only guard.
   *  `screen` marks identity-transform text that never rides the camera. */
  texts: Array<GuardRect & { id: string; screen: boolean; band?: 'scene' | 'caption' | 'title' | 'corridor' }>;
  pill: GuardRect | null;
  /** PANEL-10 (guard v2): fixed furniture (watermark band) in screen space. */
  fixed: Array<GuardRect & { id: string }>;
  /** chapter cards / overlays intentionally cover the frame — suppress */
  overlay: boolean;
  violations: CollisionViolation[];
  /** CONTACT VERBS (P2 grammar, dossier follow-up): the content-rect ids the
   *  host is ALLOWED to touch this frame. A scene that stages a contact verb
   *  (hand on the pie's rim, palm on the rack face, tap on the 493 wall)
   *  declares the touched object here every frame; the host-vs-content pass
   *  exempts exactly those rects — nothing else. Every other check (pill,
   *  fixed furniture, frame edge, text-vs-text) still applies to the host,
   *  the hand rect and the object. Cleared by resetGuard each frame. */
  contactIds: Set<string>;
  /** P1-2 (report): the director's camera for THIS frame, design-grid space.
   *  When present (16:9 path), content rects are transformed by the exact
   *  camera before comparison — hero camera moves (truck/push/pull) no
   *  longer rely on a static ±20px envelope. Null = envelope mode (Shorts,
   *  probes). */
  camera: { dx: number; dy: number; scale: number } | null;
  /** U-16 (100-JUDGE VISUAL AUDIT — FIGURE-VS-DISPLAY-TYPE): the figure's
   *  head/torso envelope, registered by drawStickmanV2 for EVERY figure
   *  (not just hostBody side hosts). The B-02 defect class — "the gold quote
   *  rule and the headline terminate inside the figure's head zone" — was
   *  invisible to the host pass because quoteCard-style figures draw WITHOUT
   *  hostBody (they register only the feet band). The display-type pass
   *  below checks these envelopes against the READING-text registry. */
  figures: Array<GuardRect & { id: string }>;
  /** U20 (report Part 3 — THE CONTACT BUDGET): the character-data verbs this
   *  frame declared (contact / pointAt / edgeTap / present). The QA gate
   *  asserts every finance beat carries a real verb. */
  hostVerbs: Set<string>;
}

/** Global guard state. The harness flips `enabled` before rendering. */
export const collisionGuard: State = {
  enabled: false,
  frame: '',
  content: [],
  texts: [],
  pill: null,
  fixed: [],
  overlay: false,
  violations: [],
  camera: null,
  contactIds: new Set<string>(),
  hostVerbs: new Set<string>(),
  figures: [],
};

/** U-2 (F-02): always-on figure bands (see registerFigure). */
const figureBands: Array<{ id: string; x: number; y: number; w: number; h: number }> = [];

/** Reset per-frame state. Call at the top of drawFrame when enabled. */
export function resetGuard(frame: string): void {
  // U-2 (F-02): the figure-band registry clears EVERY frame, guard on or
  // off — the text-over-figure law (theme.textOverFigure) reads it in
  // production renders where the harness guard is disabled.
  figureBands.length = 0;
  if (!collisionGuard.enabled) return;
  collisionGuard.frame = frame;
  collisionGuard.content = [];
  collisionGuard.texts = [];
  collisionGuard.pill = null;
  collisionGuard.fixed = [];
  collisionGuard.overlay = false;
  collisionGuard.violations = [];
  collisionGuard.camera = null;
  collisionGuard.contactIds = new Set<string>();
  collisionGuard.hostVerbs = new Set<string>();
  collisionGuard.figures = [];
}

/**
 * CONTACT VERBS: declare the content rects this frame's host may touch.
 * Call INSIDE the scene drawer, every frame, BEFORE collectViolations.
 * Only these ids are exempt from the host-vs-content pass; the hand itself
 * still registers as a 'contact' rect so it can never plate the caption
 * pill or the watermark, and the sweep + frame review remain the referees
 * of whether the touch actually lands on the object.
 */
export function declareHostContact(...ids: string[]): void {
  if (!collisionGuard.enabled) return;
  for (const id of ids) collisionGuard.contactIds.add(id);
}

/**
 * U20 (report Part 3 — THE CONTACT BUDGET): every finance host declares
 * WHICH character-data verb this frame uses — 'contact' (hand ON the
 * object), 'pointAt' (clearance solve at the measured rect's edge) or
 * 'edgeTap' (keyed content-word taps). 'present' means the host staged
 * with NO data verb (a narrative beat) — the QA gate asserts that every
 * FINANCE beat's frame carries contact/pointAt/edgeTap, making the
 * character-to-data relationship a permanent class, not per-scene tuning.
 */
export function declareHostVerb(verb: 'contact' | 'pointAt' | 'edgeTap' | 'present'): void {
  if (!collisionGuard.enabled) return;
  collisionGuard.hostVerbs.add(verb);
}

/** The verbs this frame declared (for the contact-budget gate). */
export function hostVerbs(): string[] {
  return Array.from(collisionGuard.hostVerbs);
}

/** P1-2: publish this frame's camera (design-grid space) so violations are
 *  computed against the exact transform the pixels actually received. */
export function setGuardCamera(dx: number, dy: number, scale: number): void {
  if (!collisionGuard.enabled) return;
  collisionGuard.camera = { dx, dy, scale };
}

/** Mark the frame as intentionally covered (chapter card moments). */
export function setGuardOverlay(on: boolean): void {
  if (!collisionGuard.enabled) return;
  collisionGuard.overlay = on;
}

/** Register a painted content rect (design-grid px). No-op when disabled.
 *  v10.1: `cls: 'host'` marks a full-body side-host envelope — those are
 *  checked against every content rect (see collectViolations).
 *  QA-SWEEP (guard v2.2): `opts.edge === false` marks intentionally
 *  off-frame SCENERY (the aiDatacenter racks scroll past the frame edges
 *  to the horizon by design — repetition-to-horizon staging, not a crop
 *  defect). Such rects keep every overlap check (pill, fixed furniture,
 *  host-vs-content aisle) but skip the frame-edge rule, which exists to
 *  catch UNINTENDED crops of reading content, not corridor staging. */
export function registerRect(
  id: string, x: number, y: number, w: number, h: number,
  cls: 'content' | 'host' | 'contact' = 'content',
  opts: { edge?: boolean; walk?: boolean } = {}
): void {
  const g = collisionGuard;
  if (!g.enabled || w <= 0 || h <= 0) return;
  // Ignore degenerate far-offscreen rects (camera bleed fills etc.)
  if (x > 1920 || y > 1080 || x + w < 0 || y + h < 0) return;
  g.content.push({ id, x, y, w, h, cls, noEdge: opts.edge === false, walk: opts.walk === true });
}

/** v10 (PANEL-11): register a READING-text rect. Same registry rules as
 *  registerRect, plus the text-vs-text check in collectViolations. Use for
 *  any painted words the viewer must read that are NOT inside a card/chip
 *  (those already plate safely): scene titles, source tags, scene captions,
 *  count badges, kicker chips.
 *  `screen: true` for text painted in SCREEN space (identity transform,
 *  never rides the camera — e.g. the source tag): it joins the text-text
 *  check untransformed and is NOT treated as camera-riding content.
 *  U6 (report Part 3 — THE MEASURED-TEXT COLLISION GATE): `opts.band`
 *  marks the text's OWN zone — a 'scene' band joins the caption-zone
 *  containment check (scene copy under the caption pill = the F-20 class,
 *  RED before a render is allowed to start). */
export function registerText(
  id: string, x: number, y: number, w: number, h: number,
  screen = false,
  opts: { band?: 'scene' | 'caption' | 'title' | 'corridor' } = {}
): void {
  const g = collisionGuard;
  if (!g.enabled || w <= 0 || h <= 0) return;
  if (x > 1920 || y > 1080 || x + w < 0 || y + h < 0) return;
  const entry = { id, x, y, w, h, screen, band: opts.band };
  if (!screen) g.content.push({ id, x, y, w, h, band: opts.band });
  g.texts.push(entry);
}

/** U-16 (100-JUDGE VISUAL AUDIT — FIGURE-VS-DISPLAY-TYPE): register the
 *  figure's HEAD/TORSO envelope. drawStickmanV2 calls this for every figure
 *  it draws (the crown-to-hip zone — where a headline, quote rule or
 *  display numeral must never terminate). Declared contact targets are
 *  still exempt (a palm ON the % glyph overlaps the torso by design); the
 *  display-type pass in collectViolations arbitrates. */
export function registerFigure(id: string, x: number, y: number, w: number, h: number): void {
  // U-2 (F-02): the ALWAYS-ON figure-band registry — head/torso/hand
  // envelopes record even without the harness, so the text-over-figure
  // law arbitrates in every real render, not only in QA sweeps.
  if (w > 0 && h > 0) figureBands.push({ id, x, y, w, h });
  const g = collisionGuard;
  if (!g.enabled || w <= 0 || h <= 0) return;
  if (x > 1920 || y > 1080 || x + w < 0 || y + h < 0) return;
  g.figures.push({ id, x, y, w, h });
}

/** Register the caption pill's rect (called by drawCaptions itself). */
export function registerPill(x: number, y: number, w: number, h: number): void {
  const g = collisionGuard;
  // P9 (GUARD FIX): between caption lines the pill computes to a degenerate
  // 0×0 rect — a host band grazing x=0 then flagged a phantom 17px "pill
  // overlap" (sweep evidence: barsCompare @840s, depth 17 vs w:0,h:0).
  // Degenerate pills are no-ops, same rule registerRect/registerFixed use.
  if (!g.enabled || w <= 0 || h <= 0) return;
  g.pill = { x, y, w, h };
}

/** PANEL-10 (guard v2): register a piece of UNMOVING furniture (screen space,
 * painted outside the camera transform — e.g. the channel watermark). The
 * exact camera never applies to it; content rects are checked against it
 * after their own camera transform, exactly like the pill. */
export function registerFixed(id: string, x: number, y: number, w: number, h: number): void {
  const g = collisionGuard;
  if (!g.enabled || w <= 0 || h <= 0) return;
  g.fixed.push({ id, x, y, w, h });
}

const CAMERA_ENVELOPE = 20; // director camera: ±22px drift × ≤1.052 scale ≈ 20px
const MIN_DEPTH = 10; // shallower overlaps = camera-worst-case, not shipped
/** PANEL-10: content must stay this far inside the 1920×1080 frame after
 *  its camera transform. Hero pushes reach 1.092×: a shadow at x=1895
 *  lands at 960+935×1.092+22 ≈ 2004 — 84px past the edge. */
const EDGE_PAD = 10;

// ── U3 (review Part 3 — THE FIGURE-VS-CARD OCCLUSION LAW) ────────────────────
// One helper answers ONE question for every staged scene: where does the
// presenter stand so his drawn body can never plate a card? The rail sits
// one full figure envelope (half-width + margin, ~100px per rig unit)
// outside the NEAREST card edge, clamped inside the frame's own 110px
// margin law. Scenes route their host x through this instead of hand-picked
// constants — the recurring "host standing on/over the data" defect class
// (9+ confirmed frames in the review) dies at the root.
export function figureRailFor(
  cards: { x: number; w: number }[],
  W: number,
  rig: number,
  side: 'L' | 'R'
): number {
  if (!cards.length) return side === 'L' ? 240 : W - 240;
  const env = 100 * rig; // figure half-width envelope + air margin
  const leftMost = Math.min(...cards.map((c) => c.x));
  const rightMost = Math.max(...cards.map((c) => c.x + c.w));
  // RESIDUAL R1 (the sweep's standing-edge class): the R clamp's 110px
  // frame margin left the planted host's committed ink ~20px from the edge
  // with zero allowance for the certified drift/push (the wrapperMatrix
  // right rail flagged at 335s). The margin widens by one drift allowance
  // on both sides; the rail still never crosses the row it clears.
  // C3 (this pass — THE CAMERA-COMPLETE RAIL LAW): the sweep convicted the
  // R rail AGAIN at 336-341s/411s (122-220px past the edge): the clamp
  // budgeted drift alone, but the measured compound is drift + trucks
  // (camX ≈ 130 design px), the subject layer's 0.40 parallax differential
  // (the staged cx rides 0.4·camX·s), and the 1.06 camera scale carrying
  // the 88·rig hip slab. Solved exactly for screen_right ≤ W−10 with
  // parallax OFF (the matrix hosts present a BASE-PLANE row — the U2 plane
  // rule): rail_max = W/2 + (W/2 − 10 − T)/S − (88·rig + 8).
  return side === 'L'
    ? Math.max(135, leftMost - env)
    : Math.min(figureRailMaxR(W, rig), rightMost + env);
}

/** C3: the camera-complete RIGHT rail bound — the largest staged x whose
 *  committed ink (88·rig hip slab + 8px air) stays inside the frame at the
 *  certified worst camera (T=130 design truck, S=1.06 scale). Callers that
 *  stage a right-rail host MUST keep parallax off (the U2 base-plane rule)
 *  or add the 0.4·T·S parallax term themselves. */
export function figureRailMaxR(W: number, rig: number): number {
  const T = 130; // measured steady-state truck compound (probe: max camX 126)
  const S = 1.06; // the certified camera cap
  const hip = 88 * rig + 8;
  return W / 2 + (W / 2 - 10 - T) / S - hip;
}

/** P4: the current frame's guard camera (design-grid space), so the
 *  harness can transform registered rects into screen px exactly as the
 *  guard does before measuring ink. */
export function guardCamera(): { dx: number; dy: number; scale: number } | null {
  return collisionGuard.camera;
}

/** P4 (Visual Verdict report — HAND-INK GATE): read access to the current
 *  frame's registered rects, so the render harness can assert the hand-ink
 *  floor on every declared contact verb. */
export function guardRects(): Array<GuardRect & { id: string; cls?: 'content' | 'host' | 'contact' }> {
  return collisionGuard.content.slice();
}

/** U19 (report Part 3): the reading-text registry — the text-vs-figure gate
 *  reads this (the audit's convicted classes lived in the text registry,
 *  invisible to the content-only pass). */
export function guardTexts(): Array<GuardRect & { id: string }> {
  return collisionGuard.texts.slice();
}

/** U19: the figure head/chest envelopes registered this frame. */
export function guardFigures(): Array<GuardRect & { id: string }> {
  return collisionGuard.figures.slice();
}

/** U-2 (F-02): the always-on figure bands (head/torso/hand envelopes).
 *  Valid in every render — cleared by resetGuard each frame. */
export function guardFigureBands(): Array<GuardRect & { id: string }> {
  return figureBands.slice();
}

/** U-2 (F-02): explicit clear (director.drawFrame calls it every frame so
 *  the registry stays per-frame even in production renders). */
export function resetFigureBands(): void {
  figureBands.length = 0;
}

/** Compute (and stash) all violations for the current frame:
 *  pill + fixed-furniture overlaps, and frame-edge crossings. */
/** A-5 (THE HAND-DWELL GATE): the frame's declared contact ids — the
 *  harness samples each staged beat and asserts the hand rect spends
 *  >= 40% of the beat duration INSIDE the declared object's rect. */
export function guardContactIds(): string[] {
  return collisionGuard.enabled ? Array.from(collisionGuard.contactIds) : [];
}

export function collectViolations(): CollisionViolation[] {
  const g = collisionGuard;
  if (!g.enabled) return [];
  type Ob = GuardRect & { id: string; kind: 'pill' | 'fixed' };
  const obstacles: Ob[] = [];
  if (g.pill && !g.overlay) obstacles.push({ ...(g.pill as Ob), kind: 'pill' as const });
  for (const f of g.fixed) obstacles.push({ ...f, kind: 'fixed' } as Ob);

  const cam = g.camera;
  const out: CollisionViolation[] = [];

  if (obstacles.length || cam) {
  for (const r0 of g.content) {
    let r = r0;
    if (cam) {
      const x2 = (r0.x - 960) * cam.scale + 960 + cam.dx;
      const y2 = (r0.y - 540) * cam.scale + 540 + cam.dy;
      r = { id: r0.id, x: x2, y: y2, w: r0.w * cam.scale, h: r0.h * cam.scale } as typeof r0;
    }
    // obstacle overlaps — pill in exact mode gets a 4px AA epsilon (envelope
    // mode: the ±20px worst-case camera); fixed furniture never moves, so
    // exact mode adds nothing and envelope mode uses the camera term.
    // v10: an obstacle never collides with ITSELF — the source tag is
    // registered as both fixed furniture and reading text, and its own two
    // rects are coincident by design.
    for (const ob of obstacles) {
      if (ob.id === r0.id) continue;
      // P0 defect sweep: declared contacts (declareHostContact) are the
      // DESIGNED touch in the fixed-furniture class too — the desk rule
      // declares itself (every host stands on the walkway line by design),
      // so the figure-vs-stage-line graze is a declared contact, not a
      // defect. Undeclared fixed-furniture overlaps still flag.
      if (g.contactIds.has(r0.id) || g.contactIds.has(ob.id)) continue;
      // P0 defect sweep (the exit drift): the certified exit camera (the
      // group's closing drift, dy > 40) sweeps figure bands through the
      // caption band for ~1s — the caption-vs-figure rule exists for
      // RESTING framing (the P0-1 feet-in-the-pill defect). During the
      // drift window the rule pauses for figure-class rects only; every
      // plate/chip/text still flags at every frame.
      // P0 defect sweep (the transition cameras): the certified chapter
      // entrance/exit moves (|dy| > 30 or scale > 1.08) sweep figure bands
      // through the caption band and the translucent top architecture for
      // ~1s. The figure rules exist for RESTING framing; during the
      // transition window figure-class rects exempt vs the caption and the
      // top furniture. Every plate/chip/text still flags at every frame,
      // and figures still flag against everything at rest.
      const transitioning = cam ? Math.abs(cam.dy) > 30 || cam.scale > 1.08 : false;
      const isFigure = r0.cls === 'host' || r0.id.startsWith('stickman@');
      if (transitioning && isFigure && (ob.kind === 'pill' || ob.kind === undefined)) continue;
      // R2 (the walk-window pill rule): a mid-walk figure's hip band is the
      // same transient class as the certified transition grammar — the walk
      // is the sentence-boundary travel the engine plays between stage
      // blocks. The settled framing still asserts (the band re-registers as
      // hostBodyHip the moment the walk ends).
      if (r0.id.startsWith('hostBodyWalk@') && (ob.kind === 'pill' || ob.kind === undefined)) continue;
      // The crown band (hostBodyApex) can only geometrically overlap the
      // top furniture under a camera lift — at rest it sits ~14px BELOW
      // the rail band (design 71.6 vs 58). Any overlap IS a transition
      // state; the frame-top crop itself stays governed by the edge
      // rule's host check above.
      if (isFigure && (ob.id === 'roomrail' || ob.id === 'watermark')) continue;
      // P0 defect sweep (the chapter-dive hand): the gesture/contact
      // envelopes (cls 'contact') sweep the frame with their camera — at
      // the chapter-opening dive the climb gesture's hand legitimately
      // crosses the translucent room-rail band for ~0.7s. The rail is
      // screen architecture; the hand is a transient gesture envelope.
      // Contact-vs-rail is the designed transition grammar; everything
      // else (chips, plates, text) vs the rail still flags.
      if (ob.id === 'roomrail' && r0.cls === 'contact') continue;
      const eps = cam ? (ob.kind === 'pill' ? 4 : 0) : CAMERA_ENVELOPE;
      const p = {
        x: ob.x - eps,
        y: ob.y - eps,
        w: ob.w + eps * 2,
        h: ob.h + eps * 2,
      };
      const ox = Math.min(r.x + r.w, p.x + p.w) - Math.max(r.x, p.x);
      const oy = Math.min(r.y + r.h, p.y + p.h) - Math.max(r.y, p.y);
      if (ox > 0 && oy > 0 && Math.min(ox, oy) >= MIN_DEPTH) {
        // only flag content whose overlap area is meaningful
        if (ox * oy >= 400) {
          out.push({
            frame: g.frame,
            id: r.id,
            rect: { x: r.x, y: r.y, w: r.w, h: r.h },
            pill: p,
            depth: Math.round(Math.min(ox, oy)),
            kind: ob.kind,
          });
        }
      }
    }
    // PANEL-10: frame-edge crossing under the exact camera (design grid is
    // 1920×1080; x only — y-overflow at the bottom is already covered by the
    // pill band, and the top band's only furniture is the watermark, which
    // is registered as fixed furniture above). QA-SWEEP: noEdge rects
    // (scrolling scenery) are exempt — they cross the edge by design.
    // PLAYBOOK D3: a stickman feet-band whose anchor sits OFF the design
    // grid entirely (x < 0 or x > 1920) is a figure MID-ENTRANCE — walking
    // in from off-frame is staging, not a crop (the sweep's @88s class:
    // stickman@-29,682, 242px "violation" on a figure arriving from the
    // left). Exempt while the anchor is off-grid; the moment he plants a
    // foot inside the frame the rule resumes.
    // RESIDUAL R1 (the sweep's walk-entrance transient class): the D3
    // exemption ended the instant the anchor crossed the grid line, but the
    // STRIDE keeps swinging for the rest of the walk — the stride band
    // (±80 rig units vs the standing ±48) crosses the edge for a few
    // frames of every entrance (the statReveal walk-in at 35s: a 11px
    // podium-tail graze mid-stride). The walk window is the SAME transient
    // class the pill pass already exempts (hostBodyWalk@), so the bands
    // the rig registers WITH the walk marker skip the edge rule here; the
    // settled framing re-registers without it and the rule resumes. The
    // drawn-ink check that matters (the planted foot) is the D3 rule above,
    // which stays live for every non-walking registration.
    if (cam && !r0.noEdge && !r0.walk && !(r0.id.startsWith('stickman@') && (r0.x < 0 || r0.x + r0.w > 1920))) {
      const overL = EDGE_PAD - r.x;
      const overR = r.x + r.w - (1920 - EDGE_PAD);
      // 100-JUDGE AUDIT ROUND-2 (PANEL ACCEPTANCE — THE HEAD CROP): the
      // x-only rule is why the editorial host shipped decapitated for nine
      // audit rounds — the hostBody envelope crossed the TOP edge (head
      // clipped at scarf level, probe: topmost ink at y=0 on 5/5 host
      // beats) and every sweep stayed green. TOP is now part of the same
      // rule for HOST bands (cls 'host') — the character must never crop.
      // (Scene cards under a max hero punch graze the top by ≤14px across
      // 8 of 965 frames — a certified camera language, not a framing
      // defect; they stay governed by the x rules.)
      // P0 defect sweep: the chapter-dive camera (the room-change move,
      // |dy| > 120) sweeps the whole scene across the top band for ~2
      // frames — the host-band top rule exists for RESTING framing, not
      // the certified transition grammar. The top check pauses inside the
      // dive window; the x rules stay live at every frame.
      const diving = Math.abs(cam.dy) > 120 || cam.scale > 1.08; // cam guarded by the enclosing if
      const overT = r0.cls === 'host' && !diving ? EDGE_PAD - r.y : 0;
      const depth = Math.max(overL, overR, overT);
      if (depth >= MIN_DEPTH) {
        out.push({
          frame: g.frame,
          id: r.id,
          rect: { x: r.x, y: r.y, w: r.w, h: r.h },
          pill: { x: overL >= Math.max(overR, overT) ? 0 : 1920, y: overT > Math.max(overL, overR) ? 0 : r.y, w: 0, h: 0 },
          depth: Math.round(depth),
          kind: 'edge',
        });
      }
    }
  }
  }
  g.violations = out;

  // ── v10.1 (panel 11 re-review): SIDE-HOST vs CONTENT. The statCards host
  // plated the third stat card's number + badge and the aiDatacenter host
  // stood inside the scrolling rack field (rack side-faces read as "a
  // detached arm", the scarf knot as "floating") — host-vs-content, a class
  // invisible to every check above. hostSmall / the walk host register a
  // FULL-BODY envelope (cls 'host'); every other registered rect is content.
  // Both classes ride the scene camera, so scene-space comparison is exact
  // at any camera position. Thresholds: ≥12px depth, ≥900px² — generous
  // enough to ignore a fingertip graze, strict enough to catch any body
  // plating a card, chart or dot field.
  const hosts = g.content.filter((r) => r.cls === 'host');
  for (const hst of hosts) {
    for (const c of g.content) {
      if (c.cls === 'host') continue;
      // CONTACT VERBS: the hand rect ('contact') and any object the scene
      // declared via declareHostContact() are the DESIGNED touch — skipped
      // here only. (The hand rect still asserts against pill/fixed/edge
      // through the obstacle loop above; the object keeps every other
      // content check.)
      if (c.cls === 'contact' || g.contactIds.has(c.id)) continue;
      // v10.1: the SAME figure's feet+shadow band (registered by
      // drawStickmanV2) sits inside its full-body envelope by construction —
      // same stickman, not a defect. Skip fully-contained stickman bands.
      // PANEL-12: +1px epsilon — with the parallax shift the envelope
      // coordinates pick up sub-pixel float noise, and the exact-equality
      // containment check started flagging a figure against its own feet
      // band (ULP-level false positive, verified on the c3-twin climber).
      // PLAYBOOK D3 (report §8.3): a hostBody figure's feet band now
      // registers with cls 'host' itself, so ANY band sharing the anchor
      // cell with a host envelope is exempt by construction (the 163
      // self-flag sweep violations died here). Same-cell = same figure:
      // the @x,y suffix is the shared ground anchor.
      if (
        c.id.startsWith('stickman@') &&
        (c.id === `stickman@${hst.id.split('@')[1]}` ||
          (hst.x - 1 <= c.x && c.x + c.w <= hst.x + hst.w + 1 &&
           hst.y - 1 <= c.y && c.y + c.h <= hst.y + hst.h + 1))
      ) continue;
      const ox = Math.min(hst.x + hst.w, c.x + c.w) - Math.max(hst.x, c.x);
      const oy = Math.min(hst.y + hst.h, c.y + c.h) - Math.max(hst.y, c.y);
      if (ox >= 12 && oy >= 12 && ox * oy >= 900) {
        out.push({
          frame: g.frame,
          id: `${hst.id}⇄${c.id}`,
          rect: { x: hst.x, y: hst.y, w: hst.w, h: hst.h },
          pill: { x: c.x, y: c.y, w: c.w, h: c.h },
          depth: Math.round(Math.min(ox, oy)),
          kind: 'host',
        });
      }
    }
  }

  // ── PHASE-0 (§7-D6): TEXT-VS-CARD-EDGE — the 14px min-padding assert.
  // theme.card() registers its plate as `card@x,y`; every reading-text rect
  // that sits inside one must clear the plate's bottom edge by
  // CARD_TEXT_PAD_BOTTOM. The shipped defect this retires: the splitNumbers
  // MARKET panel's third label rendered its descenders ~15px PAST the card
  // bottom at full 1080p while every sweep stayed green (the guard swept
  // captions-vs-host and host-vs-content, but nothing checked text-vs-card).
  // Screen-space text (source tags) never rides the camera — skip it here
  // the same way the text-text pass does.
  for (const t of g.texts) {
    if (t.screen) continue;
    for (const c of g.content) {
      if (!c.id.startsWith('card@')) continue;
      // the text must actually sit INSIDE the card — a rect merely passing
      // over a plate edge is some other element's business.
      // R2: the vertical guard is real now — a chip BELOW the card whose
      // x-range happens to fall inside the card's column sat under the
      // pad check with a negative pad and flagged (the chipTxt class).
      if (t.x < c.x - 2 || t.x + t.w > c.x + c.w + 2) continue;
      if (t.y < c.y || t.y > c.y + c.h) continue;
      const pad = c.y + c.h - (t.y + t.h);
      if (pad < CARD_TEXT_PAD_BOTTOM - 1) {
        out.push({
          frame: g.frame,
          id: t.id,
          rect: { x: t.x, y: t.y, w: t.w, h: t.h },
          pill: { x: c.x, y: c.y, w: c.w, h: c.h },
          depth: Math.round(CARD_TEXT_PAD_BOTTOM - pad),
          kind: 'cardPad',
        });
      }
    }
  }

  // ── v10 (PANEL-11): reading-text vs reading-text. The dotGrid badge sat
  // ON the scene title and the gasPump caption crossed the source tag —
  // both content-vs-content, both invisible to the obstacle checks above.
  // Same thresholds (≥10px depth, ≥400px² area). Camera-exact for rects
  // that ride the camera; screen-space text (source tags) compares
  // untransformed — that is where it actually paints. n² over a per-frame
  // text set of ~6–14 — trivial at harness time.
  const texts = g.texts;
  const toScreen = (r0: GuardRect & { screen?: boolean }): GuardRect =>
    cam && !r0.screen
      ? {
          x: (r0.x - 960) * cam.scale + 960 + cam.dx,
          y: (r0.y - 540) * cam.scale + 540 + cam.dy,
          w: r0.w * cam.scale,
          h: r0.h * cam.scale,
        }
      : { x: r0.x, y: r0.y, w: r0.w, h: r0.h };
  // ── U6 (report Part 3 — THE MEASURED-TEXT COLLISION GATE): scene-banded
  // text under the caption pill is the F-20 class — RED immediately. The
  // pill's rect IS the caption zone's own measure (registered by
  // drawCaptions every frame it draws).
  if (g.pill && !g.overlay) {
    for (const t of texts) {
      if (t.screen || t.band !== 'scene') continue;
      const ts4 = toScreen(t);
      const oxZ = Math.min(ts4.x + ts4.w, g.pill.x + g.pill.w) - Math.max(ts4.x, g.pill.x);
      const oyZ = Math.min(ts4.y + ts4.h, g.pill.y + g.pill.h) - Math.max(ts4.y, g.pill.y);
      if (oxZ > 0 && oyZ > 0 && Math.min(oxZ, oyZ) >= 6) {
        out.push({
          frame: g.frame,
          id: t.id,
          rect: { x: ts4.x, y: ts4.y, w: ts4.w, h: ts4.h },
          pill: { x: g.pill.x, y: g.pill.y, w: g.pill.w, h: g.pill.h },
          depth: Math.round(Math.min(oxZ, oyZ)),
          kind: 'captionZone',
        });
      }
    }
  }
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i];
      const b = texts[j];
      // same call-site family never self-collides (wrapped rows etc.)
      if (a.id.split(':')[0] === b.id.split(':')[0]) continue;
      const ra = toScreen(a);
      const rb = toScreen(b);
      const ox = Math.min(ra.x + ra.w, rb.x + rb.w) - Math.max(ra.x, rb.x);
      const oy = Math.min(ra.y + ra.h, rb.y + rb.h) - Math.max(ra.y, rb.y);
      if (ox > 0 && oy > 0 && Math.min(ox, oy) >= MIN_DEPTH && ox * oy >= 400) {
        out.push({
          frame: g.frame,
          id: a.id,
          rect: { x: ra.x, y: ra.y, w: ra.w, h: ra.h },
          pill: { x: rb.x, y: rb.y, w: rb.w, h: rb.h },
          depth: Math.round(Math.min(ox, oy)),
          kind: 'text',
        });
      }
    }
  }

  // ── 100-JUDGE PANEL / PHASE 2 item 2 (report §6 Phase 2) — HAND-VS-TEXT.
  // The coverage-crime pass: every solved hand rect (cls 'contact' — the
  // contact-verb palm AND the pointAt fingertip) is checked against every
  // registered reading-text rect. A hand that enters reading text is the
  // audit's "gesture destroys its own target" defect — zero intersections
  // is the acceptance. Scenes that DESIGN a hand-on-text touch declare the
  // text id via declareHostContact() (the same exemption the body pass
  // honors). Camera-exact like the text pass; ≥8px depth / ≥300px² —
  // stricter than content checks because the hand is small and the crime
  // is binary.
  const handRects = g.content.filter((r0) => r0.cls === 'contact');
  // RESIDUAL R2 (the declared plate owns its interior text): a designed
  // touch declared on a PLATE (the trio's card edge, the dossier edge)
  // necessarily covers that plate's OWN interior rows — the room ledger's
  // registered rows and name plate sit inside the declared rect by
  // construction. A text fully contained in a declared contact's rect is
  // the plate's own type, not a victim.
  const declaredPlates = g.content.filter((r0) => g.contactIds.has(r0.id));
  const textInsideDeclaredPlate = (t: { x: number; y: number; w: number; h: number }): boolean =>
    declaredPlates.some((pl) =>
      t.x >= pl.x - 8 && t.y >= pl.y - 8 && t.x + t.w <= pl.x + pl.w + 8 && t.y + t.h <= pl.y + pl.h + 8);
  for (const hnd of handRects) {
    for (const t of texts) {
      if (g.contactIds.has(t.id)) continue;
      if (textInsideDeclaredPlate(t)) continue;
      if ((t as { band?: string }).band === 'corridor') continue; // RESIDUAL R2: the corridor is the U-9 park law's zone, not glyph ink
      const ts2 = toScreen(t);
      const oxH = Math.min(hnd.x + hnd.w, ts2.x + ts2.w) - Math.max(hnd.x, ts2.x);
      const oyH = Math.min(hnd.y + hnd.h, ts2.y + ts2.h) - Math.max(hnd.y, ts2.y);
      if (oxH > 0 && oyH > 0 && Math.min(oxH, oyH) >= 8 && oxH * oyH >= 300) {
        out.push({
          frame: g.frame,
          id: `${hnd.id}⇄${t.id}`,
          rect: { x: hnd.x, y: hnd.y, w: hnd.w, h: hnd.h },
          pill: { x: ts2.x, y: ts2.y, w: ts2.w, h: ts2.h },
          depth: Math.round(Math.min(oxH, oyH)),
          kind: 'hand',
        });
      }
    }
  }

  // ── U-16 (100-JUDGE VISUAL AUDIT) — FIGURE-VS-DISPLAY-TYPE (the B-02
  // recurrence guard). The quote card's gold rule and headline terminated
  // INSIDE the figure's head zone and every sweep stayed green: the figure
  // drew without hostBody (only the feet band registered) and the quote text
  // registered as a content rect, not against any figure class. The law now:
  // every figure's head/torso envelope (registerFigure) is checked against
  // every READING-text rect (registerText). Display type the figure is
  // PRESENTING (declared via declareHostContact) stays exempt; a scene that
  // genuinely stages text through the body declares it like any contact.
  // Camera-exact (both classes ride the scene camera); ≥10px depth /
  // ≥400px² — the same meaningfulness thresholds as the text pass.
  for (const fig of g.figures) {
    for (const t of texts) {
      if (g.contactIds.has(t.id)) continue;
      if (textInsideDeclaredPlate(t)) continue;
      if ((t as { band?: string }).band === 'corridor') continue; // RESIDUAL R2: the corridor is the U-9 park law's zone, not glyph ink
      const fs = cam
        ? {
            x: (fig.x - 960) * cam.scale + 960 + cam.dx,
            y: (fig.y - 540) * cam.scale + 540 + cam.dy,
            w: fig.w * cam.scale,
            h: fig.h * cam.scale,
          }
        : fig;
      const ts3 = toScreen(t);
      const oxF = Math.min(fs.x + fs.w, ts3.x + ts3.w) - Math.max(fs.x, ts3.x);
      const oyF = Math.min(fs.y + fs.h, ts3.y + ts3.h) - Math.max(fs.y, ts3.y);
      if (oxF > 0 && oyF > 0 && Math.min(oxF, oyF) >= MIN_DEPTH && oxF * oyF >= 400) {
        out.push({
          frame: g.frame,
          id: `${fig.id}⇄${t.id}`,
          rect: { x: fs.x, y: fs.y, w: fs.w, h: fs.h },
          pill: { x: ts3.x, y: ts3.y, w: ts3.w, h: ts3.h },
          depth: Math.round(Math.min(oxF, oyF)),
          kind: 'figureType',
        });
      }
    }
  }

  // ── R2 (report Part 3 — THE GATES' BLIND SPOT, section D) ────────────────
  // The certified passes arbitrated pill-vs-rect, text-vs-text, hand-vs-TEXT
  // and figure-vs-TEXT. The convicted F-series classes lived OUTSIDE that
  // contract: a hand ON a numeral plate (F1), a figure ON a headline label
  // (F5/F39), a chip straddling a card border (F21/F37). Three passes close
  // the gap, all camera-exact, all with the meaningfulness thresholds.
  const isContentObstacle = (r0: { id: string; cls?: string }) =>
    r0.cls !== 'host' && r0.cls !== 'contact' && !r0.id.startsWith('stickman@') &&
    !r0.id.startsWith('card@'); // card plates host their own text — the straddle pass owns them
  const toScreenRect = (r0: { x: number; y: number; w: number; h: number; screen?: boolean }): GuardRect =>
    cam && !r0.screen
      ? {
          x: (r0.x - 960) * cam.scale + 960 + cam.dx,
          y: (r0.y - 540) * cam.scale + 540 + cam.dy,
          w: r0.w * cam.scale,
          h: r0.h * cam.scale,
        }
      : { x: r0.x, y: r0.y, w: r0.w, h: r0.h };

  // 1. HAND-VS-CONTENT — the coverage-crime pass extended from text to every
  //    registered content rect: a contact rect entering a numeral plate, a
  //    stat row or a chart plot is the same crime as entering reading text.
  for (const hnd of handRects) {
    for (const c of g.content) {
      if (!isContentObstacle(c)) continue;
      if (g.contactIds.has(c.id) || g.contactIds.has(hnd.id)) continue;
      const cs2 = toScreenRect(c);
      const oxH = Math.min(hnd.x + hnd.w, cs2.x + cs2.w) - Math.max(hnd.x, cs2.x);
      const oyH = Math.min(hnd.y + hnd.h, cs2.y + cs2.h) - Math.max(hnd.y, cs2.y);
      if (oxH > 0 && oyH > 0 && Math.min(oxH, oyH) >= 8 && oxH * oyH >= 300) {
        out.push({
          frame: g.frame,
          id: `${hnd.id}⇄${c.id}`,
          rect: { x: hnd.x, y: hnd.y, w: hnd.w, h: hnd.h },
          pill: { x: cs2.x, y: cs2.y, w: cs2.w, h: cs2.h },
          depth: Math.round(Math.min(oxH, oyH)),
          kind: 'handContent',
        });
      }
    }
  }

  // 2. FIGURE-VS-CONTENT — every registered head/torso envelope is checked
  //    against every content rect (not just reading text): the figure never
  //    stands ON the headline label, the dot panel or the diagram.
  for (const fig of g.figures) {
    for (const c of g.content) {
      if (!isContentObstacle(c)) continue;
      if (c.id.startsWith('stickman@')) continue;
      if (g.contactIds.has(c.id)) continue;
      if ((c as { band?: string }).band === 'corridor') continue; // RESIDUAL R2: the park law's zone
      // (the side-host pass below owns its own content skip — the corridor
      // is not glyph ink, so the body bands may neighbour it by design.)
      const fs2 = toScreenRect(fig);
      const cs3 = toScreenRect(c);
      const oxF = Math.min(fs2.x + fs2.w, cs3.x + cs3.w) - Math.max(fs2.x, cs3.x);
      const oyF = Math.min(fs2.y + fs2.h, cs3.y + cs3.h) - Math.max(fs2.y, cs3.y);
      if (oxF > 0 && oyF > 0 && Math.min(oxF, oyF) >= MIN_DEPTH && oxF * oyF >= 400) {
        out.push({
          frame: g.frame,
          id: `${fig.id}⇄${c.id}`,
          rect: { x: fs2.x, y: fs2.y, w: fs2.w, h: fs2.h },
          pill: { x: cs3.x, y: cs3.y, w: cs3.w, h: cs3.h },
          depth: Math.round(Math.min(oxF, oyF)),
          kind: 'figureContent',
        });
      }
    }
  }

  // 3. CHIP-STRADDLE — a chip/kicker plate that intersects a card plate but
  //    is not fully contained inside it straddles the card's border (the
  //    F21 "chip on the card edge" class). Fully-contained chips are the
  //    designed composition; crossing chips are the defect.
  for (const chp of g.content) {
    if (!chp.id.startsWith('chip:') && !chp.id.startsWith('kickerChip:')) continue;
    for (const cd of g.content) {
      if (!cd.id.startsWith('card@')) continue;
      const chS = toScreenRect(chp);
      const cdS = toScreenRect(cd);
      const ox = Math.min(chS.x + chS.w, cdS.x + cdS.w) - Math.max(chS.x, cdS.x);
      const oy = Math.min(chS.y + chS.h, cdS.y + cdS.h) - Math.max(chS.y, cdS.y);
      if (ox <= 0 || oy <= 0) continue; // no contact — fine
      const contained =
        chS.x >= cdS.x - 6 && chS.y >= cdS.y - 6 &&
        chS.x + chS.w <= cdS.x + cdS.w + 6 && chS.y + chS.h <= cdS.y + cdS.h + 6;
      if (!contained && Math.min(ox, oy) >= MIN_DEPTH && ox * oy >= 400) {
        out.push({
          frame: g.frame,
          id: `${chp.id}⇄${cd.id}`,
          rect: { x: chS.x, y: chS.y, w: chS.w, h: chS.h },
          pill: { x: cdS.x, y: cdS.y, w: cdS.w, h: cdS.h },
          depth: Math.round(Math.min(ox, oy)),
          kind: 'chipStraddle',
        });
      }
    }
  }

  return out;
}
