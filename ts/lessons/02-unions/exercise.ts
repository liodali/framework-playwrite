export type Shape = { kind: string }; // TODO: a union of three shapes

export function area(shape: Shape): number {
  return 0; // TODO: switch on shape.kind, with a `never` check
}
