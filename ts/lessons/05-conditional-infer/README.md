# 05 · Conditional types, `infer`, template literals
`A extends B ? X : Y` is an if for types; `infer` captures a part; unions distribute.

```ts
type Elem<T> = T extends (infer U)[] ? U : T;
type NoNull<T> = T extends null | undefined ? never : T;
type Head<S> = S extends `${infer H}.${string}` ? H : S;
```
**Exercise:** unwrap nested promises, and extract route params: `"/users/:id/posts/:postId"` → `"id" | "postId"`.
