// Everything happens in the browser: the compiler in a worker, lesson code in sandboxed iframes.
import type { Built, Lesson, Prepared, Problem, Report } from "../engine/check";

export type Result = { pass: boolean; types: Report; problems: Problem[]; test: Report };
const COMPILE_TIMEOUT_MS = 30_000;
const TESTS_TIMEOUT_MS = 20_000;

// Requests carry an id: the warm-up can still be running when the first Check is sent.
let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, { resolve: (result: any) => void; reject: (e: Error) => void }>();

/** Drop the worker and fail whatever it still owes; the next request starts a fresh one. */
function stopWorker(message: string) {
  worker?.terminate();
  worker = null;
  for (const request of pending.values()) request.reject(new Error(message));
  pending.clear();
}

function startWorker() {
  const w = new Worker("/dist/ts/check-worker.js", { type: "module" });
  w.onerror = () => stopWorker("The type checker could not start");
  w.onmessage = (e) => {
    const request = pending.get(e.data.id);
    pending.delete(e.data.id);
    if (e.data.error) request?.reject(new Error(e.data.error));
    else request?.resolve(e.data.result);
  };
  return w;
}

function compile<T>(kind: "check" | "build", lesson: Lesson, code: string): Promise<T> {
  worker ??= startWorker();
  const id = ++seq;
  const timer = setTimeout(stopWorker, COMPILE_TIMEOUT_MS, "The compiler took too long");
  return new Promise<T>((resolve, reject) => {
    pending.set(id, { resolve, reject });
    worker!.postMessage({ id, kind, lesson, code });
  }).finally(() => clearTimeout(timer));
}

// Fetched by the page (the service worker can serve it offline) and handed to the iframe,
// which has an opaque origin and cannot load it itself.
let runtime: Promise<string> | null = null;
const loadRuntime = () =>
  (runtime ??= fetch("/dist/ts/frame.js")
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`runtime: HTTP ${r.status}`))))
    .catch((error) => { runtime = null; throw error; }));

const SHELL = `<!doctype html><meta charset="utf-8"><style>
:root{color-scheme:light dark}body{margin:12px;font:15px/1.5 system-ui,sans-serif}
button,input,select{font:inherit;color:inherit;padding:.25rem .6rem;margin:.15rem;border:1px solid color-mix(in srgb,currentColor 30%,transparent);border-radius:6px;background:color-mix(in srgb,currentColor 6%,transparent)}
button{cursor:pointer}button:disabled{opacity:.45;cursor:default}
</style><body><div id="root"></div><script>addEventListener("message",function boot(e){removeEventListener("message",boot);(0,eval)(e.data)})<\/script>`;

/** A fresh iframe running the runtime, given one job. */
async function sandbox(job: object, place: Element, onMessage: (data: any) => void) {
  const source = await loadRuntime();
  const frame = document.createElement("iframe");
  // No same-origin: lesson code cannot reach this page or its storage.
  // allow-forms: without it a submit event never fires, and the form lessons cannot pass.
  frame.sandbox.add("allow-scripts", "allow-forms");
  const listener = (e: MessageEvent) => { if (e.source === frame.contentWindow && e.data) onMessage(e.data); };
  addEventListener("message", listener);
  frame.srcdoc = SHELL;
  frame.onload = () => {
    frame.contentWindow!.postMessage(source, "*");
    frame.contentWindow!.postMessage(job, "*");
  };
  place.append(frame);
  return { frame, remove: () => { removeEventListener("message", listener); frame.remove(); } };
}

async function test({ modules, entry }: Prepared): Promise<Report> {
  let done: (report: Report) => void = () => {};
  const report = new Promise<Report>((resolve) => (done = resolve));
  const box = await sandbox({ type: "test", modules, entry }, document.body, (data) => data.report && done(data.report));
  box.frame.title = "test runner";
  box.frame.className = "offscreen";
  const timer = setTimeout(done, TESTS_TIMEOUT_MS, { ok: false, output: "Stopped: the tests did not finish (endless loop?)" });
  try {
    return await report;
  } finally {
    clearTimeout(timer);
    box.remove();
  }
}

export async function check(lesson: Lesson, code: string): Promise<Result> {
  const prepared = await compile<Prepared>("check", lesson, code);
  const report = await test(prepared);
  return { pass: prepared.types.ok && report.ok, types: prepared.types, problems: prepared.problems, test: report };
}

let live: { remove: () => void } | null = null;
let generation = 0;

export function stop() {
  generation++;
  live?.remove();
  live = null;
}

/**
 * "run" executes the exercise, "preview" renders its component into `place`. The iframe stays
 * alive (buttons work, timers log) until it is replaced. Returns a syntax error, or "".
 */
export async function execute(type: "run" | "preview", lesson: Lesson, code: string, place: Element, log: (line: string) => void, ran: () => void) {
  const mine = ++generation;
  const { modules, entry, error } = await compile<Built>("build", lesson, code);
  if (mine !== generation) return "";
  if (error) return error; // keep the last good preview while you type
  live?.remove();
  live = null;
  // Listen for as long as this iframe is the live one: a syntax error keeps it on screen.
  const box: { frame: HTMLIFrameElement; remove: () => void } = await sandbox({ type, modules, entry }, place, (data) => {
    if (box !== live) return;
    if (typeof data.log === "string") log(data.log);
    else if (data.ran) ran();
  });
  if (mine !== generation) { box.remove(); return ""; }
  box.frame.title = type === "preview" ? "Component preview" : "code runner";
  if (type === "run") box.frame.className = "offscreen";
  live = box;
  return "";
}

/** Load the compiler and runtime ahead of the first use. */
export const warmUp = (lesson: Lesson) => Promise.all([compile("build", lesson, lesson.starter), loadRuntime()]);
