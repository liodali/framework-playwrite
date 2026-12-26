export type MyPick<T, K extends keyof T> = unknown; // TODO
export type Getters<T> = unknown; // TODO: { name: string } -> { getName: () => string }
export type DeepReadonly<T> = unknown; // TODO: recursive (functions stay as they are)
