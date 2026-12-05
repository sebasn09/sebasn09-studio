import React from "react";
import { AbsoluteFill } from "remotion";
import { ChapterTag } from "../components/ChapterTag";
import { FutureStructure } from "../components/FutureStructure";
import { VolumetricGlow } from "../components/VolumetricGlow";
import { COLORS, TL, steps } from "../lib/theme";
import { easeIn, hit, hits, prog, useSceneFrame } from "../lib/anim";

const START = 270;
const kicksLocal = steps(TL.events.kicks).map((k) => k - START);
const climaxLocal = TL.events.climax - START;

/** Scene 4 (9–12 s): climax — an abstract 3D structure of light and particles. */
export const TheFuture: React.FC = () => {
  const f = useSceneFrame();
  const enter = prog(f, -12, 30);
  const implode = prog(f, 78, 100, easeIn);
  const kick = hits(f, kicksLocal, 5);
  const boom = hit(f, climaxLocal, 16);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <FutureStructure frame={f} kicks={kicksLocal} climax={climaxLocal} implode={implode} enter={enter} />
      <VolumetricGlow
        intensity={0.35 + kick * 0.25 + boom * 0.9 + implode * 0.6}
        rayAngle={f * 0.8}
        rays={18}
        coreSize={900 + boom * 900}
      />
      <ChapterTag frame={f} index="04" title="THE FUTURE" to={76} />
    </AbsoluteFill>
  );
};
