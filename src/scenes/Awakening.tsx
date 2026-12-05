import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile } from "remotion";
import { EnergyLines } from "../components/EnergyLines";
import { PulseRings } from "../components/PulseRings";
import { VolumetricGlow } from "../components/VolumetricGlow";
import { COLORS, TL } from "../lib/theme";
import { clampOpts, easeIn, easeOut, hits, prog, useSceneFrame } from "../lib/anim";

const { pulses, powerOn, logoLock } = TL.events;
const LOGO = 1000;

/** Scene 1 (0–3 s): darkness → energy pulses → geometric lines → logo power-on. */
export const Awakening: React.FC = () => {
  const f = useSceneFrame();

  const pulse = hits(f, pulses, 6);
  // Power-on flicker: deterministic on/off pattern that settles at logoLock.
  const flickerOn =
    f < powerOn
      ? 0
      : f >= logoLock
        ? 1
        : random(`flick-${f}`) < interpolate(f, [powerOn, logoLock], [0.35, 0.95], clampOpts)
          ? 1
          : 0.12;
  const scan = prog(f, powerOn, logoLock + 6, easeOut); // vertical reveal
  const lock = hits(f, [logoLock], 10);
  const settle = prog(f, logoLock, 90, easeOut);
  const exit = prog(f, 72, 102, easeIn);

  const clip = `inset(${(1 - scan) * 50}% 0% ${(1 - scan) * 50}% 0%)`;
  const scanY = 540 + (scan - 0.5) * 2 * 260;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <AbsoluteFill style={{ scale: `${1 + f * 0.0007}` }}>
        <VolumetricGlow intensity={pulse * 0.6 + (f >= powerOn ? 0.25 + lock * 0.6 : 0) * (1 - exit)} rayAngle={f * 0.4} coreSize={1100} />
        <PulseRings frame={f} at={pulses} />
        <EnergyLines frame={f} seed="s1-lines" count={22} start={10} duration={26} stagger={0.9} innerRadius={330} fade={1 - prog(f, 60, 85)} />

        {/* Ignition spark in the very first frames */}
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 8,
              background: COLORS.white,
              boxShadow: `0 0 30px 10px ${COLORS.red}`,
              opacity: interpolate(f, [0, 4, 40, 48], [0, 1, 1, 0], clampOpts) * (0.6 + pulse * 0.4),
              scale: `${1 + pulse * 2}`,
            }}
          />
        </AbsoluteFill>

        {/* Logo: glow pass + crisp pass */}
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            scale: `${(0.92 + settle * 0.08) * (1 + exit * 2.4)}`,
            opacity: 1 - exit,
            filter: `blur(${exit * 16}px)`,
          }}
        >
          <Img
            src={staticFile("logo.png")}
            style={{
              position: "absolute",
              width: LOGO,
              height: LOGO,
              mixBlendMode: "screen",
              filter: `blur(26px) brightness(${1.4 + lock * 1.5})`,
              opacity: flickerOn * (0.35 + lock * 0.5),
              clipPath: clip,
            }}
          />
          <Img
            src={staticFile("logo.png")}
            style={{
              position: "absolute",
              width: LOGO,
              height: LOGO,
              mixBlendMode: "screen",
              opacity: flickerOn,
              clipPath: clip,
            }}
          />
          {/* scan line riding the reveal edge */}
          <div
            style={{
              position: "absolute",
              left: 360,
              right: 360,
              top: scanY,
              height: 3,
              background: `linear-gradient(90deg, transparent, ${COLORS.red}, ${COLORS.white}, ${COLORS.red}, transparent)`,
              boxShadow: `0 0 24px 6px rgba(237,0,22,0.8)`,
              opacity: f >= powerOn && scan < 1 ? 1 : 0,
            }}
          />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
