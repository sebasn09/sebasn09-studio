import React from "react";
import { interpolate } from "remotion";
import { COLORS, MONO } from "../lib/theme";
import { clampOpts, easeOut } from "../lib/anim";

type Props = { frame: number; index: string; title: string; from?: number; to?: number };

/** Small cinematic chapter marker in the lower-left corner. */
export const ChapterTag: React.FC<Props> = ({ frame, index, title, from = 8, to = 80 }) => {
  const o = interpolate(frame, [from, from + 10, to - 8, to], [0, 1, 1, 0], clampOpts);
  const w = interpolate(frame, [from, from + 18], [0, 120], { ...clampOpts, easing: easeOut });
  const chars = Math.round(interpolate(frame, [from + 4, from + 20], [0, title.length], clampOpts));
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        bottom: 88,
        fontFamily: MONO,
        color: COLORS.white,
        opacity: o,
        display: "flex",
        alignItems: "center",
        gap: 18,
        fontSize: 22,
        letterSpacing: 6,
      }}
    >
      <span style={{ color: COLORS.red, fontWeight: 700 }}>{index}</span>
      <span style={{ display: "block", width: w, height: 2, background: COLORS.red, boxShadow: `0 0 10px ${COLORS.red}` }} />
      <span>{title.slice(0, chars)}</span>
    </div>
  );
};
