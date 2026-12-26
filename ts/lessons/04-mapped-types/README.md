# 04 · keyof, mapped types, key remapping
Build new types by looping over the keys of another.

```ts
type Optional<T> = { [K in keyof T]?: T[K] };                 // Partial
type Mutable<T>  = { -readonly [K in keyof T]: T[K] };
type Nullable<T> = { [K in keyof T]: T[K] | null };
type Prefixed<T> = { [K in keyof T as `x_${string & K}`]: T[K] };
```
**Exercise:** write `MyPick`, `Getters` and `DeepReadonly`.
