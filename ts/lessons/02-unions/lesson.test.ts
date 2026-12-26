import { expect, test } from "bun:test";
import type { Equal, Expect } from "../../shared/types";
import { area, type Shape } from "./exercise";

type _kinds = Expect<Equal<Shape["kind"], "circle" | "rect" | "triangle">>;

test("area", () => {
  expect(area({ kind: "rect", w: 2, h: 3 })).toBe(6);
  expect(area({ kind: "triangle", base: 4, height: 3 })).toBe(6);
  expect(area({ kind: "circle", r: 1 })).toBeCloseTo(Math.PI);
});
