// What the browser type-check knows about `bun:test`: exactly what runtime.ts implements.
declare module "bun:test" {
  type Matchers = {
    toBe(expected: unknown): void;
    toEqual(expected: unknown): void;
    toBeCloseTo(expected: number, digits?: number): void;
    toBeDefined(): void;
    toBeNull(): void;
    toThrow(): void;
  };
  export function test(name: string, fn: () => unknown): void;
  export function expect(actual: unknown): Matchers & { not: Matchers };
}
