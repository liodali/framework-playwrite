import type { Equal, Expect } from "../../shared/types";
import type { DeepReadonly, Getters, MyPick } from "./exercise";

type User = { name: string; age: number };
type _pick = Expect<Equal<MyPick<User, "name">, { name: string }>>;
type _get = Expect<Equal<Getters<User>, { getName: () => string; getAge: () => number }>>;
type _ro = Expect<Equal<DeepReadonly<{ a: { b: number[] } }>, { readonly a: { readonly b: readonly number[] } }>>;
