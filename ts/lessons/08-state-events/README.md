# 08 · State and events
`useState` remembers a value; setting it re-renders. Never mutate: create a new value.
Do not store what you can compute.

```tsx
const [items, setItems] = useState<string[]>([]);
setItems(prev => [...prev, text]);   // not items.push(text)
const count = items.length;          // derived, not state
<input value={text} onChange={e => setText(e.target.value)} />
```
**Exercise:** an input and "Add" button. Add trimmed, non-empty names to a list, clear the input, show "Total: N".
