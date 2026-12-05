import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS } from "../lib/theme";

type Props = {
  /** 0..1 overall intensity */
  intensity: number;
  /** Rotation of the god-ray fan in degrees */
  rayAngle?: number;
  /** Number of light shafts */
  rays?: number;
  x?: string;
  y?: string;
  color?: string;
  coreSize?: number;
};

/**
 * Simulated volumetric light: a soft core bloom plus a fan of blurred light
 * shafts (conic gradient), blended additively over the scene.
 */
export const VolumetricGlow: React.FC<Props> = ({
  intensity,
  rayAngle = 0,
  rays = 14,
  x = "50%",
  y = "50%",
  color = COLORS.red,
  coreSize = 900,
}) => {
  if (intensity <= 0.001) return null;
  const stops: string[] = [];
  const seg = 360 / rays;
  for (let i = 0; i < rays; i++) {
    const a = i * seg;
    const w = seg * (0.18 + 0.22 * ((i * 7) % 5) / 5);
    stops.push(
      `transparent ${a}deg`,
      `${color} ${a + w / 2}deg`,
      `transparent ${a + w}deg`,
    );
  }
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `conic-gradient(from ${rayAngle}deg at ${x} ${y}, ${stops.join(",")})`,
          opacity: intensity * 0.35,
          filter: "blur(28px)",
          maskImage: `radial-gradient(circle at ${x} ${y}, black 0%, rgba(0,0,0,0.5) 25%, transparent 62%)`,
          WebkitMaskImage: `radial-gradient(circle at ${x} ${y}, black 0%, rgba(0,0,0,0.5) 25%, transparent 62%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle ${coreSize / 2}px at ${x} ${y}, ${color} 0%, rgba(237,0,22,0.35) 30%, transparent 100%)`,
          opacity: intensity * 0.55,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle ${coreSize / 7}px at ${x} ${y}, ${COLORS.white} 0%, rgba(255,255,255,0.0) 100%)`,
          opacity: intensity * 0.45,
        }}
      />
    </AbsoluteFill>
  );
};
