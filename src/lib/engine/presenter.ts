/**
 * U10 (report Part 3 — REUSABLE RIG API): ONE presenter interface for all
 * 24 scene types.
 *
 * Today every data scene stages its host through financeHost's ad-hoc opts;
 * mouth wiring existed in host scenes but not data scenes precisely because
 * there was no shared contract. drawPresenter is that contract: a single
 * implementation routes pose + ambience (U2) + contact (U4) + mood (U9) +
 * visemes (U3) into the rig, so every scene that stages the Analyst
 * consumes the same function and the behaviours are permanent instead of
 * per-scene patches.
 */
import { ambienceAt } from './ambient';
import { contactAt } from './contact';
import { drawHost } from './stickman-v2';
import { Stickman } from './stickman';
import { expressionPose, expressionBodyOf } from './scenes-host';
import { talkAt } from './stickman-v2';
import type { SceneCtx } from './scene-context';

export interface PresenterShot {
  /** pose variation seed */
  seed: number;
  gesture?: 'present' | 'idle' | 'reach' | 'react' | string;
  /** declared prop rect the hand must land ON (contact verb) */
  target?: { x: number; y: number; w: number; h: number };
  /** local ms the target's keyword is spoken (the arrival cue) */
  keywordAt?: number;
  /** the beat's vocal register — calm / urgent / reveal / … */
  mood?: string;
  /** measured TTS words, beat-local (the viseme + talk clocks) */
  wordTimes?: number[];
  wordTexts?: string[];
  /** collision/contact declaration id (the designed touch) */
  declareId?: string;
  look?: number;
  glanceBias?: number;
  hostBody?: boolean;
  faceScale?: number;
  parallax?: boolean;
  /** C1 (this pass): the far-hand clearance law passthrough (stickman-v2's
   *  farClear/farLevel — the solved far-hand band rotates out of the
   *  reading rect / holds the shoulder line). */
  farClear?: { x: number; y: number; w: number; h: number };
  farLevel?: boolean;
  /** a pre-composed pose (the scene's walk/lean staging) — when present it
   *  replaces the gesture-keyed poseAt and the ambience composes onto it */
  pose?: import('./stickman').Pose;
  /** the walk stride phase while the scene stages a walk-in */
  walkPhase?: number;
  /** the walk strike squash (0..1) */
  squash?: number;
  /** the contact hand shape */
  hand?: 'point' | 'palm' | 'fist';
  /** the pointAt clearance verb passthrough (the rig's own solver) */
  pointAt?: { x: number; y: number; w: number; h: number; hand?: 'point' | 'palm' | 'fist'; strength?: number; enforce?: boolean };
  /** ledger-governed hand prop ('queueTicket' — the Analyst's own object) */
  prop?: 'coffee' | 'thumb' | 'holdCard' | 'coinStack' | 'queueTicket';
}

/**
 * Draw the Analyst through the ONE presenter interface.
 *  g      — the scene context (the caller passes its own SceneCtx)
 *  x, y   — the staged ground anchor (scene-space, design grid)
 *  scale  — the rig scale
 *  shot   — the shot's performance contract (see PresenterShot)
 */
export function drawPresenter(
  g: SceneCtx,
  x: number,
  y: number,
  scale: number,
  shot: PresenterShot
): void {
  const t = g.t;
  // U2: never static — breath / blink / micro-sway ride every frame
  const amb = ambienceAt(t, shot.seed);
  // U4: the contact choreography — arrive on the keyword, hold, settle
  const contact =
    shot.target && shot.keywordAt != null
      ? contactAt(t, shot.target, shot.keywordAt)
      : null;
  // U9: the beat's mood reaches the face and the body
  const mood = shot.mood ?? 'calm';
  let pose = shot.pose;
  if (!pose) {
    pose = Stickman.poseAt(t, {
      gesture: shot.gesture ?? 'present',
      speaking: g.speaking,
      sentenceId: g.sentenceId,
      prevSentenceId: g.prevSentenceId,
      sentenceT: g.sentenceT,
      sentenceDurMs: g.sentenceDurMs,
      wordTimes: shot.wordTimes ?? g.wordTimes,
      words: shot.wordTexts ?? g.wordTexts,
      glanceBias: shot.glanceBias ?? 0,
      expression: mood,
      rigScale: scale,
    });
    pose = { ...pose, ...expressionPose(mood), ...expressionBodyOf(mood) };
  }
  // U2: the ambient offsets compose onto the pose (blink rides the rig's
  // own lid clock; breath scales the figure about the ground contact below;
  // sway translates the staging — all deterministic, all ≤3px).
  pose = { ...pose, blinkT: Math.max(pose.blinkT ?? 0, amb.blink) };
  // U3: word-locked mouth — the talk envelope keys to the MEASURED word
  // onsets in the beat-local clock (the same pair the viseme consumes).
  const talk = talkAt(t, shot.wordTimes ?? g.wordTimes);
  drawHost(
    g.ctx,
    x + amb.swayX,
    y + amb.swayY,
    scale * (1 + amb.breath),
    t,
    {
      pose,
      alpha: 1,
      look: shot.look ?? 0,
      shadow: 1,
      nod: 0.6,
      talk,
      squash: shot.squash ?? 0,
      walkPhase: shot.walkPhase,
      hostBody: shot.hostBody === true,
      wordTexts: shot.wordTexts ?? g.wordTexts,
      wordTimes: shot.wordTimes ?? g.wordTimes,
      beatT: t,
      contact: contact
        ? { x: contact.x, y: contact.y + contact.settle, hand: shot.hand ?? ('point' as const), easeAt: shot.keywordAt }
        : undefined,
      expression: mood,
      faceScale: shot.faceScale,
      pointAt: shot.pointAt,
      prop: shot.prop,
      parallax: shot.parallax ?? true,
      farClear: shot.farClear,
      farLevel: shot.farLevel,
    },
    shot.seed
  );
}
