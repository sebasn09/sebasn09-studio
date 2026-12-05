// Runs the procedural soundtrack generator with the project's local .venv Python.
// Usage: npm run audio
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const venvPython =
  process.platform === "win32"
    ? path.resolve(".venv", "Scripts", "python.exe")
    : path.resolve(".venv", "bin", "python");

if (!existsSync(venvPython)) {
  console.error(
    "Missing .venv — create it first:\n  python -m venv .venv\n  .venv python -m pip install -r audio/requirements.txt",
  );
  process.exit(1);
}

const r = spawnSync(venvPython, [path.resolve("audio", "generate_soundtrack.py")], { stdio: "inherit" });
process.exit(r.status ?? 1);
