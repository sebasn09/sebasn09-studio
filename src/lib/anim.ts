import { Easing, interpolate, random, useCurrentFrame } from "remotion";
import { OVERLAP } from "./theme";

export const clampOpts = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);

/** 0→1 over [a,b] with easing, clamped. */
export const prog = (
  frame: number,
  a: number,
  b: number,
  easing: (t: number) => number = easeInOut,
) => interpolate(frame, [a, b], [0, 1], { ...clampOpts, easing });

/**
 * Frame inside a scene, where 0 = the nominal scene start.
 * Scene Sequences begin OVERLAP frames early so neighbours can blend.
 */
export const useSceneFrame = () => useCurrentFrame() - OVERLAP;

/** Sharp attack, exponential decay envelope triggered at `at`. */
export const hit = (frame: number, at: number, decay = 8) => {
  const t = frame - at;
  if (t < 0) return 0;
  return Math.exp(-t / decay);
};

/** Sum of hits over a list of trigger frames (max 1). */
export const hits = (frame: number, ats: number[], decay = 8) =>
  Math.min(
    1,
    ats.reduce((acc, a) => acc + hit(frame, a, decay), 0),
  );

/** Deterministic camera shake in px, scaled by an envelope. */
export const shake = (frame: number, amount: number, seed = "shake") => {
  const sx = (random(`${seed}x${frame}`) * 2 - 1) * amount;
  const sy = (random(`${seed}y${frame}`) * 2 - 1) * amount;
  return { x: sx, y: sy };
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const mod = (n: number, m: number) => ((n % m) + m) % m;
