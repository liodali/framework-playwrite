# Unions & narrowing

summary-hint: Write three object types with a `kind` field, join them with `|`, then `switch (shape.kind)` with a `never` default.

## 02a-typeof: Narrowing with typeof
A `string | number` only allows what both have. Check which one you hold, and inside that branch TypeScript **narrows** the type.

### syntax
```ts
function show(v: string | number) {
  if (typeof v === "string") return v.toUpperCase(); // v: string
  return v.toFixed(2);                               // v: number
}
Array.isArray(x);      // narrows to an array
x instanceof Date;     // narrows to Date
```
### task
`length(value)` returns the characters of a string, the items of an array, or the digits of a number.
### hint
Handle `typeof value === "number"` first with `String(value).length`. Strings and arrays both have `.length`.
### starter
```ts
export function length(value: string | number | string[]): number {
  return value.length; // TODO: numbers have no length
}
```
### solution
```ts
export function length(value: string | number | string[]): number {
  if (typeof value === "number") return String(value).length;
  return value.length;
}
```
### test
```ts
import { expect, test } from "bun:test";
import { length } from "./exercise";

test("length", () => {
  expect(length("abc")).toBe(3);
  expect(length(["a"])).toBe(1);
  expect(length(1234)).toBe(4);
});
```

## 02b-discriminated: Discriminated unions
Give every variant a literal field with the same name, the **discriminant**. Checking it narrows to that variant, so you cannot read a field that is not there.

### syntax
```ts
type Load =
  | { status: "loading" }
  | { status: "done"; data: string }
  | { status: "failed"; error: string };

function text(s: Load) {
  if (s.status === "done") return s.data; // only here is there data
  return s.status;
}
```
### task
Make `Payment` either a card (`method: "card"` with `last4: string`) or cash (`method: "cash"`). `summary` returns "card ending 4242" or "cash".
### hint
Check `p.method === "card"` before reading `p.last4`.
### starter
```ts
export type Payment = { method: string; last4?: string }; // TODO: two variants

export function summary(p: Payment): string {
  return ""; // TODO
}
```
### solution
```ts
export type Payment = { method: "card"; last4: string } | { method: "cash" };

export function summary(p: Payment): string {
  return p.method === "card" ? `card ending ${p.last4}` : "cash";
}
```
### test
```ts
import { expect, test } from "bun:test";
import type { Equal, Expect } from "../../shared/types";
import { summary, type Payment } from "./exercise";

type _method = Expect<Equal<Payment["method"], "card" | "cash">>;
// @ts-expect-error cash has no digits
const extra: Payment = { method: "cash", last4: "1111" };
// @ts-expect-error a card needs its digits
const missing: Payment = { method: "card" };

test("summary", () => {
  expect(summary({ method: "card", last4: "4242" })).toBe("card ending 4242");
  expect(summary({ method: "cash" })).toBe("cash");
});
```

## 02c-never: Exhaustive switch
When every case is handled, nothing is left: the value has type `never`. Assigning it to a `never` variable turns a forgotten case into a compile error.

### syntax
```ts
switch (shape.kind) {
  case "circle": return 1;
  case "square": return 2;
  default: {
    const unreachable: never = shape; // errors if a case is missing
    return unreachable;
  }
}
```
### task
Handle every `Light` in `next`: red, then green, then amber, then red again.
### hint
One `case` per color, each returning the next one. Keep the `default`.
### starter
```ts
export type Light = "red" | "amber" | "green";

export function next(light: Light): Light {
  switch (light) {
    case "red": return "green";
    default: {
      const unreachable: never = light; // TODO: handle the other colors above
      return unreachable;
    }
  }
}
```
### solution
```ts
export type Light = "red" | "amber" | "green";

export function next(light: Light): Light {
  switch (light) {
    case "red": return "green";
    case "green": return "amber";
    case "amber": return "red";
    default: {
      const unreachable: never = light;
      return unreachable;
    }
  }
}
```
### test
```ts
import { expect, test } from "bun:test";
import { next } from "./exercise";

test("cycles", () => {
  expect(next("red")).toBe("green");
  expect(next("green")).toBe("amber");
  expect(next("amber")).toBe("red");
});
```
