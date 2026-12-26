// "Check" in the browser: types in a worker, tests in a throwaway sandboxed iframe. Nothing leaves the tab.
import type { Lesson, Prepared, Report } from "../engine/check";

export type Result = { pass: boolean; types: Report; test: Report };
const TYPES_TIMEOUT_MS = 30_000;
const TESTS_TIMEOUT_MS = 20_000;

// Requests carry an id: the warm-up can still be running when the first Check is sent.
let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, { resolve: (p: Prepared) => void; reject: (e: Error) => void }>();

/** Drop the worker and fail whatever it still owes; the next request starts a fresh one. */
function stop(message: string) {
  worker?.terminate();
  worker = null;
  for (const request of pending.values()) request.reject(new Error(message));
  pending.clear();
}

function start() {
  const w = new Worker("/dist/ts/check-worker.js", { type: "module" });
  w.onerror = () => stop("The type checker could not start");
  w.onmessage = (e) => {
    const request = pending.get(e.data.id);
    pending.delete(e.data.id);
    if (e.data.error) request?.reject(new Error(e.data.error));
    else request?.resolve(e.data.prepared);
  };
  return w;
}

function prepare(lesson: Lesson, code: string): Promise<Prepared> {
  worker ??= start();
  const id = ++seq;
  const timer = setTimeout(stop, TYPES_TIMEOUT_MS, "Type check took too long");
  return new Promise<Prepared>((resolve, reject) => {
    pending.set(id, { resolve, reject });
    worker!.postMessage({ id, lesson, code });
  }).finally(() => clearTimeout(timer));
}

// Fetched by the page (the service worker can serve it offline) and handed to the iframe,
// which has an opaque origin and cannot load it itself.
let runtime: Promise<string> | null = null;
const loadRuntime = () =>
  (runtime ??= fetch("/dist/ts/frame.js")
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`test runtime: HTTP ${r.status}`))))
    .catch((error) => { runtime = null; throw error; }));

async function test({ modules, entry }: Prepared): Promise<Report> {
  const source = await loadRuntime();
  const frame = document.createElement("iframe");
  // No same-origin: lesson code cannot reach this page or its storage.
  // allow-forms: without it a submit event never fires, and the form lessons cannot pass.
  frame.sandbox.add("allow-scripts", "allow-forms");
  frame.title = "test runner";
  frame.style.cssText = "position:fixed;left:-10000px;width:800px;height:600px;border:0";
  frame.srcdoc = `<!doctype html><body><script>addEventListener("message",function boot(e){removeEventListener("message",boot);(0,eval)(e.data)})<\/script>`;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let listener: (e: MessageEvent) => void = () => {};
  try {
    return await new Promise<Report>((resolve) => {
      timer = setTimeout(resolve, TESTS_TIMEOUT_MS, { ok: false, output: "Stopped: the tests did not finish (endless loop?)" });
      listener = (e) => { if (e.source === frame.contentWindow && e.data?.report) resolve(e.data.report); };
      addEventListener("message", listener);
      frame.onload = () => {
        frame.contentWindow!.postMessage(source, "*");
        frame.contentWindow!.postMessage({ modules, entry }, "*");
      };
      document.body.append(frame);
    });
  } finally {
    clearTimeout(timer);
    removeEventListener("message", listener);
    frame.remove();
  }
}

export async function check(lesson: Lesson, code: string): Promise<Result> {
  const prepared = await prepare(lesson, code);
  const report = await test(prepared);
  return { pass: prepared.types.ok && report.ok, types: prepared.types, test: report };
}

/** Load the compiler and runtime ahead of the first Check. */
export const warmUp = (lesson: Lesson) => Promise.all([prepare(lesson, lesson.starter), loadRuntime()]);
