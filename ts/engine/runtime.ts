// Runs a lesson's test file in the current DOM: a CommonJS loader, the libraries the lessons use,
// and the small part of `bun:test` that the lesson tests need.
import * as reduxToolkit from "@reduxjs/toolkit";
import * as reactQuery from "@tanstack/react-query";
import * as testingLibrary from "@testing-library/react";
import * as React from "react";
import * as ReactDOM from "react-dom";
import * as ReactDOMClient from "react-dom/client";
import * as jsxRuntime from "react/jsx-runtime";
import * as reactRedux from "react-redux";
import * as zustand from "zustand";
import * as zustandMiddleware from "zustand/middleware";
import * as zustandReactShallow from "zustand/react/shallow";
import * as zustandShallow from "zustand/shallow";
import type { Files, Report } from "./check";

const libraries: Record<string, unknown> = {
  react: React,
  "react/jsx-runtime": jsxRuntime,
  "react-dom": ReactDOM,
  "react-dom/client": ReactDOMClient,
  "@testing-library/react": testingLibrary,
  "@reduxjs/toolkit": reduxToolkit,
  "react-redux": reactRedux,
  "@tanstack/react-query": reactQuery,
  zustand,
  "zustand/middleware": zustandMiddleware,
  "zustand/shallow": zustandShallow,
  "zustand/react/shallow": zustandReactShallow,
};

const TEST_TIMEOUT_MS = 5000;

export const show = (value: unknown): string => {
  if (typeof value === "function") return `[function ${value.name}]`;
  if (value === undefined) return "undefined";
  try { return JSON.stringify(value) ?? String(value); } catch { return String(value); }
};

const equals = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((k) => equals((a as any)[k], (b as any)[k]));
};

const threw = (fn: () => unknown) => {
  try { fn(); return false; } catch { return true; }
};

function matchers(actual: any, negated: boolean) {
  const assert = (pass: boolean, expectation: string) => {
    if (pass === negated) throw new Error(`Expected ${show(actual)} ${negated ? "not " : ""}${expectation}`);
  };
  return {
    toBe: (expected: unknown) => assert(Object.is(actual, expected), `to be ${show(expected)}`),
    toEqual: (expected: unknown) => assert(equals(actual, expected), `to equal ${show(expected)}`),
    toBeCloseTo: (expected: number, digits = 2) => assert(Math.abs(actual - expected) < 10 ** -digits / 2, `to be close to ${expected}`),
    toBeDefined: () => assert(actual !== undefined, "to be defined"),
    toBeNull: () => assert(actual === null, "to be null"),
    toThrow: () => assert(threw(actual), "to throw"),
  };
}

/** A console that hands each line to `print`, at most 200 of them. */
export function capture(print: (line: string) => void): Console {
  let lines = 0;
  const write = (...args: unknown[]) => {
    if (lines++ < 200) print(args.map((a) => (typeof a === "string" ? a : show(a))).join(" "));
  };
  return { ...console, log: write, info: write, warn: write, error: write, debug: write };
}

/** CommonJS over the transpiled modules. `guard` is what every loop body calls. */
export function createLoader(modules: Files, guard: () => void, console_: Console, builtins: Record<string, unknown> = {}) {
  const available = { ...libraries, ...builtins };
  const loaded = new Map<string, { exports: any }>();
  const load = (path: string): any => {
    let module = loaded.get(path);
    if (!module) {
      loaded.set(path, (module = { exports: {} }));
      const require = (name: string) => {
        if (Object.hasOwn(available, name)) return available[name];
        if (name.startsWith(".")) {
          const base = new URL(name, `file://${path}`).pathname;
          const found = [base, `${base}.ts`, `${base}.tsx`].find((p) => p in modules);
          if (found) return load(found);
        }
        throw new Error(`Cannot find module "${name}"`);
      };
      new Function("require", "module", "exports", "__guard", "console", modules[path]!)(require, module, module.exports, guard, console_);
    }
    return module.exports;
  };
  return load;
}

export async function runTests(modules: Files, entry: string): Promise<Report> {
  const tests: { name: string; fn: () => unknown }[] = [];
  const log: string[] = [];
  let failed = 0;
  let deadline = 0;
  const startClock = () => { deadline = Date.now() + TEST_TIMEOUT_MS; };
  const guard = () => {
    if (Date.now() > deadline) throw new Error(`Stopped after ${TEST_TIMEOUT_MS / 1000}s (endless loop?)`);
  };

  const bunTest = {
    test: (name: string, fn: () => unknown) => void tests.push({ name, fn }),
    expect: (actual: unknown) => ({ ...matchers(actual, false), not: matchers(actual, true) }),
  };

  const load = createLoader(modules, guard, capture((line) => log.push(line)), { "bun:test": bunTest });

  const reason = (error: unknown) => (error instanceof Error ? error.message : String(error)).slice(0, 3000).replace(/\n/g, "\n    ");
  const fail = (name: string, error: unknown) => { failed++; log.push(`✗ ${name}\n    ${reason(error)}`); };
  // Errors React or a timer raises outside the test function.
  const onUncaught = (event: any) => { event.preventDefault?.(); fail("uncaught error", event.error ?? event.reason ?? event.message); };
  addEventListener("error", onUncaught);
  addEventListener("unhandledrejection", onUncaught);
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

  try {
    startClock();
    load(entry);
    for (const { name, fn } of tests) {
      startClock();
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([
          fn(),
          new Promise((_, reject) => { timer = setTimeout(reject, TEST_TIMEOUT_MS, new Error(`Timed out after ${TEST_TIMEOUT_MS / 1000}s`)); }),
        ]);
        log.push(`✓ ${name}`);
      } catch (error) {
        fail(name, error);
      } finally {
        clearTimeout(timer);
        try { testingLibrary.cleanup(); } catch (error) { fail(`${name} (cleanup)`, error); }
      }
    }
    log.push(`${tests.length} test(s), ${failed} failure(s)`);
  } catch (error) {
    fail("could not load the lesson", error);
  } finally {
    removeEventListener("error", onUncaught);
    removeEventListener("unhandledrejection", onUncaught);
  }
  return { ok: failed === 0, output: log.join("\n").slice(-20_000) };
}
