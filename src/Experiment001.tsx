import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { FilmOverlay } from "./components/FilmOverlay";
import { ParticleField } from "./components/ParticleField";
import { SceneShell } from "./components/SceneShell";
import { Awakening } from "./scenes/Awakening";
import { Computation } from "./scenes/Computation";
import { ArtificialIntelligence } from "./scenes/ArtificialIntelligence";
import { TheFuture } from "./scenes/TheFuture";
import { SebasN09Reveal } from "./scenes/SebasN09Reveal";
import { COLORS, OVERLAP, SCENE_SEQ_LEN, TL, steps } from "./lib/theme";
import { hit, hits, prog, shake } from "./lib/anim";

const E = TL.events;
const kicks = steps(E.kicks);

/** Speed of the global particle field per frame (z-units / frame). */
const speedAt = (f: number) => {
  if (f < 90) return 0.003;
  if (f < 180) return 0.005;
  if (f < 270) return 0.004;
  if (f < 360) return 0.008 + prog(f, 290, 345) * 0.03 + hit(f, E.climax, 12) * 0.03;
  return 0.0015;
};

/** Integrate the speed so that changes in velocity never make particles jump. */
const travelAt = (frame: number) => {
  let t = 0;
  for (let i = 0; i < frame; i++) t += speedAt(i);
  return t;
};

const GlobalLayers: React.FC = () => {
  const frame = useCurrentFrame();
  const travel = travelAt(frame);
  const warp = prog(frame, 285, 340) * (1 - prog(frame, 350, 362));
  const converge = prog(frame, E.convergeStart, E.impact);
  const fieldOpacity =
    frame < 360
      ? 0.35 + prog(frame, 0, 40) * 0.35 + warp * 0.3
      : 1 - prog(frame, E.impact - 2, E.impact + 2);

  const flash = Math.min(
    1,
    hits(frame, E.transitions.slice(0, 3), 4) * 0.25 +
      hit(frame, E.climax, 8) * 0.6 +
      hit(frame, E.impact, 7) * 0.85,
  );

  return (
    <>
      <ParticleField count={260} seed="global" travel={travel} streak={warp * 3} converge={converge} opacity={fieldOpacity} />
      {/* settling dust over the banner */}
      <ParticleField
        count={90}
        seed="dust"
        travel={frame * 0.0012}
        opacity={prog(frame, E.impact, E.impact + 30) * 0.55}
        size={1.4}
        redRatio={0.5}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, ${COLORS.white} 0%, rgba(255,180,185,0.9) 30%, rgba(237,0,22,0.6) 65%, transparent 100%)`,
          opacity: flash,
          mixBlendMode: "screen",
        }}
      />
    </>
  );
};

const SCENES = [
  { id: "01 · Awakening", C: Awakening, enter: "none", exit: "fade" },
  { id: "02 · Computation", C: Computation, enter: "zoomIn", exit: "fade" },
  { id: "03 · Artificial Intelligence", C: ArtificialIntelligence, enter: "zoomIn", exit: "zoomIn" },
  { id: "04 · The Future", C: TheFuture, enter: "zoomOut", exit: "implode" },
  { id: "05 · SebasN09", C: SebasN09Reveal, enter: "implode", exit: "none" },
] as const;

/** Experiment 001 — The Evolution of Intelligence (15 s, 450 frames). */
export const Experiment001: React.FC = () => {
  const frame = useCurrentFrame();
  const amp = hit(frame, E.climax, 10) * 14 + hit(frame, E.impact, 9) * 10 + hits(frame, kicks, 4) * 3;
  const s = shake(frame, amp);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <AbsoluteFill style={{ translate: `${s.x}px ${s.y}px` }}>
        {SCENES.map(({ id, C, enter, exit }, i) => (
          <Sequence key={id} name={id} from={TL.scenes[i].start - OVERLAP} durationInFrames={SCENE_SEQ_LEN}>
            <SceneShell enter={enter} exit={exit}>
              <C />
            </SceneShell>
          </Sequence>
        ))}
        <GlobalLayers />
      </AbsoluteFill>
      <FilmOverlay />
      <Audio src={staticFile("soundtrack.wav")} />
    </AbsoluteFill>
  );
};
