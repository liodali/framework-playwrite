# Inference & literals

summary-hint: Add `as const` to `ROLES`, put `satisfies Record<Role, number>` on `limits`, and give the guard the return type `value is Role`.

## 01a-annotations: Annotate inputs, infer the rest
TypeScript **infers** types from values, so most variables need no annotation. Function parameters cannot be inferred: write `name: type`. The return type is inferred from `return`.

### syntax
```ts
let count = 3;                  // number, inferred
let title = "Hello";            // string
const tags: string[] = [];      // annotate when there is nothing to infer from

function double(n: number) {    // returns number, inferred
  return n * 2;
}
function greet(name: string, excited = false) {}  // a default makes it optional
```
### task
Write `area(width, height)` returning their product. Give `label` a `name: string` and a `count` that defaults to 1, returning text such as "apple x2".
### hint
A default value such as `count = 1` makes the parameter optional and types it as `number` for free.
### starter
```ts
// TODO: type the parameters and write both functions
export function area(width, height) {}

export function label(name) {}
```
### solution
```ts
export function area(width: number, height: number) {
  return width * height;
}

export function label(name: string, count = 1) {
  return `${name} x${count}`;
}
```
### test
```ts
import { expect, test } from "bun:test";
import type { Equal, Expect } from "../../shared/types";
import { area, label } from "./exercise";

type _in = Expect<Equal<Parameters<typeof area>, [number, number]>>;
type _out = Expect<Equal<ReturnType<typeof label>, string>>;

test("area", () => expect(area(2, 3)).toBe(6));
test("label", () => {
  expect(label("apple", 2)).toBe("apple x2");
  expect(label("pear")).toBe("pear x1");
});
```

## 01b-literals: Literal types
A `let` can change, so it gets the wide type `string`. A `const` cannot, so it gets the **literal** type `"GET"`. A union of literals limits a value to a fixed set, and typos become compile errors.

### syntax
```ts
let a = "GET";                  // string
const b = "GET";                // "GET"
type Method = "GET" | "POST";   // only these two
let m: Method = "GET";
m = "PATCH";                    // Error
```
### task
Make `Size` allow only "small", "medium" and "large", and let `price(size)` return 1, 2 or 3.
### hint
`type Size = "a" | "b"` declares a union of literals.
### starter
```ts
export type Size = string; // TODO: only the three sizes

export function price(size: Size): number {
  return 0; // TODO
}
```
### solution
```ts
export type Size = "small" | "medium" | "large";

export function price(size: Size): number {
  return size === "small" ? 1 : size === "medium" ? 2 : 3;
}
```
### test
```ts
import { expect, test } from "bun:test";
import type { Equal, Expect } from "../../shared/types";
import { price, type Size } from "./exercise";

type _size = Expect<Equal<Size, "small" | "medium" | "large">>;

test("price", () => {
  expect(price("small")).toBe(1);
  expect(price("medium")).toBe(2);
  expect(price("large")).toBe(3);
});
```

## 01c-as-const: as const and typeof
`as const` keeps every literal and makes the value readonly. `typeof value` gives its type, and `[number]` gives the union of an array's elements. One list then drives both the code and the types.

### syntax
```ts
const sizes = ["S", "M"] as const;      // readonly ["S", "M"]
type Size = (typeof sizes)[number];     // "S" | "M"

const config = { retries: 3 } as const; // { readonly retries: 3 }
```
### task
Keep the literals of `COLORS`, derive `Color` from it, and make `isFirst(color)` true for the first color of the list.
### hint
`(typeof COLORS)[number]`. The parentheses matter.
### starter
```ts
export const COLORS = ["red", "green", "blue"]; // TODO
export type Color = string; // TODO: derive from COLORS

export function isFirst(color: Color): boolean {
  return false; // TODO
}
```
### solution
```ts
export const COLORS = ["red", "green", "blue"] as const;
export type Color = (typeof COLORS)[number];

export function isFirst(color: Color): boolean {
  return color === COLORS[0];
}
```
### test
```ts
import { expect, test } from "bun:test";
import type { Equal, Expect } from "../../shared/types";
import { COLORS, isFirst, type Color } from "./exercise";

type _list = Expect<Equal<typeof COLORS, readonly ["red", "green", "blue"]>>;
type _color = Expect<Equal<Color, "red" | "green" | "blue">>;

test("isFirst", () => {
  expect(isFirst("red")).toBe(true);
  expect(isFirst("blue")).toBe(false);
});
```

## 01d-satisfies: satisfies
An annotation `: Type` **replaces** the inferred type, so details are lost. `satisfies Type` only **checks** the value and keeps the precise type.

### syntax
```ts
type Routes = Record<string, string>;

const a: Routes = { home: "/" };
a.typo;                                   // no error: any key is allowed

const b = { home: "/" } satisfies Routes;
b.typo;                                   // Error: no such property
```
### task
Keep `theme` checked against `Record<string, string | number>`, but make `theme.accent` a `string` and `theme.spacing` a `number`.
### hint
Remove the annotation and write `satisfies Record<string, string | number>` after the closing brace.
### starter
```ts
export const theme: Record<string, string | number> = {
  accent: "blue",
  spacing: 8,
};
```
### solution
```ts
export const theme = {
  accent: "blue",
  spacing: 8,
} satisfies Record<string, string | number>;
```
### test
```ts
import { expect, test } from "bun:test";
import type { Equal, Expect } from "../../shared/types";
import { theme } from "./exercise";

type _accent = Expect<Equal<typeof theme.accent, string>>;
type _spacing = Expect<Equal<typeof theme.spacing, number>>;

test("values", () => expect(theme).toEqual({ accent: "blue", spacing: 8 }));
```
