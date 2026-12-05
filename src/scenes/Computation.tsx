import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { BinaryStream } from "../components/BinaryStream";
import { ChapterTag } from "../components/ChapterTag";
import { BOARD, CircuitBoard } from "../components/CircuitBoard";
import { VolumetricGlow } from "../components/VolumetricGlow";
import { COLORS, TL, steps } from "../lib/theme";
import { clampOpts, easeInOut, hits, prog, useSceneFrame } from "../lib/anim";

const START = 90;
const clockLocal = steps(TL.events.clock).map((e) => e - START);
const burstsLocal = TL.events.dataBursts.map((e) => e - START);

/** Scene 2 (3–6 s): flying over a living circuit board toward the processor core. */
export const Computation: React.FC = () => {
  const f = useSceneFrame();
  const clock = hits(f, clockLocal, 3);
  const dive = prog(f, 55, 102, easeInOut); // final push into the core
  const coreGlow = Math.min(1, clock * 0.4 + dive * 1.2);

  const tiltX = interpolate(f, [-12, 55, 102], [66, 56, 8], { ...clampOpts, easing: easeInOut });
  const rotZ = interpolate(f, [-12, 102], [-18, 10], clampOpts);
  const travelY = interpolate(f, [-12, 55, 102], [950, 260, 0], { ...clampOpts, easing: easeInOut });
  const zoom = interpolate(f, [-12, 55, 102], [0.9, 1.05, 2.6], { ...clampOpts, easing: easeInOut });

  const streaks = useMemo(
    () =>
      burstsLocal.flatMap((b, bi) =>
        new Array(6).fill(0).map((_, i) => ({
          at: b + i * 1.5,
          y: 140 + random(`streak-${bi}-${i}`) * 800,
          w: 200 + random(`streakw-${bi}-${i}`) * 500,
          white: i % 3 === 0,
        })),
      ),
    [],
  );

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black, overflow: "hidden" }}>
      {/* 3D board plane */}
      <AbsoluteFill style={{ perspective: 1300, perspectiveOrigin: "50% 40%" }}>
        <div
          style={{
            position: "absolute",
            width: BOARD,
            height: BOARD,
            left: 960 - BOARD / 2,
            top: 540 - BOARD / 2,
            transformOrigin: "50% 50%",
            transform: `translateY(${travelY}px) rotateX(${tiltX}deg) rotateZ(${rotZ}deg) scale(${zoom})`,
          }}
        >
          <CircuitBoard frame={f + 30} clock={clock} coreGlow={coreGlow} />
        </div>
      </AbsoluteFill>

      {/* atmospheric depth haze toward the horizon */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.4) 30%, transparent 55%)",
          opacity: 1 - dive,
        }}
      />

      <VolumetricGlow intensity={0.25 + clock * 0.15 + dive * 0.8} y="55%" rayAngle={f * 0.6} coreSize={800 + dive * 900} />

      <BinaryStream frame={f + 40} opacity={interpolate(f, [-6, 10, 70, 95], [0, 0.85, 0.85, 0], clampOpts)} />

      {/* information bursts */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g style={{ filter: `drop-shadow(0 0 8px ${COLORS.red})` }}>
          {streaks.map((s, i) => {
            const t = (f - s.at) / 12;
            if (t < 0 || t > 1) return null;
            const x = -s.w + t * (1920 + s.w * 2);
            return (
              <line
                key={i}
                x1={x}
                x2={x + s.w}
                y1={s.y}
                y2={s.y}
                stroke={s.white ? COLORS.white : COLORS.red}
                strokeWidth={s.white ? 1.5 : 2.5}
                opacity={Math.sin(t * Math.PI)}
              />
            );
          })}
        </g>
      </svg>

      <ChapterTag frame={f} index="02" title="COMPUTATION" />
    </AbsoluteFill>
  );
};
