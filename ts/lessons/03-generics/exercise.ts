export function groupBy(items: any[], key: (item: any) => any): any {
  return {}; // TODO: generics <T, K extends PropertyKey>, return Partial<Record<K, T[]>>
}

export class Emitter<Events extends Record<string, unknown>> {
  // TODO: `on` and `emit` must accept only known events with the right payload
  on(event: string, handler: (payload: any) => void): void {}
  emit(event: string, payload: any): void {}
}
