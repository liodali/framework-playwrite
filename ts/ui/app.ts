import { offline } from "../../home/offline";
import type { Lesson } from "../engine/check";
import { check, execute, stop, warmUp } from "./engine";

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const code = el<HTMLTextAreaElement>("code");
const checkButton = el<HTMLButtonElement>("check");

// Saved in this browser only.
const draftKey = (id: string) => `tsr:code:${id}`;
const doneKey = (id: string) => `tsr:done:${id}`;

const escape = (s: string) => s.replace(/[&<>]/g, (c) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : "&gt;"));
const inline = (s: string) => escape(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
const paragraphs = (s: string) => s.split(/\n\n+/).filter(Boolean).map((p) => `<p>${inline(p)}</p>`).join("");

// /typescript and /react are the same editor over the .ts and the .tsx lessons.
const react = location.pathname.startsWith("/react");
const title = react ? "React Playwrite" : "TypeScript Playwrite";
document.title = title;
el("title").textContent = `${react ? "⚛️" : "🔷"} ${title}`;
el("previewBox").hidden = !react;
el("run").title = react ? "Render the component again" : "Run your code and show what it logs";

const all: Lesson[] = await (await fetch("/dist/ts/lessons.json")).json();
const lessons = all.filter((l) => (l.ext === "tsx") === react);
const currentKey = `tsr:cur:${react ? "react" : "typescript"}`;
let index = 0;
const current = () => lessons[index]!;

function renderNav() {
  let track = "";
  el("lessons").innerHTML = lessons.map((l, i) => {
    const header = l.track !== track ? `<div class="track">${escape((track = l.track))}</div>` : "";
    return `${header}<a href="#${l.id}"${i === index ? ' aria-current="page"' : ""}><span class="n">${i + 1}</span><span>${l.kind === "summary" ? "⭐ " : ""}${inline(l.title)}</span>${localStorage.getItem(doneKey(l.id)) ? '<span class="ok">✓</span>' : ""}</a>`;
  }).join("");
  const done = lessons.filter((l) => localStorage.getItem(doneKey(l.id))).length;
  el("count").textContent = `${done} / ${lessons.length} done`;
  el("bar").style.width = `${(done / lessons.length) * 100}%`;
}

const NOTHING = "Nothing logged. Call your code and console.log(...) the result.";

function print(line: string) {
  const box = el("console");
  box.textContent = box.textContent && box.textContent !== NOTHING ? `${box.textContent}\n${line}` : line;
  box.scrollTop = box.scrollHeight;
}

let silent: ReturnType<typeof setTimeout> | undefined;

/** A script that logs nothing should say so, once its timers have had a moment. */
function ran() {
  if (react) return;
  silent = setTimeout(() => {
    if (!el("console").textContent) print(NOTHING);
  }, 500);
}

/** React: render the component. TypeScript: run the code and show what it logs. */
async function run() {
  clearTimeout(silent);
  el("console").textContent = "";
  try {
    const error = await execute(react ? "preview" : "run", current(), code.value, react ? el("preview") : document.body, print, ran);
    if (error) print(`Syntax error, ${error}`);
  } catch (error) {
    print(error instanceof Error ? error.message : "Could not run");
  }
}

let typing: ReturnType<typeof setTimeout> | undefined;

function open() {
  const wanted = location.hash.slice(1) || localStorage.getItem(currentKey);
  index = Math.max(0, lessons.findIndex((l) => l.id === wanted));
  const lesson = current();
  localStorage.setItem(currentKey, lesson.id);
  clearTimeout(typing);
  clearTimeout(silent);
  stop();

  el("badge").textContent = `${lesson.track} · ${index + 1}/${lessons.length}`;
  el("summaryBadge").hidden = lesson.kind !== "summary";
  el("heading").innerHTML = inline(lesson.title);
  el("notes").innerHTML = paragraphs(lesson.notes);
  el("syntaxBox").hidden = !lesson.syntax;
  el("syntax").textContent = lesson.syntax;
  el("task").innerHTML = `<b>Task:</b> ${inline(lesson.task)}`;
  el("hint").innerHTML = `<b>Hint:</b> ${inline(lesson.hint)}`;
  el("hint").hidden = true;
  el("test").textContent = lesson.test;
  el("sharedBox").hidden = !lesson.shared;
  el("shared").textContent = lesson.shared;
  code.value = localStorage.getItem(draftKey(lesson.id)) ?? lesson.starter;
  el("solution").hidden = true;
  el("output").textContent = "";
  el("console").textContent = "";
  el("status").textContent = "";
  el<HTMLButtonElement>("prev").disabled = index === 0;
  el<HTMLButtonElement>("next").disabled = index === lessons.length - 1;
  renderNav();
  el("lessons").querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
  if (react) void run();
}

function edit(value: string) {
  localStorage.setItem(draftKey(current().id), value);
  if (!react) return;
  clearTimeout(typing);
  typing = setTimeout(run, 700);
}

async function grade() {
  if (checkButton.disabled) return;
  const lesson = current();
  checkButton.disabled = true;
  el("status").textContent = "Checking…";
  try {
    const r = await check(lesson, code.value);
    if (r.pass) localStorage.setItem(doneKey(lesson.id), "1");
    renderNav();
    if (lesson !== current()) return; // you moved on while it was running
    el("status").textContent = r.pass ? "✅ Passed" : "❌ Not yet";
    el("output").textContent = [
      `TYPES: ${r.types.ok ? "ok" : "errors"}\n${r.types.output}`,
      `TESTS: ${r.test.ok ? "ok" : "failing"}\n${r.test.output}`,
    ].join("\n\n");
    el("output").scrollIntoView({ block: "nearest" });
  } catch (error) {
    el("status").textContent = error instanceof Error ? error.message : "Check failed";
  } finally {
    checkButton.disabled = false;
  }
}

const go = (to: number) => { location.hash = lessons[to]!.id; };

checkButton.onclick = grade;
el("run").onclick = run;
el("prev").onclick = () => go(index - 1);
el("next").onclick = () => go(index + 1);
el("hintButton").onclick = () => {
  el("hint").hidden = !el("hint").hidden;
  if (!el("hint").hidden) el("hint").scrollIntoView({ block: "nearest" });
};
code.oninput = () => edit(code.value);
code.onkeydown = (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void grade(); }
  else if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); code.setRangeText("  ", code.selectionStart, code.selectionEnd, "end"); edit(code.value); }
  else if (e.key === "Escape") code.blur(); // lets keyboard users Tab away
};
el("reset").onclick = () => {
  if (!confirm("Replace your code with the starter?")) return;
  localStorage.removeItem(draftKey(current().id));
  code.value = current().starter;
  if (react) void run();
};
el("solve").onclick = () => {
  const box = el("solution");
  if (box.hidden) box.textContent = current().solution;
  box.hidden = !box.hidden;
  if (!box.hidden) box.scrollIntoView({ block: "nearest" });
};
window.onhashchange = open;
open();
offline("ts");
void warmUp(current()).catch(() => {}); // Run and Check report the problem if it persists
