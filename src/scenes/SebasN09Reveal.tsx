import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { VolumetricGlow } from "../components/VolumetricGlow";
import { COLORS, TL } from "../lib/theme";
import { clampOpts, easeInOut, easeOut, hit, prog, useSceneFrame } from "../lib/anim";

const START = 360;
const impact = TL.events.impact - START; // 18
const glint = TL.events.glint - START; // 44

// Banner native size 2172 x 724 → fit to full width without distortion.
const BANNER_W = 1920;
const BANNER_H = Math.round((1920 * 724) / 2172);

/** Scene 5 (12–15 s): everything converges and the original banner is revealed. */
export const SebasN09Reveal: React.FC = () => {
  const f = useSceneFrame();
  const pre = prog(f, -12, impact, easeInOut);
  const boom = hit(f, impact, 10);
  const shown = prog(f, impact - 2, impact + 6);
  const sharp = prog(f, impact, impact + 22, easeOut);
  // Slow dolly-out that lands exactly on 1.0 at the end → banner fully visible, uncropped.
  const scale = interpolate(f, [impact, 90], [1.08, 1], { ...clampOpts, easing: easeOut });
  const g = prog(f, glint, glint + 26, easeInOut);
  const lineW = interpolate(f, [-8, impact], [0, 960], { ...clampOpts, easing: easeOut });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      {/* converging horizon line before impact */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 1 - shown }}>
        <div
          style={{
            width: lineW * 2,
            height: 3 + pre * 3,
            background: `linear-gradient(90deg, transparent, ${COLORS.red} 30%, ${COLORS.white} 50%, ${COLORS.red} 70%, transparent)`,
            boxShadow: `0 0 ${20 + pre * 40}px ${6 + pre * 10}px rgba(237,0,22,0.7)`,
          }}
        />
      </AbsoluteFill>

      <VolumetricGlow intensity={pre * 0.7 + boom * 1.2} rayAngle={f * 0.5} coreSize={700 + boom * 1400} />

      {/* the banner */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            position: "relative",
            width: BANNER_W,
            height: BANNER_H,
            scale: `${scale}`,
            opacity: shown,
            filter: `blur(${(1 - sharp) * 18}px) brightness(${1 + (1 - sharp) * 2.2})`,
            maskImage: "linear-gradient(180deg, transparent 0%, black 6%, black 94%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 6%, black 94%, transparent 100%)",
          }}
        >
          <Img src={staticFile("banner.png")} style={{ width: BANNER_W, height: BANNER_H, objectFit: "contain", display: "block" }} />
          {/* light glint sweeping across */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              mixBlendMode: "screen",
              opacity: g > 0 && g < 1 ? 1 : 0,
              background: `linear-gradient(105deg, transparent ${g * 140 - 30}%, rgba(255,255,255,0.22) ${g * 140 - 18}%, rgba(255,255,255,0.05) ${g * 140 - 12}%, transparent ${g * 140}%)`,
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
