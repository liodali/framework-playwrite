// The TypeScript compiler is large and slow to start, so it lives off the main thread.
import { createChecker, type Files, type Lesson } from "../engine/check";

const checker = fetch("/dist/ts/files.json")
  .then((r) => (r.ok ? (r.json() as Promise<Files>) : Promise.reject(new Error(`types: HTTP ${r.status}`))))
  .then(createChecker);

onmessage = async (e: MessageEvent<{ id: number; lesson: Lesson; code: string }>) => {
  const { id, lesson, code } = e.data;
  try {
    postMessage({ id, prepared: (await checker)(lesson, code) });
  } catch (error) {
    postMessage({ id, error: error instanceof Error ? error.message : String(error) });
  }
};
