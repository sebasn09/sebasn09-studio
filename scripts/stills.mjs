// Render a handful of key frames as JPEG stills for quick visual QA.
// Usage: node scripts/stills.mjs <outDir> [frame frame ...]
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const outDir = path.resolve(process.argv[2] ?? "output/stills");
const frames = process.argv.slice(3).map(Number);
const list = frames.length ? frames : [20, 50, 70, 100, 130, 165, 200, 230, 260, 290, 332, 352, 385, 420, 449];

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Experiment001", chromiumOptions: { gl: "angle" } });
for (const frame of list) {
  const output = path.join(outDir, `f${String(frame).padStart(3, "0")}.jpg`);
  await renderStill({ serveUrl, composition, frame, output, imageFormat: "jpeg", jpegQuality: 80, chromiumOptions: { gl: "angle" }, overwrite: true });
  console.log("still", frame, "->", output);
}
