/**
 * U2 (report Part 3 — AMBIENT LIFE LAYER): breath, blink, micro-sway.
 *
 * One deterministic idle-life function wraps the presenter's pose so no
 * data-scene hold ever renders a statue (F-13/F-15: "clip B frames 3-6s
 * are pixel-identical"). The rig was time-capable but drawn static; the
 * layer composes ON TOP of the pose API — no rig surgery, frame-stable,
 * seed-varied, scrub-safe.
 */
import { clamp01 } from './easing';

export interface Ambience {
  /** torso scale offset (±1.2%, ~0.26 Hz — the breathing rate) */
  breath: number;
  /** 0..1 lid closure (90ms blink, every 2.8-5.2s) */
  blink: number;
  /** head/torso micro-offset, px at 1080p design */
  swayX: number;
  swayY: number;
}

/**
 * Deterministic idle life for a presenter drawn at beat-local time t (ms).
 * Pure function — frame-stable, seed-varied, zero state.
 */
export function ambienceAt(t: number, seed = 1): Ambience {
  const breath = Math.sin((t / 1000) * Math.PI * 2 * 0.26 + seed) * 0.012;
  const cycle = 2800 + ((seed * 977) % 2400); // 2.8-5.2s blink period
  const phase = t % cycle;
  const blink = phase < 90 ? Math.sin((phase / 90) * Math.PI) : 0;
  const swayX = Math.sin((t / 1000) * 0.7 + seed * 2.1) * 2.2;
  const swayY = Math.sin((t / 1000) * 0.9 + seed) * 1.6;
  return { breath, blink: clamp01(blink), swayX, swayY };
}
