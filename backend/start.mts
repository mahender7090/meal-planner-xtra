import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const programs = ["mocks/src/main.ts", "planning/src/main.ts", "../bff/src/main.ts"];

const children = programs.map((program) =>
  spawn(
    process.execPath,
    // Node warns that its SQLite support is experimental. The team accepted this, so the warning is hidden.
    ["--disable-warning=ExperimentalWarning", "--import", "tsx", fileURLToPath(new URL(program, import.meta.url))],
    { stdio: "inherit" },
  ),
);

/** Stops all programs, because the meal planner does not work when one of them is missing. */
function stopAll(): void {
  for (const child of children) {
    child.kill();
  }
}

for (const child of children) {
  child.on("exit", (code) => {
    process.exitCode ||= code ?? 0;
    stopAll();
  });
}
process.on("SIGINT", stopAll);
process.on("SIGTERM", stopAll);
