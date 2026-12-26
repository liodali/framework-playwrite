# 06 · `unknown`, runtime validation, async
Types disappear at runtime. Data from a network is `unknown` until you check it.

```ts
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const results = await Promise.allSettled(ids.map(load)); // one failure does not lose the rest
```
**Exercise:** `parseUser` must throw on bad data; `loadUsers` loads in parallel and keeps only the good ones.
