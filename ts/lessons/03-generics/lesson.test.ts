import { expect, test } from "bun:test";
import type { Equal, Expect } from "../../shared/types";
import { Emitter, groupBy } from "./exercise";

const parity = () => groupBy([1, 2, 3], (n) => (n % 2 ? "odd" : "even"));
type _g = Expect<Equal<ReturnType<typeof parity>, Partial<Record<"odd" | "even", number[]>>>>;

test("groupBy", () => expect(parity()).toEqual({ odd: [1, 3], even: [2] }));

test("emitter", () => {
  const bus = new Emitter<{ login: { user: string } }>();
  const seen: string[] = [];
  bus.on("login", (p) => seen.push(p.user));
  bus.emit("login", { user: "ada" });
  // @ts-expect-error unknown event
  bus.emit("logout", {});
  // @ts-expect-error wrong payload
  bus.emit("login", { user: 1 });
  expect(seen[0]).toBe("ada");
});
