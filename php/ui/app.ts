import { codeEditor, resultBox, type LineError } from "../../home/editor";
import { offline } from "../../home/offline";
import { openProgress } from "./progress";
import { runInBrowser, runOnServer, warmUp, type Result } from "./engine";

type Lesson = { id: number; track: string; title: string; kind?: string; notes?: string; syntax?: string; task: string; starter: string; expected: string; solution: string };

const $ = (s: string) => document.querySelector(s) as HTMLElement;
const esc = (s: unknown) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
const md = (s: string) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

// "Parse error: … in /tmp/x/main.php on line 3", or "Uncaught Exception: … in /tmp/x/main.php:3".
const PHP_ERROR = /^(?:PHP )?((?:Parse|Fatal|Recoverable fatal) error|Warning|Notice|Deprecated):\s+(.*?) in \S*?main\.php(?: on line |:)(\d+)/gm;
/** The server reports errors in `err`, the browser build prints them with the output. */
function problems(r: Result): LineError[] {
  const found = new Map<string, LineError>();
  for (const [, kind, text, line] of `${r.err}\n${r.out}`.matchAll(PHP_ERROR))
    found.set(`${line} ${text}`, { line: Number(line), message: `${kind}: ${text}` });
  return [...found.values()];
}
const tidy = (s: string) => s.replace(/ in \/\S*?\/main\.php/g, " in main.php");
const errorBox = (found: LineError[], r: Result) => {
  if (found.length) return resultBox(false, found.length === 1 ? "Error" : `${found.length} errors`, found.map((p) => esc(`Line ${p.line}: ${p.message}`)).join("\n"));
  return r.err ? resultBox(false, "Error", esc(tidy(r.err))) : "";
};

offline("php");

const db = await openProgress();
const lessons: Lesson[] = await (await fetch("/dist/php/lessons.json")).json();
let cur = Math.min(db.get("cur", 0), lessons.length - 1);
let engine: "browser" | "server" = db.get("engine", "browser");

async function run(code: string): Promise<Result & { via: string }> {
  if (engine === "server" && navigator.onLine) return { ...(await runOnServer(code)), via: "server" };
  return { ...(await runInBrowser(code)), via: "browser" };
}

function renderEngine() {
  $("#engine").innerHTML = `
    <label class="lbl" style="display:block;margin:0 0 4px">Run PHP</label>
    <div class="seg">
      <button class="${engine === "browser" ? "on" : ""}" data-e="browser" title="PHP 8.3 WebAssembly, runs in this tab, works offline">In browser</button>
      <button class="${engine === "server" ? "on" : ""}" data-e="server" title="Sandboxed PHP on the server">Server</button>
    </div>
    <div class="lbl" id="status" style="margin-top:6px">${navigator.onLine ? "" : "Offline · using browser PHP"}</div>`;
}
$("#engine").onclick = (e) => {
  const b = (e.target as HTMLElement).closest("button[data-e]") as HTMLElement | null;
  if (!b) return;
  engine = b.dataset.e as typeof engine; db.set("engine", engine); renderEngine();
};
addEventListener("online", renderEngine); addEventListener("offline", renderEngine);

function renderNav() {
  const done = db.done();
  let track = "", html = "";
  lessons.forEach((l, i) => {
    if (l.track !== track) { track = l.track; html += `<div class="track">${esc(track)}</div>`; }
    html += `<button class="item ${i === cur ? "active" : ""}" data-i="${i}"><span class="n">${i + 1}</span>${l.kind === "summary" ? "⭐ " : ""}${esc(l.title)}${done.includes(l.id) ? '<span class="ok">✓</span>' : ""}</button>`;
  });
  $("#nav").innerHTML = html;
  $("#count").textContent = `${done.length} / ${lessons.length} done`;
  $("#bar").style.width = (done.length / lessons.length) * 100 + "%";
}

function renderLesson() {
  const l = lessons[cur];
  const code = db.code(l.id) ?? l.starter;
  $("#main").innerHTML = `
    <span class="badge">${esc(l.track)} · ${cur + 1}/${lessons.length}</span> ${l.kind === "summary" ? '<span class="badge" style="background:var(--primary);color:var(--primary-fg)">Summary exercise</span>' : ""}
    <h2>${esc(l.title)}</h2>
    ${l.notes ? `<div class="card note">${md(l.notes)}</div>` : ""}
    ${l.syntax ? `<div class="lbl">Syntax</div><pre class="code">${esc(l.syntax)}</pre>` : ""}
    <div class="card"><b>Task:</b> ${md(l.task)}</div>
    <textarea id="code" spellcheck="false">${esc(code)}</textarea>
    <div class="row">
      <button class="btn" id="run">▶ Run</button>
      <button class="btn primary" id="check">✓ Check</button>
      <button class="btn" id="sol">Show solution</button>
      <button class="btn" id="reset">Reset</button>
      <span style="flex:1"></span>
      <button class="btn" id="prev" ${cur === 0 ? "disabled" : ""}>←</button>
      <button class="btn" id="next" ${cur === lessons.length - 1 ? "disabled" : ""}>→</button>
    </div>
    <div class="card" id="out"><span style="color:var(--muted-fg)">Output appears here.</span></div>`;
  const ta = $("#code") as HTMLTextAreaElement;
  const editor = codeEditor(ta);
  let saveT: ReturnType<typeof setTimeout>;
  ta.oninput = () => { clearTimeout(saveT); saveT = setTimeout(() => db.saveCode(l.id, ta.value), 300); };
  ta.onkeydown = (e) => {
    if (e.key === "Tab") { e.preventDefault(); document.execCommand("insertText", false, "    "); }
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") $("#check").click();
  };
  const busy = async (btn: HTMLButtonElement, fn: () => Promise<void>) => {
    btn.disabled = true; $("#out").textContent = engine === "browser" ? "Running (browser PHP)…" : "Running…";
    try { await fn(); } finally { btn.disabled = false; }
  };
  const ranIn = (via: string) => `<div class="lbl" style="margin-top:8px">ran in ${esc(via)}</div>`;
  /** Show the errors, and paint their lines if the code is still what ran. */
  const report = (code: string, r: Result) => {
    const found = problems(r);
    if (ta.value === code) editor.mark(found);
    return errorBox(found, r);
  };
  $("#run").onclick = (e) => busy(e.target as HTMLButtonElement, async () => {
    const code = ta.value;
    const r = await run(code);
    $("#out").innerHTML = `${report(code, r)}<pre>${esc(tidy(r.out))}</pre>${ranIn(r.via)}`;
  });
  $("#check").onclick = (e) => busy(e.target as HTMLButtonElement, async () => {
    const code = ta.value;
    db.saveCode(l.id, code); db.attempt(l.id);
    const r = await run(code);
    const pass = r.out === l.expected.trimEnd();
    if (pass) { db.markDone(l.id); renderNav(); editor.refresh(); }
    $("#out").innerHTML = pass
      ? `<div class="pass">✅ Pass</div><pre>${esc(r.out)}</pre>${ranIn(r.via)}`
      : `<div class="fail">❌ Not yet</div>${report(code, r)}<div class="grid2"><div><div class="lbl">expected</div><pre>${esc(l.expected)}</pre></div><div class="result bad"><div class="lbl">got</div><pre>${esc(tidy(r.out))}</pre></div></div>${ranIn(r.via)}`;
  });
  $("#sol").onclick = () => { $("#out").innerHTML = `<div class="lbl">solution</div><pre>${esc(l.solution)}</pre>`; };
  $("#reset").onclick = () => { ta.value = l.starter; editor.refresh(); db.saveCode(l.id, l.starter); };
  $("#prev").onclick = () => go(cur - 1);
  $("#next").onclick = () => go(cur + 1);
}

function go(i: number) { cur = i; db.set("cur", i); renderNav(); renderLesson(); }
$("#nav").onclick = (e) => { const b = (e.target as HTMLElement).closest(".item") as HTMLElement | null; if (b) go(+b.dataset.i!); };

$("#export").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([db.exportDb()], { type: "application/vnd.sqlite3" }));
  a.download = "php-playwrite-progress.sqlite"; a.click();
};
$("#import").onclick = () => {
  const inp = Object.assign(document.createElement("input"), { type: "file", accept: ".sqlite,.db,application/vnd.sqlite3" });
  inp.onchange = async () => {
    const f = inp.files?.[0]; if (!f) return;
    try {
      const n = db.importDb(new Uint8Array(await f.arrayBuffer()));
      cur = Math.min(db.get("cur", cur), lessons.length - 1); engine = db.get("engine", engine);
      renderEngine(); renderNav(); renderLesson();
      alert(`Imported ${n} lesson records.`);
    } catch (e: any) { alert("Import failed: " + e.message); }
  };
  inp.click();
};
$("#wipe").onclick = () => { if (confirm("Delete all progress and saved code?")) { db.reset(); go(0); } };

renderEngine(); renderNav(); renderLesson();
warmUp().then(() => { const s = document.getElementById("status"); if (s && navigator.onLine) s.textContent = "Browser PHP ready · works offline"; });
