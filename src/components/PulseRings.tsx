import React from "react";
import { interpolate, useVideoConfig } from "remotion";
import { COLORS } from "../lib/theme";
import { clampOpts, easeOut } from "../lib/anim";

type Props = { frame: number; at: number[]; life?: number; maxRadius?: number };

/** Concentric energy shockwaves emitted at given frames. */
export const PulseRings: React.FC<Props> = ({ frame, at, life = 42, maxRadius = 1100 }) => {
  const { width, height } = useVideoConfig();
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      <g style={{ filter: `drop-shadow(0 0 10px ${COLORS.red})` }}>
        {at.map((p, i) => {
          const t = frame - p;
          if (t < 0 || t > life) return null;
          const r = interpolate(t, [0, life], [4, maxRadius], { ...clampOpts, easing: easeOut });
          const o = interpolate(t, [0, life * 0.15, life], [0, 1, 0], clampOpts);
          const w = interpolate(t, [0, life], [6, 0.5], clampOpts);
          return (
            <g key={i}>
              <circle cx={width / 2} cy={height / 2} r={r} fill="none" stroke={COLORS.red} strokeWidth={w} opacity={o} />
              <circle
                cx={width / 2}
                cy={height / 2}
                r={r * 0.82}
                fill="none"
                stroke={COLORS.white}
                strokeWidth={w * 0.3}
                opacity={o * 0.4}
                strokeDasharray="2 14"
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
};
