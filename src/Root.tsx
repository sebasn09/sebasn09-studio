import React from "react";
import { Composition, Folder } from "remotion";
import { Experiment001 } from "./Experiment001";
import { Awakening } from "./scenes/Awakening";
import { Computation } from "./scenes/Computation";
import { ArtificialIntelligence } from "./scenes/ArtificialIntelligence";
import { TheFuture } from "./scenes/TheFuture";
import { SebasN09Reveal } from "./scenes/SebasN09Reveal";
import { SCENE_SEQ_LEN, TL } from "./lib/theme";

const base = { width: TL.width, height: TL.height, fps: TL.fps } as const;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Experiment001" component={Experiment001} durationInFrames={TL.durationInFrames} {...base} />
      {/* Individual scenes (including their 12-frame overlap handles) for focused editing */}
      <Folder name="Scenes">
        <Composition id="S1-Awakening" component={Awakening} durationInFrames={SCENE_SEQ_LEN} {...base} />
        <Composition id="S2-Computation" component={Computation} durationInFrames={SCENE_SEQ_LEN} {...base} />
        <Composition id="S3-ArtificialIntelligence" component={ArtificialIntelligence} durationInFrames={SCENE_SEQ_LEN} {...base} />
        <Composition id="S4-TheFuture" component={TheFuture} durationInFrames={SCENE_SEQ_LEN} {...base} />
        <Composition id="S5-SebasN09" component={SebasN09Reveal} durationInFrames={SCENE_SEQ_LEN} {...base} />
      </Folder>
    </>
  );
};
