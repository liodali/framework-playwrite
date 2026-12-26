// Proves the in-browser checker agrees with the lessons: every solution passes, every starter does not.
// Needs `bun run build` first (bun run selftest:web does both). happy-dom stands in for the browser.
import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { join } from "node:path";
import { createChecker, type Lesson } from "./check";

const dist = join(import.meta.dir, "..", "..", "dist", "ts");
const files = await Bun.file(join(dist, "files.json")).json();
const lessons: Lesson[] = await Bun.file(join(dist, "lessons.json")).json();
const print = console.log;

GlobalRegistrator.register();
const { runTests } = await import("./runtime"); // after the DOM exists: testing-library reads it on import
const check = createChecker(files);

async function grade(lesson: Lesson, code: string) {
  const { types, modules, entry } = check(lesson, code);
  const test = await runTests(modules, entry);
  return { pass: types.ok && test.ok, output: [types.output, test.output].filter(Boolean).join("\n") };
}

let bad = 0;
for (const lesson of lessons) {
  const solved = await grade(lesson, lesson.solution);
  const unsolved = await grade(lesson, lesson.starter);
  const ok = solved.pass && !unsolved.pass;
  if (!ok) bad++;
  print(`${ok ? "ok  " : "FAIL"} ${lesson.id}${solved.pass ? "" : `\n  solution rejected:\n${solved.output}`}${unsolved.pass ? "\n  starter accepted" : ""}`);
}

// An endless loop must be stopped, not hang the tab.
const first = lessons.find((l) => l.id.startsWith("01"))!;
const looping = await grade(first, `${first.solution}\nwhile (true) {}`);
const stopped = looping.output.includes("endless loop");
if (!stopped) bad++;
print(`${stopped ? "ok  " : "FAIL"} endless loop is stopped`);

print(bad ? `${bad} problem(s).` : `All ${lessons.length} lessons agree.`);
process.exit(bad ? 1 : 0);
