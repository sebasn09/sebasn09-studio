import React, { useMemo } from "react";
import { random, useVideoConfig } from "remotion";
import { COLORS, MONO } from "../lib/theme";
import { mod } from "../lib/anim";

type Props = { frame: number; opacity: number; seed?: string };

const LAYERS = [
  { cols: 16, size: 18, speed: 2.2, alpha: 0.35, blur: 1.5 },
  { cols: 10, size: 28, speed: 4.5, alpha: 0.55, blur: 0 },
  { cols: 5, size: 46, speed: 8, alpha: 0.75, blur: 3 },
];

/** Parallax columns of binary data drifting upward at three depths. */
export const BinaryStream: React.FC<Props> = ({ frame, opacity, seed = "bin" }) => {
  const { width, height } = useVideoConfig();
  const columns = useMemo(
    () =>
      LAYERS.flatMap((L, li) =>
        new Array(L.cols).fill(0).map((_, ci) => {
          const k = `${seed}-${li}-${ci}`;
          return {
            ...L,
            li,
            x: ((ci + random(`${k}x`) * 0.8) / L.cols) * width,
            y0: random(`${k}y`) * (height + 900),
            len: 8 + Math.floor(random(`${k}l`) * 12),
            k,
          };
        }),
      ),
    [seed, width, height],
  );

  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity }}>
      {[0, 1, 2].map((li) => (
        <g
          key={li}
          style={{
            filter: LAYERS[li].blur ? `blur(${LAYERS[li].blur}px)` : undefined,
          }}
          fontFamily={MONO}
        >
          {columns
            .filter((c) => c.li === li)
            .map((c) => {
              const span = height + c.len * c.size * 1.1 + 200;
              const top = mod(c.y0 - frame * c.speed, span) - c.len * c.size * 1.1;
              return (
                <g key={c.k}>
                  {new Array(c.len).fill(0).map((_, j) => {
                    const bit = random(`${c.k}-${j}-${Math.floor(frame / 3)}`) < 0.5 ? "0" : "1";
                    const head = j === 0;
                    const fade = 1 - j / c.len;
                    return (
                      <text
                        key={j}
                        x={c.x}
                        y={top + j * c.size * 1.1}
                        fontSize={c.size}
                        fill={head ? COLORS.white : j % 4 === 0 ? COLORS.red : "#bdbdbd"}
                        opacity={c.alpha * (head ? 1 : fade)}
                      >
                        {bit}
                      </text>
                    );
                  })}
                </g>
              );
            })}
        </g>
      ))}
    </svg>
  );
};
