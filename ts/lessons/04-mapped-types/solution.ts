export type MyPick<T, K extends keyof T> = { [P in K]: T[P] };

export type Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };

export type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> } : T;
