# Conditional types

summary-hint: `Unwrap` calls itself while `T` is a `Promise`. `Params` matches `:name/rest` with `infer` and recurses on the rest. `buildUrl` is one `replace` with a regex.

## 05a-conditional: A if for types
`A extends B ? X : Y` chooses a type. Given a union, it runs once per member and joins the results: it **distributes**.

### syntax
```ts
type IsString<T> = T extends string ? "yes" : "no";
type A = IsString<"a">;          // "yes"
type B = IsString<string | 1>;   // "yes" | "no"

type NoNull<T> = T extends null | undefined ? never : T;
```
### task
`ToArray<string | number>` must give `string[] | number[]`. `OnlyNumbers<T>` keeps just the numbers of a union.
### hint
`T extends unknown ? T[] : never` distributes. For the second, `T extends number ? T : never`.
### starter
```ts
export type ToArray<T> = unknown; // TODO
export type OnlyNumbers<T> = unknown; // TODO
```
### solution
```ts
export type ToArray<T> = T extends unknown ? T[] : never;
export type OnlyNumbers<T> = T extends number ? T : never;
```
### test
```ts
import type { Equal, Expect } from "../../shared/types";
import type { OnlyNumbers, ToArray } from "./exercise";

type _one = Expect<Equal<ToArray<string>, string[]>>;
type _union = Expect<Equal<ToArray<string | number>, string[] | number[]>>;
type _numbers = Expect<Equal<OnlyNumbers<1 | "a" | 2>, 1 | 2>>;
```

## 05b-infer: infer a part
Inside `extends`, `infer U` names a part of the matched type, so you can pull it out.

### syntax
```ts
type Elem<T> = T extends (infer U)[] ? U : T;
type Ret<T> = T extends (...args: never[]) => infer R ? R : never;
type Value<T> = T extends Promise<infer V> ? V : T;
```
### task
`FirstArg<F>` is the type of a function's first parameter, and `never` if `F` is not a function.
### hint
Match `(first: infer A, ...rest: never[]) => unknown`.
### starter
```ts
export type FirstArg<F> = unknown; // TODO
```
### solution
```ts
export type FirstArg<F> = F extends (first: infer A, ...rest: never[]) => unknown ? A : never;
```
### test
```ts
import type { Equal, Expect } from "../../shared/types";
import type { FirstArg } from "./exercise";

type _two = Expect<Equal<FirstArg<(id: number, name: string) => void>, number>>;
type _one = Expect<Equal<FirstArg<(s: string) => void>, string>>;
type _none = Expect<Equal<FirstArg<string>, never>>;
```

## 05c-template-literals: Template literal types
String types can be built from parts, and taken apart again with `infer`.

### syntax
```ts
type Id = `user-${number}`;            // "user-1" fits, "user-x" does not
type Handler = `on${"Click" | "Key"}`; // "onClick" | "onKey"
type Ext<S> = S extends `${string}.${infer E}` ? E : never;
```
### task
A `Route` is GET or POST, a space, then a path starting with "/". `MethodOf<R>` extracts the method.
### hint
Join the union of methods, a space, a slash and `${string}`. To extract, match `infer M` before the space.
### starter
```ts
export type Route = string; // TODO
export type MethodOf<R extends string> = unknown; // TODO
```
### solution
```ts
export type Route = `${"GET" | "POST"} /${string}`;
export type MethodOf<R extends string> = R extends `${infer M} ${string}` ? M : never;
```
### test
```ts
import type { Equal, Expect } from "../../shared/types";
import type { MethodOf, Route } from "./exercise";

const ok: Route = "GET /users";
// @ts-expect-error not an allowed method
const method: Route = "PATCH /users";
// @ts-expect-error the path starts with a slash
const slash: Route = "GET users";
type _method = Expect<Equal<MethodOf<"POST /x">, "POST">>;
```
