# Mapped types

summary-hint: `MyPick` maps over `K`, `Getters` renames keys with `as`, and `DeepReadonly` is a conditional type that recurses into objects but leaves functions alone.

## 04a-indexed-access: Types from types
Compute a type from another instead of writing it twice. `T["key"]` reads a property type, and `T[keyof T]` is the union of all of them.

### syntax
```ts
type User = { id: number; name: string };
type Keys = keyof User;          // "id" | "name"
type Id = User["id"];            // number
type Values = User[keyof User];  // number | string
```
### task
From `Product`, derive `ProductKey` (its property names), `Price` (the type of `price`) and `Value` (any property type).
### hint
`keyof Product`, `Product["price"]`, `Product[keyof Product]`.
### starter
```ts
export type Product = { sku: string; price: number; inStock: boolean };

export type ProductKey = unknown; // TODO
export type Price = unknown; // TODO
export type Value = unknown; // TODO
```
### solution
```ts
export type Product = { sku: string; price: number; inStock: boolean };

export type ProductKey = keyof Product;
export type Price = Product["price"];
export type Value = Product[keyof Product];
```
### test
```ts
import type { Equal, Expect } from "../../shared/types";
import type { Price, ProductKey, Value } from "./exercise";

type _key = Expect<Equal<ProductKey, "sku" | "price" | "inStock">>;
type _price = Expect<Equal<Price, number>>;
type _value = Expect<Equal<Value, string | number | boolean>>;
```

## 04b-mapped: Mapped types
`[K in keyof T]` loops over the keys of `T` to build a new object type. Add or remove `?` and `readonly` on the way. `Partial` and `Readonly` are written like this.

### syntax
```ts
type Optional<T> = { [K in keyof T]?: T[K] };           // Partial<T>
type Frozen<T>   = { readonly [K in keyof T]: T[K] };   // Readonly<T>
type Loose<T>    = { -readonly [K in keyof T]: T[K] };  // removes readonly
type Flags<T>    = { [K in keyof T]: boolean };
```
### task
Write `Nullable<T>` (every property may also be `null`) and `Mutable<T>` (nothing is readonly).
### hint
`T[K] | null` for the first, `-readonly` for the second.
### starter
```ts
export type Nullable<T> = unknown; // TODO
export type Mutable<T> = unknown; // TODO
```
### solution
```ts
export type Nullable<T> = { [K in keyof T]: T[K] | null };
export type Mutable<T> = { -readonly [K in keyof T]: T[K] };
```
### test
```ts
import type { Equal, Expect } from "../../shared/types";
import type { Mutable, Nullable } from "./exercise";

type _nullable = Expect<Equal<Nullable<{ a: string; b: number }>, { a: string | null; b: number | null }>>;
type _mutable = Expect<Equal<Mutable<{ readonly a: string }>, { a: string }>>;
```

## 04c-key-remapping: Renaming keys with as
`as` inside a mapped type renames each key, often with a template literal type. Mapping a key to `never` removes it.

### syntax
```ts
type Handlers<T> = { [K in keyof T as `on${Capitalize<string & K>}`]: (v: T[K]) => void };
// { click: number }  becomes  { onClick: (v: number) => void }

type OnlyStrings<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };
```
### task
`Setters<T>` turns each property `name: string` into a method `setName: (value: string) => void`.
### hint
Build the key from `set` and `Capitalize<string & K>`. The value is `(value: T[K]) => void`.
### starter
```ts
export type Setters<T> = unknown; // TODO
```
### solution
```ts
export type Setters<T> = { [K in keyof T as `set${Capitalize<string & K>}`]: (value: T[K]) => void };
```
### test
```ts
import type { Equal, Expect } from "../../shared/types";
import type { Setters } from "./exercise";

type _setters = Expect<
  Equal<Setters<{ name: string; age: number }>, { setName: (value: string) => void; setAge: (value: number) => void }>
>;
```
