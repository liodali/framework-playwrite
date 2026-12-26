import { offline } from "../../home/offline";
import type { Lesson } from "../engine/check";
import { check, warmUp } from "./engine";

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const code = el<HTMLTextAreaElement>("code");
const checkButton = el<HTMLButtonElement>("check");

// Saved in this browser only.
const draftKey = (id: string) => `tsr:code:${id}`;
const doneKey = (id: string) => `tsr:done:${id}`;

const escape = (s: string) => s.replace(/[&<>]/g, (c) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : "&gt;"));
const inline = (s: string) => escape(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
/** Just enough Markdown for the lesson notes: headings, fenced code, paragraphs. */
const markdown = (md: string) =>
  md.split(/```\w*\n/).map((part, i) => {
    if (i % 2) return `<pre>${escape(part.trimEnd())}</pre>`;
    return part.split("\n").filter(Boolean).map((line) =>
      line.startsWith("# ") ? `<h2>${inline(line.slice(2))}</h2>` : `<p>${inline(line)}</p>`).join("");
  }).join("");

// /typescript and /react are the same editor over the .ts and the .tsx lessons.
const react = location.pathname.startsWith("/react");
const title = react ? "React Playwrite" : "TypeScript Playwrite";
document.title = title;
el("title").textContent = `${react ? "⚛️" : "🔷"} ${title}`;

const all: Lesson[] = await (await fetch("/dist/ts/lessons.json")).json();
const lessons = all.filter((l) => (l.ext === "tsx") === react);
let current = lessons[0]!;

function renderNav() {
  el("lessons").innerHTML = lessons.map((l) =>
    `<a href="#${l.id}"${l === current ? ' aria-current="page"' : ""}>${localStorage.getItem(doneKey(l.id)) ? "✅" : "▫️"} ${l.id}</a>`).join("");
}

function open() {
  current = lessons.find((l) => l.id === location.hash.slice(1)) ?? lessons[0]!;
  el("notes").innerHTML = markdown(current.notes);
  el("test").textContent = current.test;
  code.value = localStorage.getItem(draftKey(current.id)) ?? current.starter;
  el("solution").hidden = true;
  el("output").textContent = "";
  el("status").textContent = "";
  renderNav();
}

const save = () => localStorage.setItem(draftKey(current.id), code.value);

async function run() {
  if (checkButton.disabled) return;
  const lesson = current;
  checkButton.disabled = true;
  el("status").textContent = "Checking…";
  try {
    const r = await check(lesson, code.value);
    if (r.pass) localStorage.setItem(doneKey(lesson.id), "1");
    renderNav();
    if (lesson !== current) return; // you moved on while it was running
    el("status").textContent = r.pass ? "✅ Passed" : "❌ Not yet";
    el("output").textContent = [
      `TYPES: ${r.types.ok ? "ok" : "errors"}\n${r.types.output}`,
      `TESTS: ${r.test.ok ? "ok" : "failing"}\n${r.test.output}`,
    ].join("\n\n");
  } catch (error) {
    el("status").textContent = error instanceof Error ? error.message : "Check failed";
  } finally {
    checkButton.disabled = false;
  }
}

checkButton.onclick = run;
code.oninput = save;
code.onkeydown = (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void run(); }
  else if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); code.setRangeText("  ", code.selectionStart, code.selectionEnd, "end"); save(); }
  else if (e.key === "Escape") code.blur(); // lets keyboard users Tab away
};
el("reset").onclick = () => {
  if (!confirm("Replace your code with the starter?")) return;
  localStorage.removeItem(draftKey(current.id));
  code.value = current.starter;
};
el("solve").onclick = () => {
  const box = el("solution");
  if (box.hidden) box.textContent = current.solution;
  box.hidden = !box.hidden;
};
window.onhashchange = open;
open();
offline("ts");
void warmUp(current).catch(() => {}); // Check reports the problem if it persists
