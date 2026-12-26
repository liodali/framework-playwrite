// The TypeScript compiler is large and slow to start, so it lives off the main thread.
import { build, createChecker, type Files, type Lesson } from "../engine/check";

const loaded = fetch("/dist/ts/files.json")
  .then((r) => (r.ok ? (r.json() as Promise<Files>) : Promise.reject(new Error(`types: HTTP ${r.status}`))))
  .then((files) => ({ files, check: createChecker(files) }));

onmessage = async (e: MessageEvent<{ id: number; kind: "check" | "build"; lesson: Lesson; code: string }>) => {
  const { id, kind, lesson, code } = e.data;
  try {
    const { files, check } = await loaded;
    postMessage({ id, result: kind === "check" ? check(lesson, code) : build(files, lesson, code) });
  } catch (error) {
    postMessage({ id, error: error instanceof Error ? error.message : String(error) });
  }
};
