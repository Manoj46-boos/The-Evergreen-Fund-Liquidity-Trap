/**
 * U4 (report Part 3 — GESTURE-TO-DATA CONTACT): arrive on the keyword,
 * hold, release.
 *
 * Choreographs one contact gesture per data beat: the hand travels during
 * the caption's lead-in, lands ON the declared target rect when the
 * keyword is spoken, holds with the ambient layer running, and releases
 * with a 2-frame overshoot settle (F-14: "reaches stop beside their
 * targets"; F-17: "no anticipation, follow-through or overlap"). Converts
 * the presenter from bystander to participant (the benchmark demand: the
 * drawn figure is the pointer of thought).
 */
import { clamp01, easeOutCubic } from './easing';

export interface ContactTarget {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ContactState {
  /** the contact point the hand solves onto (the rect's upper mass) */
  x: number;
  y: number;
  /** 0..1 hold phase (1 = the hand is ON the target) */
  hold: number;
  /** the overshoot-settle px offset (2-frame dip past arrival, then zero) */
  settle: number;
}

/**
 * Contact choreography for a data beat.
 *  target    — the declared rect of the prop (registerRect) the hand lands on.
 *  keywordAt — local ms when the caption keyword that names the target is
 *              spoken (arrival lands exactly on the word).
 *  tLocal    — beat-local ms of the frame being drawn.
 */
export function contactAt(
  tLocal: number,
  target: ContactTarget,
  keywordAt: number
): ContactState {
  const travel = clamp01((tLocal - Math.max(0, keywordAt - 700)) / 700); // 0.7s reach
  const arrive = easeOutCubic(travel);
  const hold = clamp01((tLocal - keywordAt) / 600); // 0.6s hold
  // F-17: the overshoot-settle — 3px past arrival on a quarter-sine dip,
  // the arrival the eased reach never had (no anticipation → no arrival).
  const settle =
    tLocal > keywordAt + 600
      ? Math.sin(((tLocal - keywordAt - 600) / 240) * Math.PI) * 3
      : 0;
  return {
    x: target.x + target.w * 0.5,
    y: target.y + target.h * 0.35,
    hold,
    settle: 2 * (arrive * hold) + settle,
  };
}
