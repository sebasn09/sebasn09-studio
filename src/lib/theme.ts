import timeline from "../timeline.json";

export const COLORS = {
  black: "#000000",
  white: "#FFFFFF",
  red: "#ED0016",
  gray: "#242424",
} as const;

export const TL = timeline;
export const FPS = timeline.fps;
export const OVERLAP = timeline.overlap;
export const SCENE_LEN = 90;
/** Length of each scene Sequence including the overlap on both sides. */
export const SCENE_SEQ_LEN = SCENE_LEN + OVERLAP * 2;

export const MONO =
  "'JetBrains Mono', 'Cascadia Mono', Consolas, 'Courier New', monospace";

/** Expand a {start,end,step} spec into a list of frames. */
export const steps = (s: { start: number; end: number; step: number }) => {
  const out: number[] = [];
  for (let f = s.start; f <= s.end; f += s.step) out.push(f);
  return out;
};
