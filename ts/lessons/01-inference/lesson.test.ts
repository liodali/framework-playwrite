import { expect, test } from "bun:test";
import type { Equal, Expect } from "../../shared/types";
import { isRole, limits, type Role } from "./exercise";

type _role = Expect<Equal<Role, "admin" | "editor" | "viewer">>;
type _keys = Expect<Equal<keyof typeof limits, Role>>;

test("isRole", () => {
  expect(isRole("admin")).toBe(true);
  expect(isRole("root")).toBe(false);
});
