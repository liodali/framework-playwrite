export type Unwrap<T> = T extends Promise<infer U> ? Unwrap<U> : T;

export type Params<Path extends string> = Path extends `${string}:${infer Rest}`
  ? Rest extends `${infer Name}/${infer Tail}` ? Name | Params<`/${Tail}`> : Rest
  : never;

export function buildUrl<P extends string>(path: P, params: Record<Params<P>, string>): string {
  const values: Record<string, string> = params;
  return path.replace(/:(\w+)/g, (_, name: string) => values[name] ?? "");
}
