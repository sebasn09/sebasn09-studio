import React, { useMemo } from "react";
import { random, useVideoConfig } from "remotion";
import { COLORS } from "../lib/theme";
import { easeInOut, lerp, mod } from "../lib/anim";

type Props = {
  count: number;
  seed: string;
  /** Accumulated travel along Z (1 unit = full depth). Integrate speed in the parent. */
  travel: number;
  /** Length of motion streaks (0 = dots only). */
  streak?: number;
  /** 0..1 pulls every particle into the centre (per-particle staggered). */
  converge?: number;
  opacity?: number;
  size?: number;
  redRatio?: number;
  spread?: number;
};

type Seed = { x: number; y: number; z: number; red: boolean; s: number; d: number };

const project = (
  p: Seed,
  z: number,
  cx: number,
  cy: number,
  spread: number,
) => {
  const depth = 0.04 + z * 0.96; // 1 = far, 0.04 = at the lens
  const focal = 0.42;
  return {
    x: cx + (p.x * cx * spread * focal) / depth,
    y: cy + (p.y * cx * spread * focal) / depth,
    depth,
  };
};

/**
 * Pseudo-3D star field: particles fly toward the camera with perspective
 * projection. Fully deterministic — positions are a pure function of `travel`.
 */
export const ParticleField: React.FC<Props> = ({
  count,
  seed,
  travel,
  streak = 0,
  converge = 0,
  opacity = 1,
  size = 2.2,
  redRatio = 0.35,
  spread = 1.4,
}) => {
  const { width, height } = useVideoConfig();
  const cx = width / 2;
  const cy = height / 2;

  const seeds: Seed[] = useMemo(
    () =>
      new Array(count).fill(0).map((_, i) => ({
        x: random(`${seed}-x-${i}`) * 2 - 1,
        y: (random(`${seed}-y-${i}`) * 2 - 1) * 0.75,
        z: random(`${seed}-z-${i}`),
        red: random(`${seed}-c-${i}`) < redRatio,
        s: 0.5 + random(`${seed}-s-${i}`),
        d: random(`${seed}-d-${i}`),
      })),
    [count, seed, redRatio],
  );

  return (
    <svg
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0, opacity }}
    >
      <g style={{ filter: `drop-shadow(0 0 4px ${COLORS.red})` }}>
        {seeds.map((p, i) => {
          const z = mod(p.z - travel * (0.6 + p.s * 0.4), 1);
          const a = project(p, z, cx, cy, spread);
          // Fade in at the far plane and out right before the lens.
          const fade =
            Math.min(1, (1 - z) * 6) * Math.min(1, (a.depth - 0.04) * 10);
          // Staggered convergence toward the centre.
          const c = easeInOut(Math.min(1, Math.max(0, converge * 1.6 - p.d * 0.6)));
          const x = lerp(a.x, cx, c);
          const y = lerp(a.y, cy, c);
          const r = Math.min(9, (size * p.s * 0.35) / a.depth) * (1 - c * 0.5);
          const color = p.red ? COLORS.red : COLORS.white;
          const o = fade * (p.red ? 0.95 : 0.7);
          if (o <= 0.01 || r <= 0.05) return null;
          if (streak > 0) {
            const zb = Math.min(1, z + streak * 0.08);
            const b = project(p, zb, cx, cy, spread);
            const bx = lerp(b.x, cx, c);
            const by = lerp(b.y, cy, c);
            return (
              <line
                key={i}
                x1={bx}
                y1={by}
                x2={x}
                y2={y}
                stroke={color}
                strokeOpacity={o}
                strokeWidth={Math.max(0.6, r * 0.9)}
                strokeLinecap="round"
              />
            );
          }
          return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={o} />;
        })}
      </g>
    </svg>
  );
};
