// Run a TypeScript exercise, or render a React one, in the current document.
import { createElement, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import type { Files } from "./check";
import { capture, createLoader } from "./runtime";

const LOOP_LIMIT_MS = 2000;

/** Loops may not hold one task longer than the limit; the clock restarts with each new task. */
function taskGuard() {
  let start = 0;
  return () => {
    if (!start) {
      start = Date.now();
      setTimeout(() => { start = 0; });
    } else if (Date.now() - start > LOOP_LIMIT_MS) throw new Error("Stopped: endless loop?");
  };
}

export const describeError = (error: unknown) => `Error: ${error instanceof Error ? error.message : String(error)}`.slice(0, 2000);

export function runScript(modules: Files, exercise: string, log: (line: string) => void) {
  createLoader(modules, taskGuard(), capture(log))(exercise);
}

/** Renders the default export, which every React lesson provides without required props. */
export function renderApp(modules: Files, exercise: string, container: Element, log: (line: string) => void) {
  const App: ComponentType | undefined = createLoader(modules, taskGuard(), capture(log))(exercise).default;
  if (typeof App !== "function") throw new Error("Export a component with `export default` to preview it");
  const root = createRoot(container, {
    onUncaughtError: (error) => log(describeError(error)),
    onCaughtError: (error) => log(describeError(error)),
  });
  root.render(createElement(App));
  return root;
}
