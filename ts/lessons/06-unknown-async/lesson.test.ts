import { expect, test } from "bun:test";
import { loadUsers, parseUser } from "./exercise";

test("parseUser rejects bad data", () => {
  expect(() => parseUser({ id: "1", name: "x" })).toThrow();
  expect(() => parseUser(null)).toThrow();
});

test("loadUsers skips failures", async () => {
  const users = await loadUsers([1, 2, 3], async (id) => {
    if (id === 2) throw new Error("down");
    return { id, name: `u${id}` };
  });
  expect(users.map((u) => u.id)).toEqual([1, 3]);
});
