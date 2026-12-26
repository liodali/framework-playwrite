// Type-check + test lesson folders inside `cwd`. Shared by the CLI and the web UI.
import { rmSync } from "node:fs";
import { join } from "node:path";

const TIMEOUT_MS = 30_000;

async function run(cmd: string[], cwd: string) {
  const proc = Bun.spawn(cmd, {
    cwd,
    env: { PATH: process.env.PATH, HOME: process.env.HOME, NO_COLOR: "1" },
    stdout: "pipe",
    stderr: "pipe",
    timeout: TIMEOUT_MS,
    killSignal: "SIGKILL", // an endless loop in an exercise must not hang the server
  });
  const [out, err, code] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]);
  const killed = proc.signalCode === "SIGKILL" ? `\nStopped after ${TIMEOUT_MS / 1000}s (endless loop?)` : "";
  return { ok: code === 0, output: (out + err + killed).trim().slice(-20_000) };
}

export async function verify(cwd: string, dirs: string[], name: string) {
  const config = `.tsconfig.${name}.json`;
  await Bun.write(join(cwd, config), JSON.stringify({ extends: "./tsconfig.json", include: dirs }));
  const tests = dirs.filter((d) => d.startsWith("lessons/")).map((d) => `./${d}/`);
  const tsc = join(import.meta.dir, "..", "..", "node_modules", ".bin", "tsc");
  const [types, test] = await Promise.all([
    run([tsc, "-p", config], cwd),
    run([process.execPath, "test", ...tests], cwd),
  ]);
  rmSync(join(cwd, config));
  return { pass: types.ok && test.ok, types, test };
}
