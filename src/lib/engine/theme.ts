/**
 * Design system — "VAULT NOIR": a deep, premium, institutional look for
 * THE EVERGREEN FUND — LIQUIDITY TRAP. A cinematic midnight-navy canvas
 * (never pure black — always visibly blue), porcelain ink, champagne-brass
 * accents, ice-cyan data ink for "up", warm coral for "down", glass cards
 * with top-light edges. The palette deliberately breaks from the previous
 * film's light "Morning Ivory" look: different channel identity, same engine.
 */

// v9 (report P0-1): card()/chip()/fitText feed the collision guard when the
// harness enables it — every plated-through defect (D-01, D-02, the R7
// family) was content a guard like this would have caught at render time.
import { registerRect, registerFixed, declareHostContact, registerText, guardFigureBands, guardCamera } from './collision';
// PHASE 4 (Visual Audit — FEED THUMB-STOP): the per-family stage world
// (floor plane, architecture band, desk edge) paints inside paintBg so
// EVERY scene inherits the fundSplit-grade depth system.
import { drawStageWorld } from './stage';

export interface Palette {
  bgTop: string;
  bgBottom: string;
  bgSoft: string;
  ink: string;
  inkSoft: string;
  inkFaint: string;
  card: string;
  cardBorder: string;
  /** v8: the ONE shadow color (cool slate-teal). Was 14 scattered
   *  #8C8474 warm-taupe hexes — the panel called them "dirty beige". */
  shadow: string;
  /** v8: chart grids / dashed hairlines (cool). Was #B9B4A6 khaki. */
  grid: string;
  /** v8: bar tracks / inactive segments (cool). Was #C8C2B2 greige. */
  track: string;
  /** PHASE 2 (100-Judge audit Table 6): the pie REMAINDER register — a
   *  visible sage that reads against the gold wedge AND against the room
   *  wash at 320px (the muted track at 0.62 measured "near-invisible"). */
  sage: string;
  /** PHASE 2: the chapter-card numeral gold — one register DEEPER than
   *  goldDisplay: the audit's prescription ("the single most washed element
   *  in the film... it should be the strongest gold in the frame"). The
   *  460px fill numeral is not text — it is the card's hero mass. */
  goldNumeral: string;
  gold: string;
  goldDeep: string;
  /** AA-safe gold for small gold TEXT (audit P0-4): 4.64:1 on white.
   * goldDeep is aligned to the same value in v4 so every existing gold
   * label, chip and kicker clears WCAG at any size; gold #C9A227 stays
   * for decorative strokes, rails and ≥40px display accents only. */
  /** v8: the DISPLAY gold — bright bronze for large fills and ≥60px
   *  numerals (3.2:1 on white, passes large-text AA). goldDeep stays the
   *  small-text gold; the pie's 'gold' wedge was filling with goldDeep
   *  (#8F6E12) and reading as a dark-olive BROWN mass — the panel flagged
   *  it twice. Fills and display type now use this; nothing gold goes
   *  darker than bronze anywhere in the frame. */
  goldDisplay: string;
  goldInk: string;
  goldWash: string;
  up: string;
  upSoft: string;
  down: string;
  downSoft: string;
  /** v10 (panel COLOR-3): the VIVID data-ink ramp. Frames measured 72–93%
   *  near-white at saturation < 10 — the "washed after transcode" read.
   *  These are for NON-TEXT strokes only (chart lines, K arms, bar fills,
   *  gauge zones): one step brighter than up/down so data ink survives the
   *  platform re-encode on a phone. Never used for text (contrast on white
   *  is ~3:1 — text keeps up/down, which clear AA). */
  upVivid: string;
  downVivid: string;
  /** v10: display headline ink — one step deeper than ink for 60px+ display
   *  lines only (bigText line 1, chapter-card titles). 11.9:1 on white;
   *  gives the statement beats the weight the panel asked for without
   *  touching body text. */
  inkDeep: string;
  muted: string;
  chipBg: string;
  white: string;
}

export const PALETTE: Palette = {
  // VAULT NOIR (this film): a midnight-navy canvas that always reads BLUE,
  // never black. bgTop/bgBottom are the vertical gradient stops of the vault
  // room; the glow pools (paintBg) lift one corner toward brass, one toward
  // ice. Target mean luminance 40-75 — a dark room the elite viewer reads
  // as "Bloomberg terminal meets brand film", with every text at AA.
  bgTop: '#0E1B36',
  bgBottom: '#13254B',
  bgSoft: '#1A2F5C',
  // porcelain ink — the light-on-dark flip of the old slate ink. Every
  // PALETTE.ink stroke/fill in the engine (axes, rules, bodies, furniture)
  // now reads as luminous porcelain on navy without touching call sites.
  ink: '#EAF2FF',
  inkSoft: '#B9C8E4',
  inkFaint: '#93A5C6',
  // the glass card: a navy plate one step lighter than the canvas with a
  // hairline steel border and a top-light gradient (see card()).
  card: '#16294F',
  cardBorder: '#3A558A',
  // the ONE shadow color: vault black-blue — deepens the night instead of
  // greying it. One light source (upper right) answers it everywhere.
  shadow: '#01040C',
  grid: '#2E4470',      // chart grids / dashed hairlines (steel blue)
  track: '#22375F',     // bar tracks / inactive segments
  sage: '#5E7B9E',      // pie remainder, muted swatches
  goldNumeral: '#F2C75B', // chapter numeral — full display brass on navy
  gold: '#D9AE45',
  goldDeep: '#9A7420',
  /** Display brass — large fills, wedges, ≥60px numerals. On navy it reads
   *  as polished champagne; small TEXT gold stays goldInk (AA on navy). */
  goldDisplay: '#F0C75E',
  goldInk: '#E5C063',
  // the gold ROOM — a navy field tinted toward brass (the chapter-card
  // wash and the statement rooms live here; never a bright cream).
  goldWash: '#2A3A63',
  up: '#2FB3CC',        // ice-cyan — the "flow / liquidity" accent
  upSoft: '#14405A',
  down: '#E06A50',      // warm coral — the "trap / friction" accent
  downSoft: '#4C2834',
  // vivid data-ink ramp — strokes only, never text (survives the transcode)
  upVivid: '#41D8EF',
  downVivid: '#FF8A6A',
  inkDeep: '#FFFFFF',
  muted: '#5C6E8E',
  chipBg: '#12213F',
  white: '#F5F8FF',
};

/** Minimum type size (design px, 1920×1080 grid). Nothing the viewer
 *  must READ renders below this — the phone-gate panel (audit §8) measured
 *  the 28px floor at 4.7px after the 320px downsample: broadcast-
 *  legibility research puts readable body text at 40-60px on this grid.
 *  AUDIT-ROUND-2 (fix 1): 28 → 40 for anything the viewer must READ.
 *  Captions are exempt (pill-backed, already large — see textfx). Where
 *  text cannot fit at this floor the content must wrap or shorten —
 *  never shrink. */
export const TYPE_FLOOR = 40;

// ── U-16 (100-JUDGE VISUAL AUDIT — THE ONE INK LAW) ──────────────────────────
// The audit's Phase-4 prescription: the film's stroke weights were a jungle
// (the same hairline drew at 2, 2.5 and 3 across scenes; the figure's outline
// drifted between renderers). ONE law, three canonical weights on the 1080
// design grid, defined here and enforced by tools/ink-law.mjs (npm run
// lint:ink):
//   figure   3.5px — the stickman's body ink (the silhouette must hold at
//                    the 320px feed: 3.5px ≈ 0.58px at the gate, the
//                    perception floor for a moving line)
//   hairline 1.5px — grid lines, card/chip borders, foot rules, axis rails
//                    (the "steel hairline" the design system always claimed)
//   accent   6px   — the brand's emphasis strokes: brass rails, the pull-
//                    quote bar, underline rules, the % glyph's porcelain edge
// Every NEW stroke draws through strokeW() so the law has one code path;
// legacy literals are whitelisted in the linter's certified list and any
// unlisted NEW weight fails the gate.
export const STROKE = {
  figure: 3.5,
  hairline: 1.5,
  accent: 6,
} as const;

export type StrokeKind = keyof typeof STROKE;

/** The one accessor for law-governed stroke widths (U-16). `k` names the
 *  class of ink; the value scales ONLY with the canvas's deviation from the
 *  1080 design grid (the film always renders on the design grid and
 *  downscales, so the factor is 1 in every certified path). */
export function strokeW(k: StrokeKind): number {
  return STROKE[k];
}

/** AUDIT-ROUND-2 (fix 1): the LABEL floor — legends, axis tags, kickers,
 *  source tags and chip text. One step under the READ floor: labels are
 *  glanceable identifiers, not body copy, and 34px survives the 320px
 *  gate (≈5.7px) where 28px (4.7px) did not. */
export const LABEL_FLOOR = 34;

// ── 100-JUDGE VISUAL AUDIT (defect D-27 — THE NUMBER SCALE LAW) ──────────────
// "Stat numerals appear at 120px (statReveal), 84px (commentPrompt), 56px
// chips and 34px labels — there is no single scale law for 'the number that
// owns the frame'. Weak hierarchy = weak glance comprehension." The law:
// ONE register per hierarchy rank, exported here, consumed by every scene
// that draws a numeral. Nothing else in the engine hand-tunes these.
//   hero — THE number that owns the frame: the one numeral the beat is
//          about (statReveal's cold-open slots, caseFiles read-out cells).
//   sub  — supporting numerals in multi-cell / multi-row layouts (caseFiles
//          dossier rows, the barsCompare flip counter) and the frame-owning
//          display type that is not a numeral (the comment prompt).
//   chip — numerals borne by chip/plated elements (the statement frames'
//          data chip). Label TEXT keeps the LABEL_FLOOR law (34) — it is
//          glanceable identifier, not a numeral rank.
export const NUM = {
  hero: 120,
  sub: 84,
  chip: 56,
} as const;

/** Dev-mode warning sink for floor violations (the studio can surface it). */
export function typeFloorWarn(site: string, size: number): void {
  if (process.env.NODE_ENV !== 'production' && typeof console !== 'undefined') {
    // non-fatal: clamped text still renders AT the floor; this exists so a
    // too-long string surfaces in dev instead of silently shipping tiny.
    console.warn(`[theme] TYPE_FLOOR clamp at ${site}: text wanted <${size}px>`);
  }
}

// ── Typography (audit P1-1): bundled OFL faces, loaded by the studio page ───
// Fraunces (SIL OFL) replaces the Georgia lottery — an editorial display
// serif with real weights; Inter (SIL OFL) replaces the Windows-only Segoe
// UI stack. Both ship in /public/fonts and are @font-face'd in globals.css,
// so renders are pixel-identical on any machine, online or offline. The old
// families stay in the stack as last-resort fallbacks only.
export const FONT_DISPLAY =
  '"Fraunces", Georgia, "Times New Roman", "Songti SC", serif';
// v5: system-ui / -apple-system removed — node-canvas REJECTS font stacks
// containing them and silently falls back to the wrong family in headless
// renders (the harness caught it). Browsers are unaffected: Inter resolves
// first in the stack either way.
export const FONT_UI =
  '"Inter", "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
export const FONT_UI_SEMI =
  '"Inter", "Segoe UI Variable Display", "Segoe UI Semibold", "Segoe UI", Roboto, sans-serif';

export const TONE = (tone?: string): { main: string; soft: string; vivid?: string } => {
  switch (tone) {
    case 'up':
      // v10: vivid stroke color rides along — callers opt in for line/bar ink
      return { main: PALETTE.up, soft: PALETTE.upSoft, vivid: PALETTE.upVivid };
    case 'down':
      return { main: PALETTE.down, soft: PALETTE.downSoft, vivid: PALETTE.downVivid };
    case 'gold':
      // v8: display gold for fills + big numerals (was goldDeep — read
      // as brown on the pie; see goldDisplay note above)
      return { main: PALETTE.goldDisplay, soft: PALETTE.goldWash, vivid: PALETTE.goldDisplay };
    case 'muted':
      // 100-JUDGE REPORT (fix D23 — THE BLACK BARS): the default branch
      // mapped every unknown tone to INK, so barsCompare's 'muted'
      // remainder rendered as near-black rods on the light field — heavy,
      // dirty, off the value ladder. 'muted' now owns the sage the pie's
      // remainder swatch already ships (one family, one tone).
      return { main: PALETTE.sage, soft: rgba(PALETTE.sage, 0.16) };
    default:
      return { main: PALETTE.ink, soft: PALETTE.bgSoft };
  }
};

// ── Layout metrics (1920×1080 design grid; scenes scale from W/H) ─────────────
export const M = {
  marginX: 110,
  marginTop: 96,
  titleY: 150,
  sourceY: 1012,
  captionY: 952,
  chapterLabelY: 74,
};

/**
 * Everything below this Y on the 1080-design grid belongs to the caption pill
 * (top of a 2-row pill ≈ 808) + progress bar. Scene content must stay above
 * it — or, deliberately, below the pill (pill bottom ≈ 956) in the narrow
 * gap above the progress bar. (Panel P0-2: four verified scene-text vs
 * caption-pill collisions shipped because scenes had no such constant.)
 */
export const CAPTION_ZONE_TOP = 800;

/** rgba() helper: pass a #rrggbb color and alpha. */
export function rgba(hex: string, a: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export function hexLerp(a: string, b: string, t: number): string {
  const pa = a.replace('#', '');
  const pb = b.replace('#', '');
  const ch = (i: number) =>
    Math.round(
      lerpH(parseInt(pa.slice(i, i + 2), 16), parseInt(pb.slice(i, i + 2), 16), t)
    );
  return `#${ch(0).toString(16).padStart(2, '0')}${ch(2).toString(16).padStart(2, '0')}${ch(4)
    .toString(16)
    .padStart(2, '0')}`;
}
const lerpH = (a: number, b: number, t: number): number => a + (b - a) * t;

// ── Canvas drawing helpers (pure functions over CanvasRenderingContext2D) ────
export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  // v5: node-canvas renders arcTo on sub-10px rects with visible artifacts
  // (promoted from the render harness). Tiny plates read as rounded at
  // render scale anyway — plain rects are pixel-clean everywhere.
  if (w < 10 || h < 10) {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.closePath();
    return;
  }
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  // PANEL-9 R7 (broken boxes everywhere): the previous arcTo sequence passed
  // wrong control points — each corner call used the NEXT corner's vertex as
  // its tangent point, so every rounded plate in the film (caption pills,
  // chips, cards, chart bands, rack boxes, callouts) filled as a skewed
  // wedge with diagonal edges and pinched ends, and text spilled outside
  // (verified at pixel level: a 200×100 r20 plate failed 5/10 shape probes).
  // Correct arcTo usage: (x1,y1) is the CORNER vertex, (x2,y2) lies on the
  // edge that follows it. Classic four-corner sequence, spec-exact:
  ctx.arcTo(x + w, y, x + w, y + h, rr); // top-right corner
  ctx.arcTo(x + w, y + h, x, y + h, rr); // bottom-right corner
  ctx.arcTo(x, y + h, x, y, rr); // bottom-left corner
  ctx.arcTo(x, y, x + w, y, rr); // top-left corner
  ctx.closePath();
}

/** VAULT NOIR glass card — a navy glass plate with a one-light shadow (deep
 *  vault black, lower-left), a hairline steel border, and a top-light
 *  gradient that reads as studio glass against the night canvas. The
 *  `tint` opt still lets a card carry its content's tone in the shadow. */
export function card(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { r?: number; alpha?: number; border?: boolean; glow?: string; tint?: string } = {}
): void {
  const { r = 26, alpha = 1, border = true, glow, tint } = opts;
  registerRect(`card@${Math.round(x)},${Math.round(y)}`, x, y, w, h);
  ctx.save();
  ctx.globalAlpha = alpha;
  // layered soft shadow — vault black-blue, one light (upper right)
  const sh = tint ?? PALETTE.shadow;
  const a1 = tint ? 0.5 : 0.42;
  const a2 = tint ? 0.36 : 0.30;
  ctx.fillStyle = rgba(sh, a1);
  roundRect(ctx, x - 6, y + 14, w, h, r);
  ctx.fill();
  ctx.fillStyle = rgba(sh, a2);
  roundRect(ctx, x - 5, y + 8, w, h, r);
  ctx.fill();
  if (glow) {
    ctx.fillStyle = glow;
    roundRect(ctx, x - 3, y - 3, w + 6, h + 6, r + 3);
    ctx.fill();
  }
  // the glass body — a vertical navy gradient that lifts toward the top
  const body = ctx.createLinearGradient(0, y, 0, y + h);
  body.addColorStop(0, mixHex(PALETTE.card, '#3B5B9E', 0.30));
  body.addColorStop(0.35, PALETTE.card);
  body.addColorStop(1, mixHex(PALETTE.card, PALETTE.shadow, 0.34));
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  if (border) {
    // U-16 ink law: the card's steel border IS the hairline class
    ctx.lineWidth = STROKE.hairline;
    ctx.strokeStyle = PALETTE.cardBorder;
    roundRect(ctx, x, y, w, h, r);
    ctx.stroke();
    // the top-light — the porcelain hairline on the top edge only:
    // the glass signature. Fades out down the sides.
    const hl = ctx.createLinearGradient(0, y, 0, y + Math.min(56, h));
    hl.addColorStop(0, rgba('#CFE3FF', 0.55));
    hl.addColorStop(1, rgba('#CFE3FF', 0));
    ctx.strokeStyle = hl;
    ctx.lineWidth = STROKE.hairline;
    ctx.beginPath();
    ctx.moveTo(x + r * 0.6, y + 1.5);
    ctx.lineTo(x + w - r * 0.6, y + 1.5);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * U-8 TEXT-REGISTRY DOOR: every readable label routes through ONE wrapper —
 * registers a GLYPH-TIGHT rect (cap-height ascent/descent, not padded boxes)
 * so the collision guard sweeps real ink, then draws. Ghost/annotation text
 * stays unregistered BY DECLARATION (the engine's GHOST_TEXT policy).
 */
export function labelText(
  ctx: CanvasRenderingContext2D,
  id: string,
  text: string,
  x: number,
  y: number,
  opts: { size?: number; weight?: 300 | 400 | 600 | 700; family?: string; maxW?: number; color?: string; align?: CanvasTextAlign } = {}
): number {
  const size = opts.size ?? TYPE_FLOOR;
  const weight = opts.weight ?? 400;
  const family = opts.family ?? FONT_UI;
  const maxW = opts.maxW ?? 900;
  setFont(ctx, size, weight as 400, family);
  const w = Math.min(ctx.measureText(text).width, maxW);
  registerText(id, x, y - Math.round(size * 0.78), w, Math.round(size * 0.82));
  if (opts.align) ctx.textAlign = opts.align;
  ctx.fillStyle = opts.color ?? PALETTE.inkSoft;
  ctx.fillText(text, x, y, maxW);
  if (opts.align) ctx.textAlign = 'left';
  return w;
}

export function setFont(
  ctx: CanvasRenderingContext2D,
  size: number,
  weight: 300 | 400 | 600 | 700 = 400,
  family = FONT_UI
): void {
  ctx.font = `${weight} ${size}px ${family}`;
}

/** Text that auto-shrinks to fit maxW. Returns the final size used.
 *  v9 (report D-07): the old floor of 14px broke the TYPE_FLOOR promise —
 *  fitText itself was the biggest sub-floor offender. It now clamps at
 *  TYPE_FLOOR (28) and warns in dev; a caller that needs smaller must wrap
 *  or shorten the string, not shrink the type. */
export function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  size: number,
  weight: 300 | 400 | 600 | 700 = 400,
  family = FONT_UI,
  fill = PALETTE.ink
): number {
  let s = size;
  setFont(ctx, s, weight, family);
  while (ctx.measureText(text).width > maxW && s > TYPE_FLOOR) {
    s -= 2;
    setFont(ctx, s, weight, family);
  }
  if (ctx.measureText(text).width > maxW && s <= TYPE_FLOOR) {
    typeFloorWarn(`fitText("${text.slice(0, 24)}…")`, s);
  }
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  registerRect(`fitText:${text.slice(0, 18)}`, x, y - s, ctx.measureText(text).width, s * 1.2);
  return s;
}

/** Draws a small pill chip; returns total width. */
export function chip(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    size?: number;
    padX?: number;
    padY?: number;
    bg?: string;
    fg?: string;
    border?: string;
    weight?: 300 | 400 | 600 | 700;
    alpha?: number;
    iconDot?: string;
    /** 100-JUDGE VISUAL AUDIT (defect D-22 — CHIPS ENTER WITH A WIND-UP):
     *  the chip's RAW entrance progress 0..1 (before its own ease). When
     *  supplied and < 0.22, the chip COILS 10px along its approach axis
     *  (rightward — chips land left→right in this film's layouts) and
     *  drops 2px, then releases. Omitted = the chip draws at rest (the
     *  legacy behavior — alpha-only callers keep their certified layouts). */
    enter?: number;
  } = {}
): number {
  const {
    size = 28,
    padX = 22,
    padY = 12,
    bg = PALETTE.chipBg,
    fg = PALETTE.inkSoft,
    border = PALETTE.cardBorder,
    weight = 600,
    alpha = 1,
    iconDot,
    enter,
  } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  // D-22: the chip's wind-up — the coil rides the raw progress (zero at
  // p=0.22; pure f(p); the registerRect below tracks the COILED position
  // so the guard sees exactly what draws).
  let wu = 0;
  if (enter !== undefined && enter > 0 && enter < 0.22) {
    wu = Math.sin((enter / 0.22) * Math.PI);
  }
  if (wu > 0) ctx.translate(10 * wu, 2 * wu);
  setFont(ctx, size, weight);
  const tw = ctx.measureText(text).width;
  const dotW = iconDot ? size * 0.9 + 10 : 0;
  const w = tw + padX * 2 + dotW;
  const h = size + padY * 2;
  registerRect(`chip:${text.slice(0, 14)}`, x + 10 * wu, y + 2 * wu, w, h);
  // R2 (report Part 3 — the D blind spot): the chip's LABEL joins the
  // reading-text registry, so chip-vs-chip and chip-vs-label overlaps
  // (the F2/F38/F40 classes) flag in the text pass instead of shipping
  // invisible to the guard.
  registerText(`chipTxt:${text.slice(0, 14)}`, x + 10 * wu + padX + dotW, y + 2 * wu + 4, tw, h - 8);
  // the chip shadow joins the one-light rule (−5, +7) — vault black
  ctx.fillStyle = rgba(PALETTE.shadow, 0.4);
  roundRect(ctx, x - 5, y + 7, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = bg;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  // U-16 ink law: the chip edge is the hairline class
  ctx.lineWidth = STROKE.hairline;
  ctx.strokeStyle = border;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.stroke();
  if (iconDot) {
    ctx.fillStyle = iconDot;
    ctx.beginPath();
    ctx.arc(x + padX + size * 0.45, y + h / 2, size * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = fg;
  ctx.fillText(text, x + padX + dotW, y + h / 2 + size * 0.36);
  ctx.restore();
  return w;
}

/**
 * ── REPORT PART 3 · U3 — THE FREE-COLUMN TEXT LAW ─────────────────────────
 * One measured wrapper: text wraps into the column LEFT of the host zone.
 * The report's law: "text wraps into [margin, 0.74W] and the clamp respects
 * the host cone, not just the frame edge". `rightFrac` lets a caller pin the
 * column to its own certified host cone (bigText's reaction close-up lives
 * at x=1390 — its cone starts at 0.604W, so bigText passes COL_R/W instead
 * of the default 0.74 band that serves the 0.78W+ companion hosts).
 * Used by bigText's support line, commentPrompt's bubbles and ownerWorker's
 * panel lines — the three convicted sites (P2-05, P2-07, P2-11).
 */
export const HOST_ZONE_LEFT = 0.74; // of W — the companion host's body cone starts here

export function wrapFreeColumn(
  ctx: CanvasRenderingContext2D,
  text: string,
  colX: number,
  W: number,
  size: number,
  weight: 300 | 400 | 600 | 700 = 400,
  gutter = 60,
  rightFrac: number = HOST_ZONE_LEFT,
  font: string = FONT_UI
): string[] {
  setFont(ctx, size, weight, font);
  const maxW = Math.max(200, W * rightFrac - gutter - colX);
  return wrapWordsIn(ctx, text, maxW, size, weight, font);
}

/** Local measured word-wrap (the charts.wrapText semantics without the
 *  module cycle — theme must not import charts). */
function wrapWordsIn(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  size: number,
  weight: 300 | 400 | 600 | 700,
  font: string
): string[] {
  setFont(ctx, size, weight, font);
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * ── REPORT PART 3 · U6 — CHIP LABELS NEVER DROP A WORD SILENTLY ───────────
 * Two measured rows; a third row's words are cut by a DESIGNED ellipsis on
 * the second row (the film's caption doctrine: a cut announces itself) —
 * never the silent slice() drop the audit convicted (P2-17).
 */
export function chipLabelFit(
  ctx: CanvasRenderingContext2D,
  label: string,
  maxW: number,
  size = 34,
  weight: 300 | 400 | 600 | 700 = 600,
  /** U8/F-10 (report Part 3): wrap-row budget before the ellipsis — the
   *  stat chips pass 3 so evidence labels ship COMPLETE (no mid-fact cut). */
  maxRows = 2
): string[] {
  setFont(ctx, size, weight);
  const rows = wrapWordsIn(ctx, label, maxW, size, weight, FONT_UI);
  if (rows.length <= maxRows) return rows;
  // U-3 (F-04): word-boundary tail — never slice inside a word
  let s = rows[maxRows - 1];
  const words2 = s.split(' ');
  s = '';
  for (const w of words2) {
    const test = s ? s + ' ' + w : w;
    if (ctx.measureText(test + '…').width > maxW) break;
    s = test;
  }
  return [...rows.slice(0, maxRows - 1), s ? s + '…' : '…'];
}

/**
 * ── REPORT PART 3 · U16 — THE SIGNATURE HOST AT FEED SCALE ────────────────
 * Face-scale lift for every finance host: 1.0 at hero rigs (already
 * readable), rising to 1.18 at the small staging band — so the glasses and
 * eyes read at the 320px phone gate (P2-25). The rig already supports
 * faceScale; the side hosts never passed it.
 */
export function feedFaceScale(scale: number): number {
  return scale >= 2.0 ? 1.0 : Math.min(1.18, 1.0 + Math.max(0, 1.8 - scale) * 0.20);
}

/** Measures a chip's width without drawing. */
export function chipWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  opts: { size?: number; padX?: number; iconDot?: boolean } = {}
): number {
  const { size = 28, padX = 22, iconDot } = opts;
  setFont(ctx, size, 600);
  return ctx.measureText(text).width + padX * 2 + (iconDot ? size * 0.9 + 10 : 0);
}

// ── R2 (report Part 3) — THE PLATE-FIT LAW ───────────────────────────────────
// F3's class: strings left a plate SILENTLY (fillText maxWidth squeeze,
// slice() drops, edge clips). One measured helper every chip/label/collapsed
// card routes through: fit at the requested size → shrink to the floor →
// hard-wrap to 2 rows → and only then a DESIGNED ellipsis on row 2. A cut
// announces itself; nothing ever leaves the plate without one.
export function plateFit(
  ctx: CanvasRenderingContext2D, text: string, maxW: number,
  size: number, floor = LABEL_FLOOR, weight: 300 | 400 | 600 | 700 = 600,
  /** U8 (report Part 3 — FEED-SCALE BODY FLOORS): wrap-row budget before
   *  the designed ellipsis. Default 2 keeps every existing caller's
   *  geometry; the case-file tags pass 3 — the report's own prescription:
   *  a chip WRAPS instead of truncating ("SEC FILING" must survive). */
  maxRows = 2
): { rows: string[]; size: number; truncated: boolean } {
  setFont(ctx, size, weight);
  if (ctx.measureText(text).width <= maxW) return { rows: [text], size, truncated: false };
  let s = size;
  while (s > floor && ctx.measureText(text).width > maxW) { s -= 2; setFont(ctx, s, weight); }
  if (ctx.measureText(text).width <= maxW) return { rows: [text], size: s, truncated: false };
  // hard wrap to maxRows rows; only then a designed ellipsis on the last row
  const words = text.split(' ');
  const rowsAcc: string[] = [''];
  for (const w of words) {
    const rI = rowsAcc.length - 1;
    const test = rowsAcc[rI] ? rowsAcc[rI] + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && rowsAcc[rI]) {
      if (rowsAcc.length >= maxRows) {
        // still too long: ellipsize on the last row (word-boundary law)
        setFont(ctx, s, weight);
        const words2 = rowsAcc[rI].split(' ');
        let t2 = '';
        for (const w of words2) {
          const test2 = t2 ? t2 + ' ' + w : w;
          if (ctx.measureText(test2 + '…').width > maxW) break;
          t2 = test2;
        }
        if (!t2) {
          const words0 = rowsAcc[0].split(' ');
          let t0 = '';
          for (const w of words0) {
            const test0 = t0 ? t0 + ' ' + w : w;
            if (ctx.measureText(test0 + '…').width > maxW) break;
            t0 = test0;
          }
          return { rows: [t0 ? t0 + '…' : '…'], size: s, truncated: true };
        }
        rowsAcc[rI] = t2 + '…';
        return { rows: rowsAcc.slice(), size: s, truncated: true };
      }
      rowsAcc.push(w);
    } else { rowsAcc[rI] = test; }
  }
  return { rows: rowsAcc.filter(Boolean), size: s, truncated: false };
}

// ── U-2 (VISUAL QUALITY JUDGMENT F-02 — THE TEXT-OVER-FIGURE LAW) ────────────
// A scene that must stage display type in a band a figure occupies calls
// this AFTER the host draw: the headline block is RESTAMPED over the
// figure, so words can never sit under a hand, rod or head. Deterministic
// (same z-order every frame), zero reflow. Pass the text block's rect and
// a redraw closure; when the rect intersects any registered figure
// envelope (head/torso band or the U-2 hand envelopes), redraw() fires.
export function textOverFigure(
  redraw: () => void,
  textRect: { x: number; y: number; w: number; h: number }
): void {
  const figs = guardFigureBands();
  const hits = figs.some((f) =>
    !(textRect.x + textRect.w < f.x || f.x + f.w < textRect.x ||
      textRect.y + textRect.h < f.y || f.y + f.h < textRect.y));
  if (hits) redraw();
}

// ── R1 (report Part 3) — THE INNER-TARGET LAW ────────────────────────────────
// A "present" gesture parks BESIDE content, never ON it: every pointAt /
// contact target clamps to the card's INNER box plus a 56px pad, so the
// fingertip terminates in the clear channel beside the thing it names.
export function innerTarget(
  r: { x: number; y: number; w: number; h: number }, side: 'left' | 'right', pad = 56
): { x: number; y: number; w: number; h: number } {
  return side === 'left'
    ? { x: r.x - pad, y: r.y + r.h * 0.25, w: 10, h: r.h * 0.5 }
    : { x: r.x + r.w + pad, y: r.y + r.h * 0.25, w: 10, h: r.h * 0.5 };
}

// ── R6 (report Part 3) — THE STAGING LAW ─────────────────────────────────────
// The figure never shares a rect with content: a scene that needs the host
// beside a card asks the LAW for the anchor x (a full drawn body + margin
// clear of the rect on the named side), instead of eyeballing per scene.
export function standClear(
  rect: { x: number; y: number; w: number; h: number }, side: 'l' | 'r', bodyW = 190, margin = 40
): number {
  return side === 'l' ? rect.x - bodyW - margin : rect.x + rect.w + bodyW + margin;
}

// ── U-16 (100-JUDGE VISUAL AUDIT — RETIRE THE WHITE PILL KICKER) ─────────────
// B-09 evidence: "gold text on a white pill measures roughly 2:1 — it washes
// out at feed scale exactly on the film's payoff frame". The white pill
// kicker class is RETIRED: every kicker/context chip in the film draws
// through this ONE navy-glass plate — the vault card tone at 0.82, a brass
// hairline edge (STROKE.hairline — the ink law), goldInk text (AA on the
// navy glass). Returns the chip width like chip() so layouts can centre it.
export function kickerChip(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: { size?: number; padX?: number; alpha?: number; center?: boolean } = {}
): number {
  const { size = LABEL_FLOOR, padX = 30, alpha = 1, center = false } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  setFont(ctx, size, 700);
  const tw = ctx.measureText(text).width;
  const w = tw + padX * 2;
  const h = size + 26;
  const cx = center ? x - w / 2 : x;
  // the one-light shadow joins the house rule (−5, +7), vault black
  ctx.fillStyle = rgba(PALETTE.shadow, 0.4);
  roundRect(ctx, cx - 5, y + 7, w, h, h / 2);
  ctx.fill();
  // the navy-glass body — the SAME glass the cards use, one stop darker
  ctx.fillStyle = 'rgba(7, 14, 30, 0.82)';
  roundRect(ctx, cx, y, w, h, h / 2);
  ctx.fill();
  // the brass hairline edge (the ink law's hairline weight)
  ctx.lineWidth = STROKE.hairline;
  ctx.strokeStyle = rgba(PALETTE.gold, 0.65);
  roundRect(ctx, cx, y, w, h, h / 2);
  ctx.stroke();
  // gold text — goldInk clears AA on the navy glass (the B-09 contrast fix)
  ctx.fillStyle = PALETTE.goldInk;
  ctx.textAlign = 'left';
  ctx.fillText(text, cx + padX, y + h / 2 + size * 0.36);
  registerRect(`kickerChip:${text.slice(0, 16)}`, cx, y, w, h);
  ctx.restore();
  return w;
}

// ── 100-JUDGE PANEL / Phase 4 item 4.3 — THE VALUE-PLANE SYSTEM ─────────────
// D-15: "Value-plane sameness — same cream card + pill grammar in 17/18
// sampled frames; chapters change hue, not plane." The fix: the film's
// value moments rotate between THREE materials, keyed deterministically to
// the chapter so consecutive value chapters alternate:
//   'card' — the house cream card (the existing grammar, kept);
//   'room' — a full-bleed tone slab in the chapter cards' own material
//            (soft tone at 1.0, gold rule, no shadow — architecture, not
//            furniture);
//   'desk' — no plate at all: the value set directly on the room
//            background over one horizontal ink rule (ledger style).
// Geometry NEVER changes across planes — same x/y/w/h — so every layout
// certification the card grammar earned carries over; only the material
// rotates. Scrub-safe: pure functions of their arguments.

export type ValuePlane = 'card' | 'room' | 'desk';

/** The chapter-keyed plane rotation: card → room → desk → card … Consecutive
 *  chapters that carry values now sit on different materials (the audit's
 *  own alternation ask), and the read dies that "by frame 14 the eye stops
 *  registering new information". */
export function valuePlaneFor(chapterIdx: number): ValuePlane {
  const rot: ValuePlane[] = ['card', 'room', 'desk'];
  return rot[((chapterIdx % 3) + 3) % 3];
}

/** The ROOM plane's field color — the chapter-card tone ONE register down:
 *  a dark navy field mixed toward the room's accent so data rooms read as
 *  steel-blue, gold rooms as navy-brass. Ink numerals on it hold ≈7:1. */
export function roomFill(tone: string): string {
  const tn = TONE(tone);
  return tone === 'gold'
    ? mixHex(PALETTE.goldWash, PALETTE.goldDeep, 0.34)
    : mixHex(tn.soft, tn.main, 0.30);
}

/** The ROOM plane slab — the chapter cards' material at value-block size:
 *  a full tone field DEEPENED to the room register (see roomFill),
 *  ARCHITECTURALLY SHARP (3px corner — the chapter card's fillRect
 *  genealogy; a floating card's 22-34px rounding is the other material's
 *  signature), flat (no layered shadow), with the gold rule at the caller's
 *  accent slot. Numerals on a room slab ride INK. Drawn in scene space. */
export function toneRoom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tone: string,
  opts: { ruleX?: number; ruleY?: number; ruleW?: number; ruleH?: number; grow?: number; alpha?: number;
          heroMaterial?: boolean } = {}
): void {
  const { ruleX = x + 34, ruleY = y + 26, ruleW = 64, ruleH = 8, grow = 1, alpha = 1,
          heroMaterial = false } = opts;
  registerRect(`toneRoom@${Math.round(x)},${Math.round(y)}`, x, y, w, h);
  ctx.save();
  ctx.globalAlpha = alpha;
  // B16 (Visual Quality Audit — THE MONEY-SHOT RENDERS AS A BROKEN SLAB):
  // the room material's flat/sharp/shadow-less read is the chapter card's
  // own full-bleed language — at HERO-CARD scale the same fill read as a
  // featureless mustard placeholder ("a viewer screenshotting the frame
  // would post it as a rendering bug"). The hero material keeps the room
  // register but gains the film's card craft: the one-light shadow
  // (lower-left, like every card), a drawn ink hairline edge, and a
  // draftsmanlike 10px corner instead of the 3px artifact.
  if (heroMaterial) {
    ctx.fillStyle = rgba(PALETTE.shadow, 0.55);
    roundRect(ctx, x - 6, y + 12, w, h, 10);
    ctx.fill();
  }
  ctx.fillStyle = roomFill(tone);
  roundRect(ctx, x, y, w, h, heroMaterial ? 10 : 3);
  ctx.fill();
  if (heroMaterial) {
    ctx.strokeStyle = rgba(PALETTE.cardBorder, 0.8);
    ctx.lineWidth = 2.5;
    roundRect(ctx, x, y, w, h, 10);
    ctx.stroke();
  }
  // the brass rule rides goldDisplay on the deep field (goldInk washes on it)
  ctx.fillStyle = tone === 'gold' ? PALETTE.goldDisplay : PALETTE.gold;
  if (grow > 0) roundRect(ctx, ruleX, ruleY, Math.max(2, ruleW * grow), ruleH, ruleH / 2);
  ctx.fill();
  ctx.restore();
}

/** The DESK plane rule — one horizontal ink hairline the value sits on,
 *  ledger-style. `grow` drives the draw-on. Registered so the guard sees
 *  the line as content. */
export function deskRule(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  grow = 1,
  alpha = 1
): void {
  if (grow <= 0) return;
  registerRect(`deskRule@${Math.round(x)},${Math.round(y)}`, x, y, Math.max(2, w * grow), 4);
  // P0 follow-up: the desk rule IS the stage line — every host and axis
  // walker stands on/behind it by design (the film's staging grammar).
  // Declaring it here makes the figure-vs-deskline graze a declared
  // contact everywhere, instead of a per-scene exemption list.
  declareHostContact(`deskRule@${Math.round(x)},${Math.round(y)}`);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = rgba(PALETTE.ink, 0.62);
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w * grow, y);
  ctx.stroke();
  ctx.restore();
}

/** Soft radial glow blob. */
export function glowBlob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number
): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(0.6, rgba(color, alpha * 0.35));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** PHASE-2 (report §11 Phase 2): linear hex lerp — the chapter wash mixes
 *  the soft room tone toward its vivid accent. a/b are #RRGGBB, t 0..1. */
export function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (sa: number, sb: number) => Math.round(sa + (sb - sa) * t);
  const r = ch((pa >> 16) & 255, (pb >> 16) & 255);
  const g = ch((pa >> 8) & 255, (pb >> 8) & 255);
  const bl = ch(pa & 255, pb & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

/** v10 (panel COLOR-2) — the editorial SCENE PLATE: a full-width, barely-
 *  tinted rounded plate that data scenes sit on. The v8 frames floated white
 *  cards on raw white — measured 72–93% near-white per frame, which the
 *  panel read as "a spreadsheet on a lightbox". A soft tone wash (upSoft /
 *  goldWash at ~55% on white) behind the whole scene gives charts a ROOM to
 *  live in; white cards then pop forward instead of dissolving. Drawn right
 *  after paintBg, before the bokeh (motes float over the plate = depth).
 *  Never registered with the guard — it is background, not reading content.
 *
 *  PHASE-2 (report §11 Phase 2 — BRING BACK THE COLOR):
 *  1. The multiply plate strength is CUT from ~0.48 to 0.30 (0.95 × 0.32):
 *     the rooms lighten one step and stop drying into fog.
 *  2. The chapter wash now ROUTES THROUGH THE VIVID ACCENTS the palette
 *     already defines — each room tone mixes 17% toward its vivid accent
 *     (up #0B6E63 teal / down #C2542E coral / gold #C9A227) so the plate
 *     carries the chapter's hue at a perceptible chroma instead of grey-sage.
 *  3. The acceptance bar is MEASURED per frame by the panel's pixel_audit
 *     script: saturation ≥ 0.12 on every host and data frame while mean
 *     luminance stays inside 180-215. */
export function scenePlate(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  tone: 'up' | 'down' | 'gold' | 'neutral' = 'neutral',
  // VAULT NOIR: the plate STRENGTH is how far the room lifts off the canvas.
  strength = 0.95,
  // the chapter family key from chapterFamily() — per-family owned
  // architecture, exactly as the audit prescribed for the previous film.
  family: string | null = null,
  // statement beats (bigText / stampCard / quoteCard) pass { furniture:
  // false } for a clean stage — plate, wash, floor band and family rails
  // stay; only the window/console props skip.
  // D10: the chapter's OWNED architectural register — a hairline room
  // signature (vault arc / perspective floor / ledger shelf / ...) drawn
  // behind the content so no two chapters share one room read.
  opts: { furniture?: boolean; arch?: ChapterArch } = {}
): void {
  // VAULT NOIR ROOMS: the plate composites SOURCE-OVER at low alpha — on a
  // dark canvas a multiply plate would crush the room to black. Each tone
  // mixes its own accent into a navy field: steel-blue ('up'), bruised
  // coral ('down'), navy-brass ('gold'), and a whisper for 'neutral'.
  // R2-FLAW-F8 (the report's R9 — THE PALETTE LOCK): the rooms drifted
  // between midnight-navy, mauve-plum and gray-slate — multiple shows, not
  // one film. Every wash is now clamped to the NAVY family: the field is
  // the navy base lerped ≤ 10% toward the chapter's accent, and the top
  // vivid wash is cut to ≤ 6% — hue drift stays inside ±6° of the base at
  // every tone, so brass stays brass at feed scale.
  const roomTint = (accent: string, k = 0.10) => hexLerp(PALETTE.bgBottom, accent, k);
  const softBase =
    tone === 'up' ? roomTint(PALETTE.up)
    : tone === 'down' ? roomTint(PALETTE.down)
    : tone === 'gold' ? roomTint(PALETTE.gold)
    : '#182C55';
  const soft = softBase;
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = rgba(soft, Math.min(0.55, strength * 0.34));
  ctx.fillRect(-96, -96, W + 192, H + 192);
  // THE VIVID WASH — on the dark canvas the accent wash ADDS light: the
  // chapter's vivid accent glows at the top of the room and fades by the
  // floor line, so a chapter change reads as a lighting change, not a tint.
  // R2-FLAW-F8: the wash strengths clamp to the ≤ 12%-saturation-delta law
  // (was 0.10/0.075/0.13 — the mauve rooms desaturated the brass).
  const vividUp = PALETTE.upVivid;
  const vividWash =
    tone === 'down' ? rgba(PALETTE.downVivid, 0.05 * (strength / 0.95))
    : tone === 'gold' ? rgba(PALETTE.goldDisplay, 0.04 * (strength / 0.95))
    : rgba(vividUp, 0.06 * (strength / 0.95));
  const washGrad = ctx.createLinearGradient(0, 0, 0, H);
  washGrad.addColorStop(0, vividWash);
  washGrad.addColorStop(0.62, rgba('#000000', 0));
  ctx.fillStyle = washGrad;
  ctx.fillRect(-96, -96, W + 192, H + 192);
  // THE FLOOR BAND — the ground drops BELOW the canvas tone: a deep
  // vault-black ramp under the presenter's ground line (host ground ≈
  // 0.64·H). The room gains mass and the figures stand IN the night.
  {
    const bandTop = H * 0.655;
    const fg = ctx.createLinearGradient(0, bandTop, 0, H);
    fg.addColorStop(0, rgba(PALETTE.shadow, 0));
    fg.addColorStop(0.45, rgba(PALETTE.shadow, 0.34));
    fg.addColorStop(1, rgba(PALETTE.shadow, 0.52));
    ctx.fillStyle = fg;
    ctx.fillRect(0, bandTop, W, H - bandTop);
  }
  // D10: the chapter's owned architectural register — one hairline room
  // signature behind every content rect (the room changes with the story).
  if (opts.arch) drawChapterArch(ctx, W, H, opts.arch);
  // ── OWNED ENVIRONMENT LANGUAGE (dark register) ──────────────────────────
  // studio rooms ('up' / 'down'): the TERMINAL PANE top-right — a glowing
  //   glass window with a price rail (the room's light source, upper right,
  //   the same side every rim light falls) + a steel CONSOLE EDGE below;
  // data rooms ('gold'): the DATA SHELF top-left — brass bracket lines with
  //   glowing ledger spines + the FLOOR GRID (perspective hairlines);
  // neutral statement rooms: the window light only — typography keeps a
  //   clean stage.
  if (H > W) {
    // portrait rooms are architecture-free (same rule as the previous film)
  } else if (opts.furniture !== false) {
  {
    ctx.lineCap = 'round';
    // REVIEW PASS QC-2 — THE PANE/TAB CLIP: caseFiles' three dossier tabs
    // own the 170-254 band across the full width; the terminal pane
    // (x 1488-1651, y 108-324) sat behind the CASE 3 tab and its edges
    // read as a broken red shard. The room light yields to the tabs.
    if ((tone === 'up' || tone === 'down') && opts.arch !== 'cases') {
      // THE TERMINAL PANE — top-right: a glowing glass window with a live
      // price rail; the room's light source.
      // F-24 (report Part 2 — RIGHT-EDGE FURNITURE): the pane's right edge
      // clamps inside the certified camera envelope (drift 52px + the punch
      // band) so the LIVE TAPE class can never crop mid-glyph at the frame
      // edge under any certified camera state.
      const wx = Math.min(W * 0.775, W - 84 - W * 0.085), wy = H * 0.10, ww = W * 0.085, wh = H * 0.20;
      ctx.save();
      const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      wg.addColorStop(0, rgba(tone === 'down' ? PALETTE.down : PALETTE.up, 0.30));
      wg.addColorStop(1, rgba(tone === 'down' ? PALETTE.down : PALETTE.up, 0.10));
      ctx.fillStyle = wg;
      roundRect(ctx, wx, wy, ww, wh, 10);
      ctx.fill();
      ctx.strokeStyle = rgba('#9FC0E8', 0.42);
      ctx.lineWidth = 3;
      roundRect(ctx, wx, wy, ww, wh, 10);
      ctx.stroke();
      ctx.strokeStyle = rgba('#9FC0E8', 0.26);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(wx + ww / 2, wy);
      ctx.lineTo(wx + ww / 2, wy + wh);
      ctx.moveTo(wx, wy + wh / 2);
      ctx.lineTo(wx + ww, wy + wh / 2);
      ctx.stroke();
      // ── 100-JUDGE VISUAL AUDIT (defect D-02 — THE GHOST CARD ROTATION):
      // the pane's inner read used to be ONE stamped tape (two glowing
      // bars) on every 'up'/'down' scene — the audit's "two floating ghost
      // chart-cards appear in more than 15 of the 21 host beats". The pane
      // now rotates through THREE reads keyed by the chapter architecture
      // (a deterministic, chapter-stable key):
      //   0 — the live tape bars      1 — a rising spark line
      //   2 — three ledger rows
      // Same room light source, three different windows.
      const PANE_V: Record<string, number> = {
        vault: 0, grid: 1, ledger: 2, pit: 0, cases: 1, ticker: 2, bull: 0, checklist: 1, ring: 2,
      };
      const paneV = PANE_V[String(opts.arch ?? 'vault')] ?? 0;
      // U12 (review Part 2 A4 — THE FURNITURE DIET): an unlabeled chart is
      // the single most recognizable AI-filler tell — premium viewers have
      // seen thousands of template videos. The pane's three reads now
      // carry their OWN word (the room's light stays abstract, the read
      // stops implying data it does not show). Rule: a chart ships with a
      // name or it does not ship.
      const PANE_LBL: Record<number, string> = { 0: 'LIVE TAPE', 1: 'NET ASSETS', 2: 'REDEMPTIONS' };
      if (paneV === 0) {
        // the live tape under the pane — two glowing bars
        ctx.fillStyle = rgba(tone === 'down' ? PALETTE.downVivid : PALETTE.upVivid, 0.55);
        roundRect(ctx, wx + ww * 0.14, wy + wh * 0.24, ww * 0.5, 6, 3);
        ctx.fill();
        roundRect(ctx, wx + ww * 0.14, wy + wh * 0.40, ww * 0.68, 6, 3);
        ctx.fill();
      } else if (paneV === 1) {
        // the spark line — the window tracks a rising series
        ctx.strokeStyle = rgba(tone === 'down' ? PALETTE.downVivid : PALETTE.upVivid, 0.62);
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(wx + ww * 0.14, wy + wh * 0.66);
        ctx.lineTo(wx + ww * 0.36, wy + wh * 0.48);
        ctx.lineTo(wx + ww * 0.52, wy + wh * 0.58);
        ctx.lineTo(wx + ww * 0.86, wy + wh * 0.22);
        ctx.stroke();
      } else {
        // the ledger rows — the window reads a statement
        ctx.fillStyle = rgba('#9FC0E8', 0.38);
        roundRect(ctx, wx + ww * 0.14, wy + wh * 0.24, ww * 0.62, 6, 3);
        ctx.fill();
        roundRect(ctx, wx + ww * 0.14, wy + wh * 0.42, ww * 0.44, 6, 3);
        ctx.fill();
        roundRect(ctx, wx + ww * 0.14, wy + wh * 0.60, ww * 0.56, 6, 3);
        ctx.fill();
      }
      // the pane's own word — small caps at the pane's light register
      setFont(ctx, 22, 700);
      ctx.textAlign = 'center';
      ctx.fillStyle = rgba('#9FC0E8', 0.5);
      ctx.fillText(PANE_LBL[paneV] ?? 'LIVE TAPE', wx + ww / 2, wy + wh - 14);
      ctx.textAlign = 'left';
      ctx.restore();
      // THE CONSOLE EDGE — a steel hairline + leg tick, bottom-right
      const dy2 = H * 0.905;
      ctx.save();
      ctx.fillStyle = rgba('#8FB4E4', 0.10);
      roundRect(ctx, W * 0.60, dy2 - 10, W * 0.37, 12, 6);
      ctx.fill();
      ctx.strokeStyle = rgba('#9FC0E8', 0.30);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(W * 0.60, dy2);
      ctx.lineTo(W * 0.97, dy2);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(W * 0.855, dy2);
      ctx.lineTo(W * 0.855, dy2 + H * 0.045);
      ctx.stroke();
      ctx.restore();
    } else if (tone === 'gold') {
      // THE DATA SHELF — top-left: brass lines with five glowing ledger
      // spines (the vault's record wall).
      // F-13 (VISUAL QUALITY JUDGMENT): the shelf sat UNDER the fixed
      // watermark band (x 40-282, y 30-76) — the ledger spines rose INTO
      // the channel mark (the coin-stacks-over-watermark collision on the
      // statCards frames). The shelf shifts right of the mark's drawn ink
      // (x ≥ 412) and registers as fixed furniture so the guard can
      // arbitrate the band forever.
      const sy1 = H * 0.075, sy2 = H * 0.145, sx0 = W * 0.215, sx1 = W * 0.335;
      // C4 (this pass — THE SHELF REGISTRY RIDES THE CAMERA): the shelf
      // paints INSIDE the frame's camera transform, but its band registered
      // RAW design px (registerFixed never transforms) — under the
      // certified camera (1.06 + truck) the phantom band drifted ~30px and
      // the guard convicted the chart scene titles against it
      // (sceneTitle/fitText ⇄ room:dataShelf, 6 violations at 160-165s /
      // 434-440s). The registered band now applies the frame's exact
      // camera — the same math the guard applies to camera-riding content.
      {
        const cam0 = guardCamera();
        const rx = sx0 - 10, ry = sy1 - 40, rw = sx1 - sx0 + 20, rh = sy2 - sy1 + 56;
        const shelf = cam0
          ? { x: (rx - 960) * cam0.scale + 960 + cam0.dx, y: (ry - 540) * cam0.scale + 540 + cam0.dy,
              w: rw * cam0.scale, h: rh * cam0.scale }
          : { x: rx, y: ry, w: rw, h: rh };
        registerFixed('room:dataShelf', shelf.x, shelf.y, shelf.w, shelf.h);
      }
      ctx.save();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.42);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(sx0, sy1); ctx.lineTo(sx1, sy1);
      ctx.moveTo(sx0, sy2); ctx.lineTo(sx1, sy2);
      ctx.stroke();
      const heights = [34, 26, 30, 22, 28];
      const widths = [10, 8, 11, 8, 9];
      heights.forEach((bh, i) => {
        const bx = sx0 + 14 + i * (sx1 - sx0 - 40) / 5;
        ctx.fillStyle = rgba('#8FB4E4', 0.16);
        ctx.fillRect(bx, sy1 - bh, widths[i], bh);
        ctx.fillStyle = rgba(PALETTE.goldDisplay, 0.5);
        ctx.fillRect(bx + 1, sy1 - bh + 5, widths[i] - 2, 4);
      });
      // the shelf brackets
      ctx.strokeStyle = rgba(PALETTE.gold, 0.40);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx0 + 4, sy1); ctx.lineTo(sx0 + 4, sy1 + 8);
      ctx.moveTo(sx1 - 4, sy1); ctx.lineTo(sx1 - 4, sy1 + 8);
      ctx.stroke();
      ctx.restore();
      // THE LAMP GLOW — the shelf lamp's brass pool
      glowBlob(ctx, W * 0.105, H * 0.11, W * 0.09, PALETTE.gold, 0.34);
      // THE FLOOR MATERIAL — sparse perspective hairlines over the floor band
      ctx.save();
      ctx.strokeStyle = rgba('#9FC0E8', 0.10);
      ctx.lineWidth = 3;
      for (let i = 0; i < 14; i++) {
        const px2 = ((i * 173) % W);
        const py2 = H * 0.70 + ((i * 97) % Math.round(H * 0.24));
        ctx.beginPath();
        ctx.moveTo(px2 - 26, py2);
        ctx.lineTo(px2 + 26, py2);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // neutral statement rooms — the window light only (clean stage)
      glowBlob(ctx, W * 0.885, H * 0.155, W * 0.11, PALETTE.gold, 0.26);
    }
  }
  }
  setRoomFamily(family ?? null);
  ctx.restore();
}

/** B9 RE-SPEC (Visual Quality Audit §3.2 — FURNITURE COLLISIONS): the
 *  chapter room-rail used to draw INSIDE scenePlate — under the camera
 *  transform. A camera-riding rail can never hold a fixed relationship to
 *  the FIXED watermark: at the raised register (scale ~1.15 about the frame
 *  centre) the odds board's percent chips rode ~55px above their design row
 *  and CLIPPED off the top frame edge; at the lowered drift they slid down
 *  INTO the watermark band — the audit's "watermark collides with the
 *  stat-chip row" on the majority of mint-room frames. Room architecture is
 *  FIXED furniture: the rail now draws in screen space from the director
 *  (before captions/watermark) at the same design band — x >= 0.17W keeps
 *  it horizontally clear of the channel lockup, the fixed y makes the
 *  relationship to every fixed element permanent, and the band registers
 *  with the guard as fixed furniture.
 *  Called by the director AFTER the scene, BEFORE the captions/watermark. */
export function drawRoomRail(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  family: string,
  channelName?: string
): void {
  ctx.save();
  ctx.lineCap = 'round';
  // B9 RE-SPEC (the measured fix): the rail's left anchors were designed at
  // W*0.17 = 326 — but the shipped watermark's text run ('THE DATA DESK' at
  // the TYPE_FLOOR face from x=82) measures ≈392px wide and ends at x≈474:
  // the first chip sat 148px INSIDE the lockup's text. The rail now
  // MEASURES the watermark's own glyph run (same face, same caps) and
  // remaps its whole anchor span into [textEnd + 30, W - 56] with a
  // horizontal squeeze (≤9% at the shipped name — invisible on whisper-
  // alpha furniture). The relationship to the fixed watermark is now
  // permanent for ANY channel name.
  let startX = W * 0.17;
  if (channelName) {
    ctx.font = '600 ' + TYPE_FLOOR + 'px Inter, sans-serif';
    startX = Math.min(W * 0.62, Math.max(startX, 82 + ctx.measureText(channelName.toUpperCase()).width + 30));
  }
  const span0 = W * 0.94 - W * 0.17;
  const span1 = W - 56 - startX;
  ctx.translate(startX - W * 0.17, 0);
  ctx.scale(span1 / span0, 1);
  const fy = 34; // the rail's FIXED centreline (screen space, 1080 grid)

    if (family === 'market') {
      // THE TICKER RAIL — the market room's architecture: an ink tape line
      // with a LIVE dot. R2-FLAW-F17 (the report's R12): the numeric tape
      // chips (+18%/+20%/−7%/+11%) were sub-perceptual decoration at feed
      // scale and shipped on only ONE room family — furniture inconsistency
      // AND a floor violation in one. The tape keeps its line + live dot
      // (the room's own light), the fake numbers retire.
      ctx.strokeStyle = rgba(PALETTE.ink, 0.36);
      ctx.lineWidth = 4;
      ctx.beginPath();
      // P0 defect sweep (watermark-vs-chip): the baseline rule started at
      // W*0.06 — running UNDER the channel lockup's glyphs (the chips were
      // moved clear earlier; the rule was not). It now starts AT the rail's
      // own first-chip column, so the lockup owns its corner untouched.
      ctx.moveTo(W * 0.17, fy + 16);
      ctx.lineTo(W * 0.94, fy + 16);
      ctx.stroke();
      // the LIVE dot — the tape is alive
      ctx.fillStyle = rgba(PALETTE.down, 0.55);
      ctx.beginPath();
      ctx.arc(W * 0.905, fy + 16, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (family === 'charts') {
      // THE PEGBOARD STRIP — the analyst's wall: a dotted peg row with two
      // hanging tools (ruler, pencil) silhouettes.
      ctx.fillStyle = rgba(PALETTE.ink, 0.30);
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(W * 0.175 + i * (W * 0.022), fy + 8, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // the ruler (a wide slat with tick marks) + the pencil (a tapered
      // stick), hanging from the pegs
      ctx.fillStyle = rgba(PALETTE.gold, 0.46);
      roundRect(ctx, W * 0.180, fy + 14, 150, 26, 5);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.ink, 0.38);
      ctx.lineWidth = 2.5;
      for (let i = 1; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(W * 0.180 + i * 24, fy + 14);
        ctx.lineTo(W * 0.180 + i * 24, fy + 22);
        ctx.stroke();
      }
      ctx.fillStyle = rgba(PALETTE.ink, 0.36);
      ctx.beginPath();
      ctx.moveTo(W * 0.360, fy + 16);
      ctx.lineTo(W * 0.360 + 118, fy + 16);
      ctx.lineTo(W * 0.360 + 130, fy + 27);
      ctx.lineTo(W * 0.360 + 118, fy + 38);
      ctx.lineTo(W * 0.360, fy + 38);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = rgba(PALETTE.gold, 0.52);
      ctx.beginPath();
      ctx.moveTo(W * 0.360 + 118, fy + 16);
      ctx.lineTo(W * 0.360 + 130, fy + 27);
      ctx.lineTo(W * 0.360 + 118, fy + 38);
      ctx.closePath();
      ctx.fill();
    } else if (family === 'survey') {
      // THE POLL RAIL — the survey room: four mini poll bars with tick
      // bases, the chapter's own data-shape as architecture.
      const polls: [number, number, string][] = [
        [0.17, 34, PALETTE.up], [0.28, 22, PALETTE.up],
        [0.39, 30, PALETTE.down], [0.50, 16, PALETTE.ink],
      ];
      polls.forEach(([fx, bh, col]) => {
        const bx = W * fx;
        ctx.fillStyle = rgba(col, 0.44);
        roundRect(ctx, bx, fy + 30 - bh, 26, bh, 5);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.ink, 0.32);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(bx - 6, fy + 30);
        ctx.lineTo(bx + 32, fy + 30);
        ctx.stroke();
      });
    } else if (family === 'machines') {
      // THE PIPE RAIL — the machine room's architecture: a pressure pipe
      // with a valve wheel and a capped end.
      ctx.strokeStyle = rgba(PALETTE.ink, 0.36);
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(W * 0.175, fy + 16);
      ctx.lineTo(W * 0.90, fy + 16);
      ctx.stroke();
      // the pipe's highlight line (the cylinder read)
      ctx.strokeStyle = rgba('#FFFFFF', 0.30);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(W * 0.175, fy + 12);
      ctx.lineTo(W * 0.90, fy + 12);
      ctx.stroke();
      // the valve wheel — a spoked gold wheel on a stem
      const vx = W * 0.30;
      ctx.strokeStyle = rgba(PALETTE.gold, 0.62);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(vx, fy - 6, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 3.5;
      for (const a of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
        ctx.beginPath();
        ctx.moveTo(vx - Math.cos(a) * 14, fy - 6 - Math.sin(a) * 14);
        ctx.lineTo(vx + Math.cos(a) * 14, fy - 6 + Math.sin(a) * 14);
        ctx.stroke();
      }
      // the capped end
      ctx.fillStyle = rgba(PALETTE.ink, 0.40);
      roundRect(ctx, W * 0.895, fy + 6, 14, 20, 4);
      ctx.fill();
    } else if (family === 'data') {
      // THE RACK RAIL — the data room: six mini rack cells with LED dots,
      // the datacenter's own motif echoed in the room's architecture.
      for (let i = 0; i < 6; i++) {
        const rx = W * 0.175 + i * (W * 0.046);
        ctx.fillStyle = rgba(PALETTE.ink, 0.34);
        roundRect(ctx, rx, fy - 6, 40, 46, 5);
        ctx.fill();
        ctx.fillStyle = rgba(PALETTE.up, 0.62);
        ctx.beginPath();
        ctx.arc(rx + 10, fy + 4, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(PALETTE.gold, 0.62);
        ctx.beginPath();
        ctx.arc(rx + 22, fy + 12, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.ink, 0.30);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(rx + 6, fy + 24);
        ctx.lineTo(rx + 34, fy + 24);
        ctx.moveTo(rx + 6, fy + 32);
        ctx.lineTo(rx + 34, fy + 32);
        ctx.stroke();
      }
    } else if (family === 'debt') {
      // THE COIN-STACK RAIL — the debt room: descending stacks of coin
      // blocks, the balance draining left to right.
      const stacks: [number, number][] = [[0.17, 5], [0.26, 4], [0.35, 3], [0.44, 2], [0.53, 1]];
      stacks.forEach(([fx, n]) => {
        const bx = W * fx;
        for (let k = 0; k < n; k++) {
          ctx.fillStyle = rgba(PALETTE.gold, 0.52);
          roundRect(ctx, bx, fy + 24 - k * 12, 44, 10, 4);
          ctx.fill();
          ctx.strokeStyle = rgba(PALETTE.ink, 0.34);
          ctx.lineWidth = 2;
          roundRect(ctx, bx, fy + 24 - k * 12, 44, 10, 4);
          ctx.stroke();
        }
      });
    } else if (family === 'odds') {
      // THE ODDS BOARD RAIL — the odds room: percent chips with direction
      // arrows, the bookmaker's board as architecture.
      // P7 type-floor + label law: the two decor chips read as debug/speed
      // badges ('x1.8' / '-3x') — they now carry the odds family's real
      // reading (quartile rank), at the 30px floor, plates measured to fit.
      const chips: [number, string, string][] = [
        [0.17, '1 IN 4', PALETTE.down], [0.34, '72 ODDS', PALETTE.ink],
        [0.52, 'TOP QUARTILE', PALETTE.up], [0.68, 'BOTTOM QUARTILE', PALETTE.down],
      ];
      chips.forEach(([fx, label, col]) => {
        ctx.font = '700 30px Inter, sans-serif';
        const cw = Math.max(140, ctx.measureText(label).width + 44);
        const tx = Math.min(W * fx, W - 60 - cw);
        ctx.fillStyle = rgba(col, 0.40);
        roundRect(ctx, tx, fy - 12, cw, 42, 10);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.ink, 0.36);
        ctx.lineWidth = 2.5;
        roundRect(ctx, tx, fy - 12, cw, 42, 10);
        ctx.stroke();
        ctx.fillStyle = rgba(PALETTE.ink, 0.62);
        ctx.textAlign = 'center';
        ctx.fillText(label, tx + cw / 2, fy + 16);
      });
    }

  // P0 defect sweep: the rail's guard envelope ran y 10..80 — 26px of air
  // BELOW its own ink (the chips ~16..56 and the rule at 50). The intro
  // dive's host bands graze that air at y≈68 and the sweep flagged a
  // designed camera move as a defect. The envelope now hugs the ink:
  // y 12..58 — anything crossing the rail's DRAWN band still flags.
  // P0 rule R1: the envelope hugs the ACTUAL drawn ink (startX carries
  // the lockup-clearance floor) — the stale W*0.17 anchor overlapped the
  // watermark's envelope in air.
  registerFixed('roomrail', Math.round(startX), 12, Math.max(120, Math.round(W * 0.94) - Math.round(startX)), 46);
  // families 'close' and 'end' keep the clean stage on purpose.
  ctx.restore();
}

/** The family the CURRENT frame's scenePlate drew with (null = clean
 *  stage). The director resets it before the scene and reads it after —
 *  the rail then draws ONCE, in fixed space, outside the camera. */
let roomFamily: string | null = null;
export function setRoomFamily(f: string | null): void { roomFamily = f; }
export function getRoomFamily(): string | null { return roomFamily; }

/** B15 (MINT MONOTONY): the chapter whose wash paintBg tints this frame.
 *  The director sets it beside chapterTone; scenes calling paintBg
 *  themselves inherit it. -1 = untinted (the pre-audit behaviour). */
let washChapter = -1;
export function setWashChapter(i: number): void { washChapter = i; }

// BP-2 (review Part 2 — THE PARALLAX LAW): the camera publishes its
// current state to the stage so the DEEP layers can move SLOWER than the
// content — a wall that shifts at 0.15×, floor lines at 0.5×, the desk
// edge at 0.88× — the differential that turns a zoom into a CAMERA.
// Set once per frame by the director's camera block (same pattern as
// setRoomFamily / setWashChapter). Scrub-safe: a pure snapshot.
let stageCam = { dx: 0, dy: 0, scale: 1 };
export function setStageCam(dx: number, dy: number, scale: number): void {
  stageCam = { dx, dy, scale };
}
export function stageCamState(): { dx: number; dy: number; scale: number } {
  return stageCam;
}

/** PHASE 4: the chapter index -> its room-architecture family. The film's
 *  nine chapters map to eight families; close/end keep the clean stage
 *  (their frames are full-bleed compositions that own the wall already). */
export function chapterFamily(chapterIdx: number): string | null {
  return ([
    'market',   // c1 — the market split
    'charts',   // c3 — the charts chapter
    'survey',   // c4 — the survey chapter
    'machines', // c5 — pump / gauge / the machine room
    'data',     // c6 — the datacenter / margins
    'debt',     // c7 — the debt / paradox chapter
    null,       // P6 ROOM RETIRE: the odds rail printed the previous film's stat chips (1 IN 4 / 72 ODDS / TOP-BOTTOM QUARTILE) — stale copy from another documentary; this chapter runs the clean stage
    null,       // c9 — takeaways / the close: clean stage
    null,       // c10 — the end screen: clean stage
  ] as (string | null)[])[chapterIdx] ?? null;
}

// ── D10 (STANDARD MARKET VISUAL REVIEW — ONE ARCHITECTURAL REGISTER PER
// CHAPTER): five of nine chapters shared one interchangeable room — the
// furniture kit (room rail, watermark lockup, glow corner, desk rule) was
// identical, so frames were interchangeable with the chapter number
// hidden. Every chapter now owns ONE architectural register: a hairline
// room signature drawn at whisper alpha behind the content. The room
// changes with the story; the eye feels "a new place" at every chapter
// without a single new prop.
export type ChapterArch =
  | 'vault' | 'grid' | 'ledger' | 'pit' | 'cases'
  | 'ticker' | 'bull' | 'checklist' | 'ring';

export function chapterArch(chapterIdx: number): ChapterArch {
  return ([
    'vault',     // ch1 — the number behind the vault door (arc)
    'grid',      // ch2 — the structural shift (perspective floor)
    'ledger',    // ch3 — the four contracts (shelf rules)
    'pit',       // ch4 — the trap mechanics (descending steps)
    'cases',     // ch5 — the case files (drawer slots)
    'ticker',    // ch6 — the price of the exit (ticker rail)
    'bull',      // ch7 — the bull case (rising arc)
    'checklist', // ch8 — the audit (checklist rail)
    'ring',      // ch9 — liquidity as a system (the ring motif)
  ] as ChapterArch[])[chapterIdx] ?? 'grid';
}

/** The chapter's owned architectural register — one hairline room
 *  signature, whisper alpha, behind every content rect by construction
 *  (drawn inside scenePlate's plate pass). Pure function of W/H/chapter. */
export function drawChapterArch(
  ctx: CanvasRenderingContext2D, W: number, H: number, arch: ChapterArch
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = rgba(PALETTE.gold, 0.13);
  ctx.lineWidth = 2.5;
  switch (arch) {
    case 'vault': {
      // the vault door — a giant arc segment hinged top-left
      ctx.beginPath();
      ctx.arc(-W * 0.06, H * 0.14, W * 0.30, -0.15, 1.35);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-W * 0.06, H * 0.14, W * 0.24, -0.1, 1.25);
      ctx.stroke();
      break;
    }
    case 'grid': {
      // the perspective floor — hairlines converging to a low vanishing point
      const vpx = W * 0.42, vpy = H * 0.86;
      for (const k of [-0.5, -0.25, 0, 0.25, 0.5, 0.8]) {
        ctx.beginPath();
        ctx.moveTo(W * (0.5 + k), H);
        ctx.lineTo(vpx + (W * (0.5 + k) - vpx) * 0.42, vpy - (H - vpy) * 0.42);
        ctx.stroke();
      }
      break;
    }
    case 'ledger': {
      // the contract shelf — three ruled lines with tick marks
      for (const k of [0.36, 0.52, 0.68]) {
        const y = H * k;
        ctx.beginPath();
        ctx.moveTo(W * 0.055, y);
        ctx.lineTo(W * 0.30, y);
        ctx.stroke();
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.moveTo(W * (0.08 + i * 0.045), y - 7);
          ctx.lineTo(W * (0.08 + i * 0.045), y + 7);
          ctx.stroke();
        }
      }
      break;
    }
    case 'pit': {
      // the descending steps — the trap's staircase, bottom-left
      let sx = W * 0.06, sy = H * 0.30;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + W * 0.075, sy);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sx + W * 0.075, sy);
        ctx.lineTo(sx + W * 0.075, sy + H * 0.055);
        ctx.stroke();
        sx += W * 0.075; sy += H * 0.055;
      }
      break;
    }
    case 'cases': {
      // the case drawers — three slot handles along the top rail
      for (const k of [0.42, 0.58, 0.74]) {
        const x = W * k;
        ctx.beginPath();
        ctx.moveTo(x - 42, H * 0.155);
        ctx.lineTo(x + 42, H * 0.155);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, H * 0.155, 7, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case 'ticker': {
      // the price rail — a ruled band with ticks, low-right
      const y = H * 0.80;
      ctx.beginPath();
      ctx.moveTo(W * 0.52, y);
      ctx.lineTo(W * 0.95, y);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const x = W * (0.54 + i * 0.033);
        ctx.beginPath();
        ctx.moveTo(x, y - 8);
        ctx.lineTo(x, y + (i % 3 === 0 ? 10 : 5));
        ctx.stroke();
      }
      break;
    }
    case 'bull': {
      // the rising arc — the bull diagonal, top-right
      ctx.beginPath();
      ctx.moveTo(W * 0.62, H * 0.62);
      ctx.quadraticCurveTo(W * 0.80, H * 0.44, W * 0.94, H * 0.18);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(W * 0.68, H * 0.70);
      ctx.quadraticCurveTo(W * 0.85, H * 0.55, W * 0.97, H * 0.32);
      ctx.stroke();
      break;
    }
    case 'checklist': {
      // the audit rail — eight tick slots down the left edge
      for (let i = 0; i < 8; i++) {
        const y = H * (0.30 + i * 0.058);
        ctx.beginPath();
        ctx.rect(W * 0.045, y, 16, 16);
        ctx.stroke();
      }
      break;
    }
    case 'ring': {
      // the liquidity system — the dashed ring motif, centered
      ctx.setLineDash([7, 11]);
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.46, Math.min(W, H) * 0.36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
  }
  ctx.restore();
}

/** Paints the standard scene background: pure white base + breathing wash.
 *  v8: the wash takes a chapter TONE (teal / coral / gold rotation) at a
 *  whisper 3% — a 20-minute film now travels through a color journey
 *  instead of one flat white, while never leaving the light register. */
export function paintBg(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t = 0,
  chapterTone: 'up' | 'down' | 'gold' | 'neutral' = 'neutral',
  /** PROGRAM D-4: the host's walk phase 0..1 while a walk owns the frame —
   *  passed straight to the stage world's desk pieces (the papers flutter
   *  under the stride). Undefined = the set stands still. */
  walkPhase?: number
): void {
  // VAULT NOIR CANVAS — a vertical navy gradient (never pure black: the
  // floor lifts toward a visible steel blue). Bled 96px past the canvas to
  // absorb the camera envelope, exactly as the previous film's base did.
  const base = ctx.createLinearGradient(0, -96, 0, H + 96);
  base.addColorStop(0, PALETTE.bgTop);
  base.addColorStop(0.72, mixHex(PALETTE.bgTop, PALETTE.bgBottom, 0.85));
  base.addColorStop(1, PALETTE.bgBottom);
  ctx.fillStyle = base;
  ctx.fillRect(-96, -96, W + 192, H + 192);
  const pulse = 0.5 + 0.5 * Math.sin(t / 6000);
  let wash =
    chapterTone === 'up' ? PALETTE.up
    : chapterTone === 'down' ? PALETTE.down
    : chapterTone === 'gold' ? PALETTE.gold
    : PALETTE.up;
  // THE CHAPTER LIGHT JOURNEY — each chapter breathes its own accent into
  // the vault: teal flows (market/data), coral friction (cases/trap),
  // brass resolution (conclusion/end). The pools ride the same 6s clock;
  // on the dark canvas a 0.16-0.24 glow reads like real set lighting.
  // PROGRAM B-4 (100-JUDGE VISUAL AUDIT — FREEZE THE WORLD COLOR): "Cap
  // the per-chapter wash at 3-4% and lock bgTop/bgBottom across all nine
  // chapters. The purple/maroon mid-film currently reads as a different
  // show inside the same upload; one navy world with accent shifts is the
  // premium read." The shipped 13-18% glows tinted whole chapters toward
  // maroon/teal; capped to the 3.0-4.0% band the nine chapters are ONE
  // navy world and the accents are a LIGHTING shift, not a re-skin.
  // bgTop/bgBottom were already locked (one PALETTE, no per-chapter
  // override) — the law's other half is satisfied by construction.
  const strength =
    chapterTone === 'neutral'
      ? 0.030
      : chapterTone === 'gold'
        ? 0.036
        : chapterTone === 'down'
          ? 0.032
          : 0.036;
  // ART-4 (review Part 2 — THE ACT KEY): the film re-lights BY ACT while
  // staying ONE navy world (the B4 freeze holds — bgTop/bgBottom locked,
  // the accent washes stay at their 3-4% band). The ONE key light's
  // level travels the story: setup ch1-2 full, the trap/cases acts ch4-5
  // drop ~8-12% (the weight lands), the data chapters breathe back, the
  // payoff act ch8-9 lifts warm — a lighting journey the viewer feels
  // instead of the 28-minute flat key. Deterministic per chapter.
  const ACT_KEY = [1.0, 1.05, 0.96, 0.90, 0.88, 0.94, 1.0, 1.08, 1.05];
  const actK = washChapter >= 0 ? ACT_KEY[Math.min(washChapter, ACT_KEY.length - 1)] : 1;
  glowBlob(ctx, W * 0.82, H * 0.16 + driftY(t), W * 0.5, wash, (strength + 0.004 * pulse) * actK);
  glowBlob(ctx, W * 0.1, H * 0.9, W * 0.42, wash, strength * 0.62 * actK + 0.003 * (1 - pulse));
  // THE KEY LIGHT — one warm brass gradient from the upper-left; the same
  // one-light rule every shadow in the film answers.
  {
    const key = ctx.createLinearGradient(0, 0, W * 0.55, H * 0.8);
    key.addColorStop(0, rgba(PALETTE.gold, 0.075 * actK));
    key.addColorStop(1, rgba(PALETTE.gold, 0));
    ctx.fillStyle = key;
    ctx.fillRect(-96, -96, W + 192, H + 192);
  }
  // THE ATMOSPHERE — a cold ice bloom low-center (the vault's glass floor
  // reflecting the room), beneath the vignette + grain.
  glowBlob(ctx, W * 0.5, H * 0.72, W * 0.34, PALETTE.up, (0.05 + 0.008 * pulse) * (0.9 + 0.1 * actK));
  // the stage world — the vault floor plane + architecture band
  drawStageWorld(ctx, W, H, t, walkPhase);
}

const driftY = (t: number): number => Math.sin(t / 5200) * 26;

/** Rounded line helper for strokes. */
export function inkStroke(
  ctx: CanvasRenderingContext2D,
  color: string,
  width: number
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

/** P2 U12 (Visual Quality Audit §4.4 — ONE DESIGNED ROOM PER CHAPTER
 *  FAMILY): the fundSplit 493-wall is the film's own proof of room grade —
 *  a full-width structured mass, perspective, value planes. Every chapter
 *  family's rooms come up to that bar with three committed pieces drawn in
 *  SCREEN space (same call site as drawRoomRail, fixed to the frame):
 *    1. THE WALL OBJECT — the family's owned framed plaque on the right
 *       flank (structured dark mass + ivory detail, background-grade).
 *    2. THE HORIZON PROP — a low console with one family silhouette on
 *       the left floor edge.
 *    3. THE DESK SURFACE — a perspective trapezoid plane with a real
 *       material gradient and a front-edge line, full width.
 *  Pure f(W, H); background plane; never registered with the guard (the
 *  figures and cards plate OVER it by design). */
export interface ChapterRoomData {
  /** THE TAPE — the redemption queue rows (k/v/frac from the film's own
   *  numbers). Empty/absent = the panel COLLAPSES (no blank glass). */
  rows?: Array<{ k: string; v: string; frac: number }>;
  /** THE PUMP — the needle's position 0..1 + its read-out word. */
  gauge?: { frac: number; label: string };
  /** THE POLL — labeled fraction bars (the survey's own numbers). */
  bars?: Array<{ k: string; frac: number; note?: string }>;
  /** THE RACK — the unit labels. */
  rack?: string[];
  /** THE FILES — the case tags (the film's own case names). */
  cases?: string[];
}

export function drawChapterRoom(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  family: string,
  /** U6 (review Part 3 — THE FILM'S OWN DATA IN THE PROPS): the beat's
   *  committed read for the room's plaque. Undefined = every data plaque
   *  draws COLLAPSED (label only) — an empty prop is the one thing the
   *  room never ships. */
  data?: ChapterRoomData,
  /** C13 (this pass — THE PLAQUE DIET): scenes whose own glass cards own
   *  the plaque's band (trioConverge: cards 172..1670 × 362..685 vs the
   *  plaque 1560..1800 × 340..632) stand the plaque down — its translucent
   *  plate put the tape rows THROUGH the card's text. A prop whose
   *  information cannot read carries nothing (U6's own law). */
  opts: { plaque?: boolean } = {}
): void {
  const deep = rgba(PALETTE.ink, 0.16);
  const deep2 = rgba(PALETTE.ink, 0.10);
  const ivory = rgba('#F7EFD8', 0.34);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // ── 3. the desk surface (drawn first: everything else sits on it) ──
  {
    const hy = H * 0.640;            // the horizon (the wall-floor seam)
    const fy = H * 0.785;            // the front edge
    const g = ctx.createLinearGradient(0, hy, 0, fy);
    g.addColorStop(0, rgba(PALETTE.ink, 0.075));
    g.addColorStop(1, rgba(PALETTE.ink, 0.13));
    ctx.fillStyle = g;
    ctx.beginPath();
    // the perspective trapezoid — the surface recedes toward the seam
    ctx.moveTo(W * 0.03, fy);
    ctx.lineTo(W * 0.115, hy);
    ctx.lineTo(W * 0.885, hy);
    ctx.lineTo(W * 0.97, fy);
    ctx.closePath();
    ctx.fill();
    // the material: three planed seams converging to the vanishing band
    ctx.strokeStyle = rgba(PALETTE.ink, 0.085);
    ctx.lineWidth = 2;
    for (const u of [0.28, 0.58, 0.84]) {
      const y0 = hy + (fy - hy) * u;
      const half = W * (0.425 - 0.085 * u);
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - half, y0);
      ctx.lineTo(W * 0.5 + half, y0);
      ctx.stroke();
    }
    // the front edge — the one hard line a desk gets
    ctx.strokeStyle = rgba(PALETTE.ink, 0.22);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W * 0.03, fy);
    ctx.lineTo(W * 0.97, fy);
    ctx.stroke();
  }
  // ── 1. the wall object — the family's framed plaque, right flank ──
  // U12 (review Part 2 A4 — THE FURNITURE DIET): every plaque carries its
  // own word (the same law the terminal pane joined) — the "five empty
  // gray text lines" read the audit named is the unlabeled plaque class.
  if (opts.plaque !== false) {
    // F-24 companion: the room plaque's right flank clamps inside the same
    // camera-safe band (84px = the certified worst-case edge travel).
    const wx = Math.min(W * 0.815, W - 84 - W * 0.125), wy = H * 0.315, ww = W * 0.125, wh = H * 0.27;
    ctx.fillStyle = deep;
    ctx.beginPath();
    ctx.roundRect(wx, wy, ww, wh, 10);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.26);
    ctx.lineWidth = 3;
    ctx.stroke();
    const cx = wx + ww / 2, cy = wy + wh / 2;
    ctx.strokeStyle = ivory;
    ctx.fillStyle = ivory;
    ctx.lineWidth = 3;
    // the plaque's word — small caps at the plaque's foot, the room's own
    // architecture named (TAPE / CHART / POLL / PUMP / RACK / LEDGER / CASES / BOARD)
    const PLAQUE_LBL: Record<string, string> = {
      market: 'THE TAPE', charts: 'THE CHART', survey: 'THE POLL', machines: 'THE PUMP',
      data: 'THE RACK', debt: 'THE LEDGER', cases: 'THE FILES', ticker: 'THE TAPE',
      bull: 'THE RUN', checklist: 'THE LIST', ring: 'THE RING',
    };
    ctx.font = '700 ' + Math.round(ww * 0.135) + 'px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(PLAQUE_LBL[family] ?? 'THE DESK', cx, wy + wh - 14);
    ctx.textAlign = 'left';
    // U6 — the plaque's content classes: every family renders the FILM'S
    // OWN committed data (rows / gauge / bars / rack labels); when the
    // beat carries none, the plaque draws COLLAPSED — plate + label only,
    // detail dimmed — never four blank lines pretending to be a tape.
    const hasData = (d: ChapterRoomData | undefined, key: keyof ChapterRoomData): boolean =>
      !!d && Array.isArray(d[key]) ? (d[key] as unknown[]).length > 0 : !!d?.[key];
    if (family === 'market' || family === 'ticker') {
      const rows = data?.rows;
      if (rows && rows.length) {
        // U6 — THE LIVE QUEUE: k at left, the film's value at right in
        // brass, a track bar with the live fraction under each row
        const rowH = Math.min(wh * 0.16, 34);
        void rowH;
        rows.slice(0, 3).forEach((r, i) => {
          // panel iter-2: label and value STACK — at the plaque's 240px
          // width a same-line pair collided ('REQUES$100,000'); the label
          // rides above its value, the track bar under both
          const ry = wy + wh * (0.10 + i * 0.27);
          ctx.font = '600 ' + Math.max(14, Math.round(ww * 0.082)) + 'px Inter, sans-serif';
          ctx.fillStyle = ivory;
          ctx.textAlign = 'left';
          ctx.fillText(r.k, wx + ww * 0.10, ry);
          ctx.font = '700 ' + Math.max(17, Math.round(ww * 0.105)) + 'px Inter, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillStyle = rgba('#F0C75E', 0.92);
          ctx.fillText(r.v, wx + ww * 0.90, ry + Math.max(16, ww * 0.105));
          // the track + the live fraction
          ctx.fillStyle = rgba(PALETTE.ink, 0.30);
          ctx.fillRect(wx + ww * 0.10, ry + Math.max(22, ww * 0.115), ww * 0.80, 4);
          ctx.fillStyle = rgba('#7FD8E8', 0.85);
          ctx.fillRect(wx + ww * 0.10, ry + Math.max(22, ww * 0.115), ww * 0.80 * Math.max(0.04, Math.min(1, r.frac)), 4);
        });
        ctx.textAlign = 'left';
      } else if (family === 'market') {
        // COLLAPSED — the queue has no beat data: quiet ruled card, no
        // blank rows (the audit's empty-prop tell stays retired)
        ctx.strokeStyle = rgba(PALETTE.ink, 0.14);
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const ry = wy + wh * (0.24 + i * 0.16);
          ctx.beginPath();
          ctx.moveTo(wx + ww * 0.14, ry);
          ctx.lineTo(wx + ww * 0.86, ry);
          ctx.stroke();
        }
      } else {
        for (let i = 0; i < 4; i++) {
          const ry = wy + wh * (0.18 + i * 0.16);
          ctx.beginPath();
          ctx.moveTo(wx + ww * 0.12, ry);
          ctx.lineTo(wx + ww * 0.78, ry);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(wx + ww * 0.86, ry, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (family === 'charts') {
      // the plotted curve plaque — axes + one drawn line
      ctx.beginPath();
      ctx.moveTo(wx + ww * 0.14, wy + wh * 0.18);
      ctx.lineTo(wx + ww * 0.14, cy + wh * 0.32);
      ctx.lineTo(wx + ww * 0.86, cy + wh * 0.32);
      ctx.stroke();
      ctx.beginPath();
      const pts = [[0.2, 0.72], [0.38, 0.55], [0.55, 0.62], [0.72, 0.34], [0.86, 0.24]];
      pts.forEach(([u, v], i) => {
        const px = wx + ww * u, py = wy + wh * v;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.lineWidth = 4;
      ctx.stroke();
    } else if (family === 'survey' && !hasData(data, 'bars')) {
      // the pinboard COLLAPSED (no beat data) — three tilted blank cards
      // on rails, the survey's quiet furniture read
      for (let i = 0; i < 3; i++) {
        const cxx = wx + ww * (0.26 + i * 0.24);
        const tilt = (i - 1) * 0.12;
        ctx.save();
        ctx.translate(cxx, cy);
        ctx.rotate(tilt);
        ctx.fillStyle = ivory;
        ctx.beginPath();
        ctx.roundRect(-ww * 0.10, -wh * 0.22, ww * 0.20, wh * 0.44, 4);
        ctx.fill();
        ctx.fillStyle = rgba(PALETTE.ink, 0.30);
        ctx.beginPath();
        ctx.arc(0, -wh * 0.22, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = ivory;
      }
    } else if (family === 'machines') {
      // the gauge dial — ring, ticks, needle
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy + wh * 0.06, wh * 0.26, Math.PI * 0.85, Math.PI * 2.15);
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (0.95 + i * 0.275);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * wh * 0.22, cy + wh * 0.06 + Math.sin(a) * wh * 0.22);
        ctx.lineTo(cx + Math.cos(a) * wh * 0.26, cy + wh * 0.06 + Math.sin(a) * wh * 0.26);
        ctx.stroke();
      }
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy + wh * 0.06);
      // U6 — the needle sits at the beat's committed pressure (the film's
      // own redemption-hold fraction), with its read-out word under the hub
      const gFrac = data?.gauge ? Math.max(0, Math.min(1, data.gauge.frac)) : 0.5;
      const gAng = Math.PI * (1.7 + gFrac * 0.55); // sweep across the dial's face
      ctx.lineTo(cx + Math.cos(gAng) * wh * 0.2, cy + wh * 0.06 + Math.sin(gAng) * wh * 0.2);
      ctx.stroke();
      if (data?.gauge?.label) {
        ctx.font = '700 ' + Math.max(16, Math.round(ww * 0.095)) + 'px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = rgba('#F0C75E', 0.9);
        ctx.fillText(data.gauge.label, cx, cy + wh * 0.40);
        ctx.textAlign = 'left';
      }
    } else if (family === 'data') {
      // the rack column — 3 units + LED dots + the film's own unit labels
      const rackLabels = data?.rack;
      for (let i = 0; i < 3; i++) {
        const uy = wy + wh * (0.14 + i * 0.28);
        ctx.strokeStyle = rgba(PALETTE.ink, 0.30);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(wx + ww * 0.12, uy, ww * 0.76, wh * 0.20, 4);
        ctx.stroke();
        ctx.fillStyle = ivory;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.arc(wx + ww * (0.2 + k * 0.09), uy + wh * 0.10, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        if (rackLabels && rackLabels[i]) {
          ctx.font = '600 ' + Math.max(15, Math.round(ww * 0.088)) + 'px Inter, sans-serif';
          ctx.fillStyle = ivory;
          ctx.fillText(rackLabels[i], wx + ww * 0.44, uy + wh * 0.13);
        }
        ctx.fillStyle = ivory;
      }
    } else if (family === 'cases' && data?.cases?.length) {
      // U6 — THE FILES: the film's own case tags as brass chips (the
      // dossier wall names its cases; never blank filing rows)
      data.cases.slice(0, 3).forEach((tag, i) => {
        const ty = wy + wh * (0.20 + i * 0.19);
        ctx.font = '700 ' + Math.max(15, Math.round(ww * 0.088)) + 'px Inter, sans-serif';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(tag).width + 18;
        ctx.fillStyle = rgba(PALETTE.ink, 0.24);
        ctx.beginPath();
        ctx.roundRect(cx - tw / 2, ty - 15, tw, 26, 13);
        ctx.fill();
        ctx.strokeStyle = rgba('#F0C75E', 0.75);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = rgba('#F0C75E', 0.95);
        ctx.fillText(tag, cx, ty + 3);
        ctx.textAlign = 'left';
      });
    } else if (family === 'survey' && hasData(data, 'bars')) {
      // U6 — THE POLL'S OWN READ: labeled fraction bars (the survey's
      // committed numbers), one bar per entry, the note word at the foot
      const bars = data!.bars!;
      bars.slice(0, 3).forEach((b, i) => {
        const by = wy + wh * (0.20 + i * 0.20);
        ctx.font = '600 ' + Math.max(15, Math.round(ww * 0.085)) + 'px Inter, sans-serif';
        ctx.fillStyle = ivory;
        ctx.textAlign = 'left';
        ctx.fillText(b.k, wx + ww * 0.10, by);
        ctx.fillStyle = rgba(PALETTE.ink, 0.30);
        ctx.fillRect(wx + ww * 0.10, by + 7, ww * 0.80, 5);
        ctx.fillStyle = rgba('#7FD8E8', 0.85);
        ctx.fillRect(wx + ww * 0.10, by + 7, ww * 0.80 * Math.max(0.04, Math.min(1, b.frac)), 5);
      });
      if (bars[0]?.note) {
        ctx.font = '700 ' + Math.max(14, Math.round(ww * 0.078)) + 'px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = rgba('#F0C75E', 0.85);
        ctx.fillText(bars[0].note, cx, wy + wh * 0.78);
        ctx.textAlign = 'left';
      }
    } else if (family === 'debt') {
      // the ledger plaque — descending columns
      const cols = [0.72, 0.56, 0.42, 0.30];
      cols.forEach((v, i) => {
        const bx = wx + ww * (0.16 + i * 0.19);
        const bh = wh * 0.5 * v;
        ctx.beginPath();
        ctx.roundRect(bx, wy + wh * 0.78 - bh, ww * 0.12, bh, 3);
        ctx.fill();
      });
    } else if (family === 'odds') {
      // the odds board — two columns + chips
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(wx + ww * 0.3, wy + wh * 0.16);
      ctx.lineTo(wx + ww * 0.3, wy + wh * 0.82);
      ctx.moveTo(wx + ww * 0.7, wy + wh * 0.16);
      ctx.lineTo(wx + ww * 0.7, wy + wh * 0.82);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const ry = wy + wh * (0.26 + i * 0.2);
        ctx.beginPath();
        ctx.roundRect(wx + ww * 0.34, ry - 7, ww * 0.3, 14, 7);
        ctx.fill();
      }
    }
  }
  // ── 2. the horizon prop — the console + one silhouette, left floor ──
  {
    const py = H * 0.655, px0 = W * 0.055, pw = W * 0.075;
    ctx.strokeStyle = rgba(PALETTE.ink, 0.22);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px0, py);
    ctx.lineTo(px0 + pw, py);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px0 + pw * 0.14, py);
    ctx.lineTo(px0 + pw * 0.14, py + H * 0.045);
    ctx.moveTo(px0 + pw * 0.86, py);
    ctx.lineTo(px0 + pw * 0.86, py + H * 0.045);
    ctx.stroke();
    ctx.fillStyle = rgba(PALETTE.ink, 0.20);
    // the family silhouette ON the console
    if (family === 'machines') {
      // the pump — a body + a spout
      ctx.beginPath();
      ctx.roundRect(px0 + pw * 0.28, py - H * 0.052, pw * 0.30, H * 0.052, 4);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(px0 + pw * 0.56, py - H * 0.070, pw * 0.16, H * 0.022, 3);
      ctx.fill();
    } else if (family === 'data') {
      // the server cart — two units
      ctx.beginPath();
      ctx.roundRect(px0 + pw * 0.26, py - H * 0.050, pw * 0.34, H * 0.024, 3);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(px0 + pw * 0.26, py - H * 0.024, pw * 0.34, H * 0.024, 3);
      ctx.fill();
    } else {
      // the shared console object — a low instrument box with a dial
      ctx.beginPath();
      ctx.roundRect(px0 + pw * 0.24, py - H * 0.044, pw * 0.36, H * 0.044, 4);
      ctx.fill();
      ctx.strokeStyle = ivory;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(px0 + pw * 0.42, py - H * 0.022, H * 0.013, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}
