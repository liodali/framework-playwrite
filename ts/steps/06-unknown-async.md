# unknown & async

summary-hint: In `parseUser`, check the type of `id` and `name` and `throw` otherwise. In `loadUsers`, use `Promise.allSettled` and keep the fulfilled values.

## 06a-unknown: unknown and type guards
`any` switches checking off. `unknown` is the safe version: you must check before you use it. A **type guard** is a function returning `v is Type`.

### syntax
```ts
function isString(v: unknown): v is string {
  return typeof v === "string";
}
const data: unknown = JSON.parse(text);
if (isString(data)) data.toUpperCase(); // narrowed to string
```
### task
Make `isPoint` a real guard for `{ x: number; y: number }`: reject `null`, missing fields and wrong types.
### hint
Check `typeof v === "object"`, `v !== null`, then `"x" in v && typeof v.x === "number"`, and the same for `y`.
### starter
```ts
export type Point = { x: number; y: number };

export function isPoint(v: unknown): v is Point {
  return true; // TODO: actually check
}
```
### solution
```ts
export type Point = { x: number; y: number };

export function isPoint(v: unknown): v is Point {
  return typeof v === "object" && v !== null && "x" in v && "y" in v
    && typeof v.x === "number" && typeof v.y === "number";
}
```
### test
```ts
import { expect, test } from "bun:test";
import { isPoint } from "./exercise";

test("isPoint", () => {
  expect(isPoint({ x: 1, y: 2 })).toBe(true);
  expect(isPoint(null)).toBe(false);
  expect(isPoint({ x: 1 })).toBe(false);
  expect(isPoint({ x: "1", y: 2 })).toBe(false);
});
```

## 06b-async: async and await
An `async` function returns a `Promise`. `await` waits for one and gives its value. A rejected promise throws, so `try` / `catch` handles it.

### syntax
```ts
async function title(id: number): Promise<string> {
  try {
    const post = await fetchPost(id);
    return post.title;
  } catch {
    return "unknown";
  }
}
```
### task
`safeName(load)` returns the loaded name in upper case, or "ANONYMOUS" if loading fails.
### hint
Put the `await` inside `try`, and return the fallback from `catch`.
### starter
```ts
export async function safeName(load: () => Promise<string>): Promise<string> {
  return ""; // TODO
}
```
### solution
```ts
export async function safeName(load: () => Promise<string>): Promise<string> {
  try {
    return (await load()).toUpperCase();
  } catch {
    return "ANONYMOUS";
  }
}
```
### test
```ts
import { expect, test } from "bun:test";
import { safeName } from "./exercise";

test("name", async () => expect(await safeName(async () => "ada")).toBe("ADA"));
test("failure", async () => {
  expect(await safeName(async () => { throw new Error("x"); })).toBe("ANONYMOUS");
});
```

## 06c-parallel: Running in parallel
`await` inside a loop runs one at a time. Start all the promises first, then await them together. `Promise.all` fails on the first error; `Promise.allSettled` reports each one.

### syntax
```ts
const [a, b] = await Promise.all([loadA(), loadB()]);

const results = await Promise.allSettled(ids.map(load));
for (const r of results) {
  if (r.status === "fulfilled") use(r.value);
  else log(r.reason);
}
```
### task
`totalLength(loaders)` runs every loader **in parallel** and returns the total length of their strings.
### hint
`await Promise.all(loaders.map((load) => load()))`, then `reduce`.
### starter
```ts
export async function totalLength(loaders: (() => Promise<string>)[]): Promise<number> {
  return 0; // TODO
}
```
### solution
```ts
export async function totalLength(loaders: (() => Promise<string>)[]): Promise<number> {
  const texts = await Promise.all(loaders.map((load) => load()));
  return texts.reduce((sum, text) => sum + text.length, 0);
}
```
### test
```ts
import { expect, test } from "bun:test";
import { totalLength } from "./exercise";

test("adds the lengths", async () => {
  expect(await totalLength([async () => "ab", async () => "cde"])).toBe(5);
});

test("starts them together", async () => {
  const log: string[] = [];
  const loader = (name: string) => async () => {
    log.push("start " + name);
    await new Promise((resolve) => setTimeout(resolve, 5));
    log.push("end " + name);
    return name;
  };
  await totalLength([loader("a"), loader("b")]);
  expect(log.slice(0, 2)).toEqual(["start a", "start b"]);
});
```
