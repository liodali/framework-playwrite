export type Unwrap<T> = unknown; // TODO: Promise<Promise<number>> -> number
export type Params<Path extends string> = string; // TODO: recursive template literal type

export function buildUrl<P extends string>(path: P, params: Record<Params<P>, string>): string {
  return path; // TODO: replace each :name
}
