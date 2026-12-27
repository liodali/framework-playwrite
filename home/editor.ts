// The code box shared by the playgrounds: line numbers, red lines where an error was found,
// resizing, and the red/green boxes that report a result.

export type LineError = { line: number; message: string };

const LINE = 20; // px, must match the CSS
const PAD = 10;
const STEP = 40; // px per arrow key on the resize handle

let chosen = ""; // the height you picked, kept while the PHP page rebuilds its editor

const CSS = `
.editor{display:flex;border:1px solid var(--border);border-radius:var(--radius);background:var(--muted);overflow:hidden}
.editor:focus-within{border-color:var(--muted-fg)}
.editor textarea{flex:1;min-width:0;margin:0;resize:none;padding:${PAD}px 12px;border:0;border-radius:0;outline:0;background-color:transparent;background-attachment:local;background-repeat:no-repeat;white-space:pre;overflow:auto;font:13px/${LINE}px ui-monospace,Menlo,monospace}
.editor .gutter{position:relative;flex:none;width:3.2em;overflow:hidden;border-right:1px solid var(--border);color:var(--muted-fg);text-align:right;user-select:none;font:13px/${LINE}px ui-monospace,Menlo,monospace}
.editor .gutter>div{position:absolute;inset:0 0 auto;padding:${PAD}px 0}
.editor .gutter>div>div{height:${LINE}px;padding-right:8px}
.editor .gutter .bad{background:#dc2626;color:#fff;font-weight:700}
.sizer{display:flex;align-items:center;gap:8px;margin-top:4px}
.sizer .grip{flex:1;display:flex;justify-content:center;align-items:center;height:22px;cursor:ns-resize;touch-action:none;border-radius:var(--radius)}
.sizer .grip::after{content:"";width:48px;height:4px;border-radius:2px;background:var(--border)}
.sizer .grip:hover,.sizer .grip:focus-visible{background:var(--muted)}
.sizer .grip:hover::after,.sizer .grip:focus-visible::after{background:var(--muted-fg)}
.sizer button{border:1px solid var(--border);background:var(--bg);color:var(--muted-fg);border-radius:var(--radius);padding:1px 8px;font:12px/18px ui-sans-serif,system-ui,sans-serif;cursor:pointer}
.sizer button:hover{background:var(--muted);color:var(--fg)}
.result{border:1px solid var(--border);border-left:4px solid #16a34a;border-radius:var(--radius);padding:8px 12px;margin:0 0 8px}
.result.bad{border-color:#dc2626;background:rgb(220 38 38/.1)}
.result pre{margin:6px 0 0;padding:0;background:none;white-space:pre-wrap;overflow-wrap:anywhere}
.bad>b,.no{color:#ef4444}
.yes,.result:not(.bad)>b{color:#16a34a}
`;

document.head.append(Object.assign(document.createElement("style"), { textContent: CSS }));

export const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** `body` is HTML; escape anything that came from the learner's code. */
export const resultBox = (ok: boolean, title: string, body = "") =>
  `<div class="result${ok ? "" : " bad"}"><b>${ok ? "✓" : "✗"} ${escapeHtml(title)}</b>${body ? `<pre>${body}</pre>` : ""}</div>`;

/**
 * The bar under the editor: drag it, or use the button. The editor never gets smaller than the size it
 * started with. (The browser's own corner handle differs between browsers and goes down to nothing.)
 */
function sizer(area: HTMLTextAreaElement, box: HTMLElement) {
  const bar = Object.assign(document.createElement("div"), { className: "sizer" });
  const grip = Object.assign(document.createElement("div"), { className: "grip", tabIndex: 0, title: "Drag to resize · double-click for the original size" });
  const toggle = Object.assign(document.createElement("button"), { type: "button" });
  grip.setAttribute("role", "separator");
  grip.setAttribute("aria-orientation", "horizontal");
  grip.setAttribute("aria-label", "Resize the code editor");
  bar.append(grip, toggle);
  box.after(bar);

  /** The height the stylesheet gives it. */
  const original = () => {
    const kept = area.style.height;
    area.style.height = "";
    const height = area.offsetHeight;
    area.style.height = kept;
    return height;
  };
  const label = (expanded: boolean) => { toggle.textContent = expanded ? "⤡ Original size" : "⤢ Expand"; };
  /** Anything at or below the original height goes back to the stylesheet's own. */
  const resize = (height: number) => {
    const expanded = height > original();
    area.style.height = chosen = expanded ? `${Math.round(height)}px` : "";
    label(expanded);
  };

  area.style.height = chosen;
  label(chosen !== "");
  // Expanded shows all of your code, and fills most of the window even when the code is short.
  toggle.onclick = () => resize(area.style.height ? 0 : Math.max(area.scrollHeight + LINE, innerHeight * 0.8));
  grip.ondblclick = () => resize(0);
  // The height follows how far the pointer has moved since the press. No scrolling until you let go:
  // scrolling would move the handle mid-drag and make the editor run away.
  let drag: { y: number; height: number } | null = null;
  grip.onpointerdown = (e) => {
    e.preventDefault(); // no text selection while dragging
    grip.setPointerCapture(e.pointerId);
    drag = { y: e.clientY, height: area.offsetHeight };
  };
  grip.onpointermove = (e) => { if (drag) resize(drag.height + e.clientY - drag.y); };
  grip.onlostpointercapture = () => {
    drag = null;
    grip.scrollIntoView({ block: "nearest" });
  };
  grip.onkeydown = (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home") return;
    e.preventDefault();
    resize(e.key === "Home" ? 0 : area.offsetHeight + (e.key === "ArrowDown" ? STEP : -STEP));
    grip.scrollIntoView({ block: "nearest" });
  };
}

export function codeEditor(area: HTMLTextAreaElement) {
  const box = Object.assign(document.createElement("div"), { className: "editor" });
  const gutter = Object.assign(document.createElement("div"), { className: "gutter" });
  const numbers = document.createElement("div");
  gutter.setAttribute("aria-hidden", "true");
  gutter.append(numbers);
  area.replaceWith(box);
  box.append(gutter, area);
  area.wrap = "off"; // one number per line: long lines scroll sideways

  let errors = new Map<number, string>();
  const scroll = () => { numbers.style.transform = `translateY(${-area.scrollTop}px)`; };

  function draw() {
    const count = area.value.split("\n").length;
    numbers.innerHTML = Array.from({ length: count }, (_, i) => {
      const error = errors.get(i + 1);
      return error ? `<div class="bad" title="${escapeHtml(error)}">${i + 1}</div>` : `<div>${i + 1}</div>`;
    }).join("");
    const stops = [...errors.keys()].sort((a, b) => a - b).flatMap((line) => {
      const top = PAD + (line - 1) * LINE;
      return [`transparent ${top}px`, `rgb(220 38 38/.22) ${top}px`, `rgb(220 38 38/.22) ${top + LINE}px`, `transparent ${top + LINE}px`];
    });
    area.style.backgroundImage = stops.length ? `linear-gradient(${stops.join(",")})` : "";
    scroll();
  }

  /** Forget the errors: the text they pointed at has changed. */
  const refresh = () => { errors = new Map(); draw(); };

  area.addEventListener("input", refresh);
  area.addEventListener("scroll", scroll);
  draw();
  sizer(area, box);

  return {
    refresh, // call after setting the value from code
    mark(found: LineError[]) {
      errors = new Map();
      for (const { line, message } of found) errors.set(line, errors.has(line) ? `${errors.get(line)}\n${message}` : message);
      if (errors.size) {
        const top = (Math.min(...errors.keys()) - 1) * LINE;
        if (top < area.scrollTop || top > area.scrollTop + area.clientHeight - 2 * LINE) area.scrollTop = Math.max(0, top - 2 * LINE);
      }
      draw();
    },
  };
}
