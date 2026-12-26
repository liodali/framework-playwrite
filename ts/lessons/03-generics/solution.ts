export function groupBy<T, K extends PropertyKey>(items: T[], key: (item: T) => K): Partial<Record<K, T[]>> {
  const out: Partial<Record<K, T[]>> = {};
  for (const item of items) (out[key(item)] ??= []).push(item);
  return out;
}

export class Emitter<Events extends Record<string, unknown>> {
  private handlers: { [E in keyof Events]?: ((payload: Events[E]) => void)[] } = {};

  on<E extends keyof Events>(event: E, handler: (payload: Events[E]) => void): void {
    (this.handlers[event] ??= []).push(handler);
  }

  emit<E extends keyof Events>(event: E, payload: Events[E]): void {
    this.handlers[event]?.forEach((h) => h(payload));
  }
}
