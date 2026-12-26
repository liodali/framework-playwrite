# Generics

summary-hint: `groupBy<T, K extends PropertyKey>` returns `Partial<Record<K, T[]>>`. In `Emitter`, make `on` and `emit` generic over `E extends keyof Events`.

## 03a-generic-functions: A generic function
A **type parameter** `<T>` remembers what came in, so the output can have the same type. With `any` that information is lost.

### syntax
```ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}
first([1, 2]);   // number | undefined
first(["a"]);    // string | undefined
```
### task
Make `last` (the last item or `undefined`) and `wrap` (puts a value in an array) generic.
### hint
`items.at(-1)` reads from the end. `wrap` is `<T>(value: T): T[]`.
### starter
```ts
export function last(items: any[]): any {
  // TODO: make it generic
}

export function wrap(value: any): any {
  // TODO
}
```
### solution
```ts
export function last<T>(items: T[]): T | undefined {
  return items.at(-1);
}

export function wrap<T>(value: T): T[] {
  return [value];
}
```
### test
```ts
import { expect, test } from "bun:test";
import type { Equal, Expect } from "../../shared/types";
import { last, wrap } from "./exercise";

const number_ = () => last([1, 2, 3]);
const strings = () => wrap("a");
type _last = Expect<Equal<ReturnType<typeof number_>, number | undefined>>;
type _wrap = Expect<Equal<ReturnType<typeof strings>, string[]>>;

test("last and wrap", () => {
  expect(number_()).toBe(3);
  expect(last([])).toBe(undefined);
  expect(strings()).toEqual(["a"]);
});
```

## 03b-constraints: Constraints with extends
`T extends Something` limits which types are allowed, and lets you use what `Something` guarantees.

### syntax
```ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
longest("abc", "de");  // string
longest(1, 2);         // Error: a number has no length
```
### task
`byId` must accept any items with a numeric `id` and return that same item type, so extra fields are not lost.
### hint
`<T extends { id: number }>(items: T[], id: number): T | undefined`, then `items.find`.
### starter
```ts
export function byId(items: { id: number }[], id: number): { id: number } | undefined {
  return undefined; // TODO
}
```
### solution
```ts
export function byId<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find((item) => item.id === id);
}
```
### test
```ts
import { expect, test } from "bun:test";
import type { Equal, Expect } from "../../shared/types";
import { byId } from "./exercise";

const users = [{ id: 1, name: "Ada" }, { id: 2, name: "Linus" }];
const found = () => byId(users, 2);
type _kept = Expect<Equal<ReturnType<typeof found>, { id: number; name: string } | undefined>>;
// @ts-expect-error items need a numeric id
const wrong = () => byId([{ name: "x" }], 1);

test("byId", () => {
  expect(found()?.name).toBe("Linus");
  expect(byId(users, 9)).toBe(undefined);
});
```

## 03c-keyof: keyof in generics
`keyof T` is the union of the property names of `T`. `K extends keyof T` accepts only real keys, and `T[K]` is the type of that property.

### syntax
```ts
type User = { id: number; name: string };
type Key = keyof User;       // "id" | "name"
type Name = User["name"];    // string

function get<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
```
### task
`pluck(items, key)` returns that property of every item, with the right type, and rejects unknown keys.
### hint
`<T, K extends keyof T>(items: T[], key: K): T[K][]`, then `items.map`.
### starter
```ts
export function pluck(items: any[], key: string): any[] {
  return []; // TODO
}
```
### solution
```ts
export function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}
```
### test
```ts
import { expect, test } from "bun:test";
import type { Equal, Expect } from "../../shared/types";
import { pluck } from "./exercise";

const users = [{ id: 1, name: "Ada" }];
const names = () => pluck(users, "name");
type _names = Expect<Equal<ReturnType<typeof names>, string[]>>;
// @ts-expect-error not a key of the items
const wrong = () => pluck(users, "email");

test("pluck", () => expect(names()).toEqual(["Ada"]));
```
