import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { OVERLAP, SCENE_SEQ_LEN } from "../lib/theme";
import { clampOpts, easeIn, easeOut } from "../lib/anim";

export type Move = "fade" | "zoomIn" | "zoomOut" | "implode" | "none";

type Props = {
  enter?: Move;
  exit?: Move;
  children: React.ReactNode;
  name?: string;
};

const T = OVERLAP * 2; // transition window length

/**
 * Wraps a scene and performs its entrance/exit over the overlap windows, so
 * neighbouring scenes blend into each other instead of cutting like slides.
 */
export const SceneShell: React.FC<Props> = ({ enter = "fade", exit = "fade", children, name }) => {
  const f = useCurrentFrame();
  const inP = interpolate(f, [0, T], [0, 1], { ...clampOpts, easing: easeOut });
  const outP = interpolate(f, [SCENE_SEQ_LEN - T, SCENE_SEQ_LEN], [0, 1], { ...clampOpts, easing: easeIn });

  let scale = 1;
  let blur = 0;
  let bright = 1;
  let opacity = 1;

  switch (enter) {
    case "fade":
      opacity *= inP;
      break;
    case "zoomIn": // comes from far away
      opacity *= inP;
      scale *= 0.55 + 0.45 * inP;
      blur += (1 - inP) * 14;
      break;
    case "zoomOut": // comes from behind the camera
      opacity *= inP;
      scale *= 1.6 - 0.6 * inP;
      blur += (1 - inP) * 18;
      break;
    case "implode":
      opacity *= inP;
      bright *= 1 + (1 - inP) * 2;
      break;
    default:
      break;
  }
  switch (exit) {
    case "fade":
      opacity *= 1 - outP;
      break;
    case "zoomIn": // flies past the camera
      opacity *= 1 - outP;
      scale *= 1 + outP * 1.8;
      blur += outP * 20;
      break;
    case "zoomOut":
      opacity *= 1 - outP;
      scale *= 1 - outP * 0.5;
      blur += outP * 10;
      break;
    case "implode":
      opacity *= 1 - outP;
      scale *= 1 - outP * 0.8;
      bright *= 1 + outP * 2.5;
      break;
    default:
      break;
  }

  return (
    <AbsoluteFill
      name={name}
      style={{
        opacity,
        scale: `${scale}`,
        filter: `blur(${blur.toFixed(2)}px) brightness(${bright.toFixed(3)})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
