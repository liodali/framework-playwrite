// Build time: the lesson list. Each track is the steps in ts/steps/<folder>.md, closed by the
// larger exercise in ts/lessons/<folder> (its README, exercise, test and solution).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Lesson } from "./engine/check";

const root = import.meta.dir;
const read = (...path: string[]) => readFileSync(join(root, ...path), "utf8");
const fence = /```(\w*)\n([\s\S]*?)\n```/;

/** The files under shared/ a lesson imports, so the page can show them. */
const shared = (...sources: string[]) => {
  const names = new Set(sources.flatMap((s) => [...s.matchAll(/\.\.\/\.\.\/shared\/(\w+)/g)].map((m) => m[1]!)));
  names.delete("types");
  return [...names].map((name) => {
    const file = [`${name}.ts`, `${name}.tsx`].find((f) => existsSync(join(root, "shared", f)))!;
    return `// shared/${file}\n${read("shared", file)}`;
  }).join("\n");
};

function step(chunk: string, track: string): Lesson {
  const [heading = "", ...body] = chunk.split("\n");
  const [id = "", ...title] = heading.split(": ");
  const [notes = "", ...parts] = body.join("\n").split(/^### /m);
  const sections = new Map(parts.map((p) => [p.slice(0, p.indexOf("\n")).trim(), p.slice(p.indexOf("\n") + 1).trim()]));
  const text = (name: string) => {
    const value = sections.get(name);
    if (!value) throw new Error(`lesson ${id}: missing "### ${name}"`);
    return value;
  };
  const block = (name: string) => {
    const match = text(name).match(fence);
    if (!match) throw new Error(`lesson ${id}: "### ${name}" needs a code block`);
    return { lang: match[1]!, code: match[2]! };
  };
  const starter = block("starter");
  const code = { starter: `${starter.code}\n`, solution: `${block("solution").code}\n`, test: `${block("test").code}\n` };
  return {
    id, track, kind: "step", title: title.join(": "), ext: starter.lang === "tsx" ? "tsx" : "ts",
    notes: notes.trim(), syntax: block("syntax").code, task: text("task"), hint: text("hint"),
    ...code, shared: shared(code.starter, code.solution, code.test),
  };
}

function summary(folder: string, track: string, hint: string): Lesson {
  const ext = existsSync(join(root, "lessons", folder, "exercise.tsx")) ? "tsx" : "ts";
  const file = (name: string) => read("lessons", folder, `${name}.${ext}`);
  const readme = read("lessons", folder, "README.md");
  const heading = readme.match(/^# (?:\d+ · )?(.*)$/m)?.[1] ?? folder;
  const task = readme.match(/^\*\*Exercise:\*\*\s*([\s\S]*?)(?=\n\n|$(?![\s\S]))/m)?.[1]?.trim() ?? "";
  const syntax = readme.match(fence)?.[2] ?? "";
  const notes = readme.replace(/^# .*$/m, "").replace(fence, "").replace(/^\*\*Exercise:\*\*[\s\S]*$/m, "").trim();
  const code = { starter: file("exercise"), solution: file("solution"), test: file("lesson.test") };
  return {
    id: folder, track, kind: "summary", title: heading.replaceAll("`", ""), ext, notes, syntax, task, hint,
    ...code, shared: shared(code.starter, code.solution, code.test),
  };
}

export function catalog(): Lesson[] {
  const lessons = readdirSync(join(root, "lessons")).sort().flatMap((folder) => {
    const [header = "", ...chunks] = read("steps", `${folder}.md`).split(/^## /m);
    const track = header.match(/^# (.*)$/m)?.[1];
    const hint = header.match(/^summary-hint: (.*)$/m)?.[1];
    if (!track || !hint) throw new Error(`steps/${folder}.md needs a "# Track" title and a summary-hint`);
    return [...chunks.map((chunk) => step(chunk, track)), summary(folder, track, hint)];
  });
  const ids = lessons.map((l) => l.id);
  const repeated = ids.find((id, i) => ids.indexOf(id) !== i);
  if (repeated) throw new Error(`lesson id used twice: ${repeated}`);
  return lessons;
}
