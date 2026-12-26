// bun run check 03   -> type-check + test one lesson
// bun run selftest   -> same checks on a copy where every exercise is replaced by its solution
import { cpSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { verify } from "./verify";

const root = join(import.meta.dir, "..");
const lessons = readdirSync(join(root, "lessons")).sort();
const arg = process.argv[2];

async function report(cwd: string, dirs: string[], name: string) {
  const r = await verify(cwd, dirs, name);
  console.log([r.types.output, r.test.output].filter(Boolean).join("\n"));
  return r.pass;
}

if (arg === "selftest") {
  const copy = join(root, ".selftest");
  rmSync(copy, { recursive: true, force: true });
  for (const item of ["lessons", "shared", "scripts", "preview", "tsconfig.json", "bunfig.toml"])
    cpSync(join(root, item), join(copy, item), { recursive: true });
  for (const l of lessons)
    for (const ext of ["ts", "tsx"]) {
      const solution = Bun.file(join(copy, "lessons", l, `solution.${ext}`));
      if (await solution.exists()) await Bun.write(join(copy, "lessons", l, `exercise.${ext}`), solution);
    }
  const ok = await report(copy, ["lessons", "shared", "scripts", "preview"], "selftest");
  rmSync(copy, { recursive: true, force: true });
  console.log(ok ? "All solutions pass." : "Selftest failed.");
  process.exit(ok ? 0 : 1);
}

const lesson = lessons.find((l) => arg && l.startsWith(arg.padStart(2, "0")));
if (!lesson) {
  console.log(`Usage: bun run check <number>\n${lessons.join("\n")}`);
  process.exit(1);
}
const ok = await report(root, [`lessons/${lesson}`], lesson);
console.log(ok ? `PASS ${lesson}` : `Not yet: ${lesson} (see errors above)`);
process.exit(ok ? 0 : 1);
