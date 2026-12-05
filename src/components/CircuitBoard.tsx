import React, { useMemo } from "react";
import { random } from "remotion";
import { COLORS, MONO } from "../lib/theme";
import { mod } from "../lib/anim";

export const BOARD = 3000;
const C = BOARD / 2;
const CHIP = 380;

type Trace = { d: string; end: [number, number]; speed: number; phase: number; lit: boolean; out: boolean };

const buildTraces = (seed: string): Trace[] => {
  const traces: Trace[] = [];
  const pinsPerSide = 14;
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < pinsPerSide; i++) {
      const k = `${seed}-${side}-${i}`;
      const off = -CHIP / 2 + 30 + (i * (CHIP - 60)) / (pinsPerSide - 1);
      // local frame: u = along the side, v = outward
      const l1 = 60 + random(`${k}a`) * 220;
      const lat = (random(`${k}b`) < 0.5 ? -1 : 1) * (40 + random(`${k}c`) * 180);
      const l3 = 200 + random(`${k}d`) * 900;
      const pts: [number, number][] = [
        [off, CHIP / 2],
        [off, CHIP / 2 + l1],
        [off + lat, CHIP / 2 + l1 + Math.abs(lat)],
        [off + lat, CHIP / 2 + l1 + Math.abs(lat) + l3],
      ];
      const rot = (p: [number, number]): [number, number] => {
        const [u, v] = p;
        switch (side) {
          case 0:
            return [C + u, C + v];
          case 1:
            return [C - v, C + u];
          case 2:
            return [C - u, C - v];
          default:
            return [C + v, C - u];
        }
      };
      const w = pts.map(rot);
      traces.push({
        d: `M${w.map((p) => p.join(",")).join(" L")}`,
        end: w[w.length - 1],
        speed: 0.012 + random(`${k}s`) * 0.02,
        phase: random(`${k}p`),
        lit: random(`${k}l`) < 0.7,
        out: random(`${k}o`) < 0.6,
      });
    }
  }
  // Background traces that are not connected to the core.
  for (let i = 0; i < 70; i++) {
    const k = `${seed}-bg-${i}`;
    const grid = 50;
    const x = Math.round((random(`${k}x`) * BOARD) / grid) * grid;
    const y = Math.round((random(`${k}y`) * BOARD) / grid) * grid;
    if (Math.abs(x - C) < 500 && Math.abs(y - C) < 500) continue;
    const horiz = random(`${k}h`) < 0.5;
    const a = 100 + random(`${k}a`) * 400;
    const b = 60 + random(`${k}b`) * 200;
    const s = random(`${k}s`) < 0.5 ? -1 : 1;
    const pts: [number, number][] = horiz
      ? [[x, y], [x + a, y], [x + a + b, y + s * b], [x + a + b + a * 0.6, y + s * b]]
      : [[x, y], [x, y + a], [x + s * b, y + a + b], [x + s * b, y + a + b + a * 0.6]];
    traces.push({
      d: `M${pts.map((p) => p.join(",")).join(" L")}`,
      end: pts[pts.length - 1],
      speed: 0.01 + random(`${k}sp`) * 0.02,
      phase: random(`${k}p`),
      lit: random(`${k}l`) < 0.45,
      out: true,
    });
  }
  return traces;
};

type Props = { frame: number; clock: number; coreGlow: number; seed?: string };

/** Procedural PCB with a central processor and data pulses running along the traces. */
export const CircuitBoard: React.FC<Props> = ({ frame, clock, coreGlow, seed = "pcb" }) => {
  const traces = useMemo(() => buildTraces(seed), [seed]);
  const pins = useMemo(() => {
    const out: { x: number; y: number; w: number; h: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const off = -CHIP / 2 + 30 + (i * (CHIP - 60)) / 13;
      out.push({ x: C + off - 5, y: C + CHIP / 2, w: 10, h: 22 });
      out.push({ x: C + off - 5, y: C - CHIP / 2 - 22, w: 10, h: 22 });
      out.push({ x: C + CHIP / 2, y: C + off - 5, w: 22, h: 10 });
      out.push({ x: C - CHIP / 2 - 22, y: C + off - 5, w: 22, h: 10 });
    }
    return out;
  }, []);

  return (
    <svg width={BOARD} height={BOARD} viewBox={`0 0 ${BOARD} ${BOARD}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="pcbgrid" width="50" height="50" patternUnits="userSpaceOnUse">
          <path d="M50 0 L0 0 0 50" fill="none" stroke="#1a1a1a" strokeWidth="1" />
        </pattern>
        <radialGradient id="boardFade" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0b0b0b" />
          <stop offset="100%" stopColor="#000" />
        </radialGradient>
        <linearGradient id="die" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2c2c2c" />
          <stop offset="55%" stopColor={COLORS.gray} />
          <stop offset="100%" stopColor="#0d0d0d" />
        </linearGradient>
      </defs>
      <rect width={BOARD} height={BOARD} fill="url(#boardFade)" />
      <rect width={BOARD} height={BOARD} fill="url(#pcbgrid)" />

      {/* Base copper traces */}
      <g fill="none" stroke="#2e2e2e" strokeWidth={4} strokeLinejoin="round">
        {traces.map((t, i) => (
          <path key={i} d={t.d} />
        ))}
      </g>
      <g fill="#111" stroke="#3a3a3a" strokeWidth={3}>
        {traces.map((t, i) => (
          <circle key={i} cx={t.end[0]} cy={t.end[1]} r={8} />
        ))}
      </g>

      {/* Data pulses */}
      <g fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${COLORS.red})` }}>
        {traces.map((t, i) => {
          if (!t.lit) return null;
          const p = mod(t.phase + frame * t.speed * (t.out ? 1 : -1), 1);
          return (
            <path
              key={i}
              d={t.d}
              pathLength={1}
              stroke={i % 5 === 0 ? COLORS.white : COLORS.red}
              strokeWidth={5}
              strokeDasharray="0.07 0.93"
              strokeDashoffset={-p}
            />
          );
        })}
      </g>

      {/* Processor */}
      <g>
        {pins.map((p, i) => (
          <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} fill="#8a8a8a" opacity={0.5 + clock * 0.5} />
        ))}
        <rect
          x={C - CHIP / 2}
          y={C - CHIP / 2}
          width={CHIP}
          height={CHIP}
          rx={14}
          fill="url(#die)"
          stroke={COLORS.red}
          strokeOpacity={0.35 + clock * 0.65}
          strokeWidth={3}
          style={{ filter: `drop-shadow(0 0 ${20 + coreGlow * 60}px rgba(237,0,22,${0.4 + coreGlow * 0.6}))` }}
        />
        <rect
          x={C - 110}
          y={C - 110}
          width={220}
          height={220}
          rx={6}
          fill="#050505"
          stroke="#444"
          strokeWidth={2}
        />
        {/* die micro-structure */}
        {new Array(10).fill(0).map((_, i) => (
          <line key={`h${i}`} x1={C - 100} x2={C + 100} y1={C - 90 + i * 20} y2={C - 90 + i * 20} stroke="#1f1f1f" strokeWidth={2} />
        ))}
        <rect
          x={C - 110}
          y={C - 110}
          width={220}
          height={220}
          rx={6}
          fill={COLORS.red}
          opacity={coreGlow * 0.85}
          style={{ filter: "blur(6px)" }}
        />
        <text
          x={C}
          y={C + CHIP / 2 - 30}
          textAnchor="middle"
          fill="#9a9a9a"
          fontFamily={MONO}
          fontSize={26}
          letterSpacing={6}
        >
          SN-09 · CORE
        </text>
      </g>
    </svg>
  );
};
