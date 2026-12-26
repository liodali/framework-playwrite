# 01 · Inference, literals, `as const`, `satisfies`
TypeScript infers types; annotate function inputs, let the rest follow.

```ts
let a = "GET";            // string  (can change)
const b = "GET";          // "GET"   (literal)
const c = ["GET"] as const; // readonly ["GET"]
type Method = (typeof c)[number];            // "GET"
const cfg = { port: 80 } satisfies Record<string, number>; // checked, keys kept
```
**Exercise:** make `ROLES` a readonly tuple, derive `Role` from it, keep `limits` keys precise while requiring every role.
