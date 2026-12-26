# 11 · useReducer + Context (built into React)
`useReducer`: all changes go through one pure function and typed actions.
`Context`: any child reads the value without prop passing.
Catch: every consumer re-renders when the value changes.

```tsx
const [state, dispatch] = useReducer(reducer, {});
const Ctx = createContext<Value | null>(null);
<Ctx value={{ state, dispatch }}>…</Ctx>
const value = useContext(Ctx);
```
**Exercise:** same cart, no cart props. Actions are a discriminated union (lesson 02).
