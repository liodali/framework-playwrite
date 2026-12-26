// Proves the in-browser checker agrees with the lessons: every solution passes, every starter does not,
// and every React lesson renders. Needs `bun run build` first (bun run selftest:web does both).
// An argument limits it to lessons whose id starts with it: bun ts/engine/selftest.ts 07
import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { join } from "node:path";
import { build, createChecker, type Files, type Lesson } from "./check";

const dist = join(import.meta.dir, "..", "..", "dist", "ts");
const files: Files = await Bun.file(join(dist, "files.json")).json();
const all: Lesson[] = await Bun.file(join(dist, "lessons.json")).json();
const only = process.argv[2] ?? "";
const lessons = all.filter((l) => l.id.startsWith(only));
const print = console.log;

GlobalRegistrator.register();
// After the DOM exists: testing-library reads it on import.
const { runTests } = await import("./runtime");
const { renderApp } = await import("./preview");
const check = createChecker(files);

async function grade(lesson: Lesson, code: string) {
  const { types, modules, entry } = check(lesson, code);
  const test = await runTests(modules, entry);
  return { pass: types.ok && test.ok, output: [types.output, test.output].filter(Boolean).join("\n") };
}

/** What the preview would log as an error, or "". */
async function preview(lesson: Lesson, code: string) {
  const { modules, entry, error } = build(files, lesson, code);
  if (error) return error;
  const errors: string[] = [];
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false; // the preview is not a test
  const container = document.body.appendChild(document.createElement("div"));
  try {
    const root = renderApp(modules, entry, container, (line) => line.startsWith("Error:") && errors.push(line));
    await new Promise((resolve) => setTimeout(resolve, 20));
    if (!errors.length && !container.innerHTML) errors.push("rendered nothing");
    root.unmount();
  } catch (e) {
    errors.push(String(e));
  }
  container.remove();
  return errors.join("\n");
}

let bad = 0;
for (const lesson of lessons) {
  const solved = await grade(lesson, lesson.solution);
  const unsolved = await grade(lesson, lesson.starter);
  const broken = lesson.ext === "tsx" ? (await preview(lesson, lesson.starter)) || (await preview(lesson, lesson.solution)) : "";
  const ok = solved.pass && !unsolved.pass && !broken;
  if (!ok) bad++;
  if (!ok || only) print(`${ok ? "ok  " : "FAIL"} ${lesson.id}${solved.pass ? "" : `\n  solution rejected:\n${solved.output}`}${unsolved.pass ? "\n  starter accepted" : ""}${broken ? `\n  preview: ${broken}` : ""}`);
}

// An endless loop must be stopped, not hang the tab.
const looping = all.find((l) => l.id.startsWith("01"))!;
const stopped = (await grade(looping, `${looping.solution}\nwhile (true) {}`)).output.includes("endless loop");
if (!stopped) { bad++; print("FAIL endless loop is not stopped"); }

print(bad ? `${bad} problem(s).` : `All ${lessons.length} lessons agree.`);
process.exit(bad ? 1 : 0);
