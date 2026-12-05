import React, { useMemo } from "react";
import { random, useVideoConfig } from "remotion";
import { COLORS } from "../lib/theme";
import { easeOut, hit } from "../lib/anim";

const LAYER_SIZES = [7, 11, 15, 11, 7];
const LAYER_RADIUS = [0.75, 1.1, 1.35, 1.1, 0.75];
const HOP = 4; // frames for a signal to cross one layer

type Node = { id: number; layer: number; x: number; y: number; z: number };
type Edge = { a: number; b: number; w: number };

type Props = {
  frame: number;
  waves: number[];
  rotY: number;
  rotX: number;
  /** 0..1 nodes grow out of the centre */
  emerge: number;
  /** 0..1 how "trained" the network looks */
  learning: number;
  camZ?: number;
  focal?: number;
  seed?: string;
};

/** A rotating 3D neural network with activation waves travelling layer by layer. */
export const NeuralNetwork: React.FC<Props> = ({
  frame,
  waves,
  rotY,
  rotX,
  emerge,
  learning,
  camZ = 4.6,
  focal = 1180,
  seed = "nn",
}) => {
  const { width, height } = useVideoConfig();
  const cx = width / 2;
  const cy = height / 2;

  const { nodes, edges, dust } = useMemo(() => {
    const nodes: Node[] = [];
    LAYER_SIZES.forEach((n, L) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + L * 0.4;
        const r = LAYER_RADIUS[L] * (0.85 + random(`${seed}-r-${L}-${i}`) * 0.3);
        nodes.push({
          id: nodes.length,
          layer: L,
          x: (L - 2) * 1.3 + (random(`${seed}-j-${L}-${i}`) - 0.5) * 0.2,
          y: Math.cos(a) * r,
          z: Math.sin(a) * r,
        });
      }
    });
    const edges: Edge[] = [];
    nodes.forEach((n) => {
      nodes
        .filter((m) => m.layer === n.layer + 1)
        .forEach((m) => {
          if (random(`${seed}-e-${n.id}-${m.id}`) < 0.62) {
            edges.push({ a: n.id, b: m.id, w: random(`${seed}-w-${n.id}-${m.id}`) });
          }
        });
    });
    const dust = new Array(160).fill(0).map((_, i) => ({
      x: (random(`${seed}-dx-${i}`) - 0.5) * 9,
      y: (random(`${seed}-dy-${i}`) - 0.5) * 5,
      z: (random(`${seed}-dz-${i}`) - 0.5) * 5,
    }));
    return { nodes, edges, dust };
  }, [seed]);

  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const project = (x: number, y: number, z: number, s = 1) => {
    x *= s;
    y *= s;
    z *= s;
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;
    const y1 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const d = camZ + z2;
    return { x: cx + (x1 * focal) / d, y: cy + (y1 * focal) / d, d };
  };

  const grow = easeOut(Math.min(1, Math.max(0, emerge)));
  const P = nodes.map((n) => project(n.x, n.y, n.z, grow));

  // Which nodes fire in each wave (more of them as the network "learns").
  const firing = (w: number, id: number) =>
    random(`${seed}-f-${w}-${id}`) < 0.35 + learning * 0.5;

  const activation = nodes.map((n) => {
    let a = 0;
    waves.forEach((w) => {
      if (firing(w, n.id)) a = Math.max(a, hit(frame, w + n.layer * HOP, 7));
    });
    return a;
  });

  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      {/* depth dust */}
      <g>
        {dust.map((p, i) => {
          const q = project(p.x, p.y, p.z, 0.6 + grow * 0.4);
          if (q.d <= 0.3) return null;
          return <circle key={i} cx={q.x} cy={q.y} r={Math.max(0.6, 3 / q.d)} fill={COLORS.white} opacity={0.18 * grow} />;
        })}
      </g>

      {/* connections */}
      <g strokeLinecap="round">
        {edges.map((e, i) => {
          const a = P[e.a];
          const b = P[e.b];
          const trained = learning * (e.w > 0.55 ? 1 : -0.6);
          const base = Math.max(0.03, 0.1 + trained * 0.22) * grow;
          const act = Math.min(activation[e.a], 1) * (firing(0, e.a) ? 1 : 0.5);
          const depth = 1.4 - Math.min(1, (a.d + b.d) / 2 / camZ);
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={act > 0.2 ? COLORS.red : COLORS.white}
              strokeOpacity={Math.min(0.9, base * depth + act * 0.5)}
              strokeWidth={0.8 + act * 1.6 + (e.w > 0.55 ? learning : 0)}
            />
          );
        })}
      </g>

      {/* travelling signals */}
      <g style={{ filter: `drop-shadow(0 0 6px ${COLORS.red})` }}>
        {waves.flatMap((w) =>
          edges.map((e, i) => {
            const L = nodes[e.a].layer;
            const t = (frame - (w + L * HOP)) / HOP;
            if (t < 0 || t > 1) return null;
            if (!firing(w, e.a) || !firing(w, e.b)) return null;
            const a = P[e.a];
            const b = P[e.b];
            const x = a.x + (b.x - a.x) * t;
            const y = a.y + (b.y - a.y) * t;
            return <circle key={`${w}-${i}`} cx={x} cy={y} r={3.2} fill={COLORS.white} />;
          }),
        )}
      </g>

      {/* nodes */}
      <g>
        {nodes.map((n, i) => {
          const q = P[i];
          const r = (11 / q.d) * 2.2 * grow;
          const act = activation[i];
          return (
            <g key={i}>
              {act > 0.05 ? (
                <circle cx={q.x} cy={q.y} r={r * (2.6 + act * 2)} fill={COLORS.red} opacity={act * 0.35} style={{ filter: "blur(8px)" }} />
              ) : null}
              <circle
                cx={q.x}
                cy={q.y}
                r={r}
                fill={act > 0.3 ? COLORS.white : "#0a0a0a"}
                stroke={act > 0.05 ? COLORS.red : "#bfbfbf"}
                strokeWidth={1.5 + act * 2}
                opacity={0.55 + 0.45 * Math.min(1, act + grow * 0.4)}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
};
