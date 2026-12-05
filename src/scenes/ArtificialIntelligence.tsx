import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { ChapterTag } from "../components/ChapterTag";
import { NeuralNetwork } from "../components/NeuralNetwork";
import { VolumetricGlow } from "../components/VolumetricGlow";
import { COLORS, MONO, TL } from "../lib/theme";
import { clampOpts, easeIn, hits, prog, useSceneFrame } from "../lib/anim";

const START = 180;
const wavesLocal = TL.events.neuralWaves.map((w) => w - START);

const loss = (t: number) => 2.3 * Math.exp(-t / 26) + 0.04 + 0.05 * Math.sin(t * 0.9) * Math.exp(-t / 40);

const TrainingHud: React.FC<{ f: number }> = ({ f }) => {
  const o = interpolate(f, [6, 16, 80, 92], [0, 1, 1, 0], clampOpts);
  const t = Math.max(0, f);
  const epoch = Math.round(interpolate(f, [0, 85], [1, 512], clampOpts));
  const pts: string[] = [];
  for (let i = 0; i <= Math.min(85, t); i += 1) {
    pts.push(`${(i / 85) * 300},${100 - (loss(i) / 2.4) * 100}`);
  }
  return (
    <div style={{ position: "absolute", right: 96, top: 84, fontFamily: MONO, color: COLORS.white, opacity: o, fontSize: 18, letterSpacing: 3, lineHeight: 1.8, width: 300 }}>
      <div style={{ color: COLORS.red, fontWeight: 700 }}>● TRAINING</div>
      <div>EPOCH {String(epoch).padStart(4, "0")}</div>
      <div>LOSS {loss(t).toFixed(4)}</div>
      <svg width={300} height={100} style={{ marginTop: 10, overflow: "visible" }}>
        <line x1={0} x2={300} y1={100} y2={100} stroke="#444" />
        <polyline points={pts.join(" ")} fill="none" stroke={COLORS.red} strokeWidth={2} style={{ filter: `drop-shadow(0 0 6px ${COLORS.red})` }} />
      </svg>
    </div>
  );
};

/** Scene 3 (6–9 s): the core blossoms into a neural network that learns. */
export const ArtificialIntelligence: React.FC = () => {
  const f = useSceneFrame();
  const emerge = prog(f, -12, 26);
  const learning = prog(f, 0, 80);
  const outro = prog(f, 70, 102, easeIn);
  const rotY = 0.35 + f * 0.013 + outro * 1.6;
  const rotX = 0.28 + Math.sin(f * 0.03) * 0.1;
  const camZ = 4.8 - outro * 2.6;
  const wave = hits(f, wavesLocal.map((w) => w + 8), 10);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <VolumetricGlow intensity={0.35 + wave * 0.35 + (1 - emerge) * 0.6} rayAngle={-f * 0.5} coreSize={1000} />
      <NeuralNetwork frame={f} waves={wavesLocal} rotY={rotY} rotX={rotX} emerge={emerge} learning={learning} camZ={camZ} />
      <TrainingHud f={f} />
      <ChapterTag frame={f} index="03" title="ARTIFICIAL INTELLIGENCE" />
    </AbsoluteFill>
  );
};
