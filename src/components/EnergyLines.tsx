import React, { useMemo } from "react";
import { random, useVideoConfig } from "remotion";
import { COLORS } from "../lib/theme";
import { prog, easeOut } from "../lib/anim";

type Props = {
  frame: number;
  seed: string;
  count: number;
  start: number;
  duration: number;
  stagger?: number;
  innerRadius?: number;
  /** 0..1 fade-out of the whole bundle */
  fade?: number;
  width?: number;
};

/**
 * Angular circuit-like energy lines that travel from the frame edges into
 * the centre, each with a bright travelling head.
 */
export const EnergyLines: React.FC<Props> = ({
  frame,
  seed,
  count,
  start,
  duration,
  stagger = 1.5,
  innerRadius = 240,
  fade = 1,
  width: strokeW = 2,
}) => {
  const { width, height } = useVideoConfig();
  const cx = width / 2;
  const cy = height / 2;

  const paths = useMemo(
    () =>
      new Array(count).fill(0).map((_, i) => {
        const theta = (i / count) * Math.PI * 2 + random(`${seed}-a-${i}`) * 0.35;
        const R = 1250 + random(`${seed}-r-${i}`) * 300;
        const r0 = innerRadius * (0.85 + random(`${seed}-i-${i}`) * 0.5);
        const S = { x: cx + Math.cos(theta) * R, y: cy + Math.sin(theta) * R * 0.62 };
        const E = { x: cx + Math.cos(theta) * r0, y: cy + Math.sin(theta) * r0 * 0.62 };
        const k = 0.35 + random(`${seed}-k-${i}`) * 0.35;
        const M = { x: S.x + (E.x - S.x) * k, y: S.y };
        const dx = E.x - M.x;
        const dy = E.y - M.y;
        const diag = Math.min(Math.abs(dx), Math.abs(dy));
        const N = { x: E.x - Math.sign(dx) * diag, y: M.y };
        return {
          d: `M${S.x},${S.y} L${N.x},${N.y} L${E.x},${E.y - (dy - Math.sign(dy) * diag)} L${E.x},${E.y}`,
          end: E,
          red: random(`${seed}-c-${i}`) < 0.75,
        };
      }),
    [count, seed, cx, cy, innerRadius],
  );

  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity: fade }}>
      <g style={{ filter: `drop-shadow(0 0 6px ${COLORS.red})` }}>
        {paths.map((p, i) => {
          const t = prog(frame, start + i * stagger, start + i * stagger + duration, easeOut);
          if (t <= 0) return null;
          const color = p.red ? COLORS.red : COLORS.white;
          return (
            <g key={i}>
              <path
                d={p.d}
                pathLength={1}
                fill="none"
                stroke={color}
                strokeOpacity={p.red ? 0.55 : 0.3}
                strokeWidth={strokeW}
                strokeDasharray="1 1"
                strokeDashoffset={1 - t}
              />
              {t < 1 ? (
                <path
                  d={p.d}
                  pathLength={1}
                  fill="none"
                  stroke={COLORS.white}
                  strokeWidth={strokeW * 2}
                  strokeLinecap="round"
                  strokeDasharray="0.05 2"
                  strokeDashoffset={0.05 - t}
                />
              ) : null}
              {t >= 1 ? (
                <circle cx={p.end.x} cy={p.end.y} r={3} fill={color} opacity={0.9} />
              ) : null}
            </g>
          );
        })}
      </g>
    </svg>
  );
};
