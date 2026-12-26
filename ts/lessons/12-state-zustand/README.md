# 12 · Zustand (small external store)
No provider. Components pick a slice with a selector and re-render only when it changes.

```ts
const useStore = create<State>()((set) => ({ n: 0, inc: () => set((s) => ({ n: s.n + 1 })) }));
const n = useStore((s) => s.n);
```
**Exercise:** same cart with a Zustand store.
