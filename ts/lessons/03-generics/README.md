# 03 · Generics and constraints
A generic links input types to output types. `extends` limits what is allowed.

```ts
function first<T>(xs: T[]): T | undefined { return xs[0]; }
function pluck<T, K extends keyof T>(xs: T[], key: K): T[K][] { return xs.map(x => x[key]); }
```
**Exercise:** write `groupBy` (the key function decides the record's keys) and a typed `Emitter<Events>`.
