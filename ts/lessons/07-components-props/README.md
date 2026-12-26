# 07 · Components, props, lists
A component is a function: props in, UI out. Props are read-only. Lists need a stable `key`.

```tsx
type Props = { title: string; children?: React.ReactNode };
function Card({ title, children }: Props) { return <section><h2>{title}</h2>{children}</section>; }
{users.map(u => <li key={u.id}>{u.name}</li>)}
```
**Exercise:** `App` renders one `<li>` per todo, adds " ✓" to done ones, and shows "Nothing to do" when empty.
