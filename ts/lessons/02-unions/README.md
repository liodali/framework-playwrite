# 02 · Discriminated unions and exhaustive checks
Model states so impossible ones cannot exist. A shared literal field lets TS narrow.

```ts
type Result = { ok: true; data: string } | { ok: false; error: Error };
function show(r: Result) { return r.ok ? r.data : r.error.message; }

// exhaustive: adding a new variant becomes a compile error
default: { const never: never = shape; return never; }
```
**Exercise:** define `Shape` (circle `r`, rect `w`,`h`, triangle `base`,`height`) and `area`.
