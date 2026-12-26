import { expect, test } from "bun:test";
import type { Equal, Expect } from "../../shared/types";
import { buildUrl, type Params, type Unwrap } from "./exercise";

type _u = Expect<Equal<Unwrap<Promise<Promise<number>>>, number>>;
type _p = Expect<Equal<Params<"/users/:id/posts/:postId">, "id" | "postId">>;

test("buildUrl", () => {
  expect(buildUrl("/users/:id/posts/:postId", { id: "1", postId: "9" })).toBe("/users/1/posts/9");
});
