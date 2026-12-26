# Components & props

summary-hint: Return early when the list is empty. Otherwise map each todo to `<li key={t.id}>` and add `{t.done && " ✓"}`.

## 07a-jsx: Your first component
A component is a function that returns **JSX**, HTML-like syntax inside TypeScript. Its name starts with a capital letter. `{ }` inserts any expression.

### syntax
```tsx
export default function App() {
  const name = "Ada";
  return (
    <>
      <h1 className="title">Hello {name}</h1>
      <p>2 + 2 = {2 + 2}</p>
    </>
  );
}
// <> </> groups elements without adding a <div>
```
### task
Show a heading "Hello Ada" using `name`, and a paragraph "2 items" computed from `items`.
### hint
`<h1>Hello {name}</h1>` and `{items.length} items`, wrapped in `<> </>`.
### starter
```tsx
export default function App() {
  const name = "Ada";
  const items = ["pen", "paper"];
  return <h1>Hello</h1>; // TODO
}
```
### solution
```tsx
export default function App() {
  const name = "Ada";
  const items = ["pen", "paper"];
  return (
    <>
      <h1>Hello {name}</h1>
      <p>{items.length} items</p>
    </>
  );
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import App from "./exercise";

test("greets and counts", () => {
  const view = render(<App />);
  expect(screen.getByRole("heading").textContent).toBe("Hello Ada");
  expect(view.container.querySelector("p")?.textContent).toBe("2 items");
});
```

## 07b-props: Props
Props are the arguments of a component. Type them like any object. They are read-only. A default makes one optional.

### syntax
```tsx
type Props = { name: string; excited?: boolean };

function Hello({ name, excited = false }: Props) {
  return <p>Hi {name}{excited ? "!" : ""}</p>;
}

<Hello name="Ada" excited />
```
### task
`Badge` takes a `label` and an optional `count` (default 0) and shows "Inbox (3)". `App` shows an Inbox badge with 3 and a Drafts badge without a count.
### hint
Destructure `{ label, count = 0 }: { label: string; count?: number }`.
### starter
```tsx
export function Badge() {
  return <span>TODO</span>;
}

export default function App() {
  return <Badge />;
}
```
### solution
```tsx
export function Badge({ label, count = 0 }: { label: string; count?: number }) {
  return <span>{label} ({count})</span>;
}

export default function App() {
  return (
    <>
      <Badge label="Inbox" count={3} /> <Badge label="Drafts" />
    </>
  );
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { render } from "@testing-library/react";
import App, { Badge } from "./exercise";

test("a badge", () => {
  const view = render(<Badge label="Spam" count={2} />);
  expect(view.container.textContent).toBe("Spam (2)");
});

test("the app", () => {
  const view = render(<App />);
  const badges = [...view.container.querySelectorAll("span")].map((s) => s.textContent);
  expect(badges).toEqual(["Inbox (3)", "Drafts (0)"]);
});
```

## 07c-lists: Lists and keys
Render a list with `map`. Each item needs a `key` that is stable and unique among its siblings: an id, not the index, if items can move.

### syntax
```tsx
const users = [{ id: 1, name: "Ada" }];

<ul>
  {users.map((u) => <li key={u.id}>{u.name}</li>)}
</ul>
```
### task
Render one list item per fruit, such as "Apple: 3".
### hint
`fruits.map((f) => <li key={f.id}>{f.name}: {f.amount}</li>)`
### starter
```tsx
const fruits = [
  { id: "a", name: "Apple", amount: 3 },
  { id: "b", name: "Banana", amount: 5 },
];

export default function App() {
  return <ul>{/* TODO */}</ul>;
}
```
### solution
```tsx
const fruits = [
  { id: "a", name: "Apple", amount: 3 },
  { id: "b", name: "Banana", amount: 5 },
];

export default function App() {
  return <ul>{fruits.map((f) => <li key={f.id}>{f.name}: {f.amount}</li>)}</ul>;
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import App from "./exercise";

test("lists the fruit", () => {
  render(<App />);
  expect(screen.getAllByRole("listitem").map((l) => l.textContent)).toEqual(["Apple: 3", "Banana: 5"]);
});
```

## 07d-conditional: Conditional rendering
JSX is just values, so use ordinary expressions: `a ? b : c`, `cond && <X />`, or an early `return`. Careful: `0 && <X />` shows `0`.

### syntax
```tsx
if (loading) return <p>Loading…</p>;       // early return
{isAdmin && <button>Delete</button>}       // only when true
{count > 0 ? <b>{count}</b> : "none"}      // either one
```
### task
`Cart` shows "Your cart is empty" for 0 items, otherwise "Items: N" and a "Checkout" button.
### hint
Return early when `items === 0`.
### starter
```tsx
export function Cart({ items }: { items: number }) {
  return <p>Items: {items}</p>; // TODO: empty message and button
}

export default function App() {
  return <Cart items={2} />; // try items={0} and watch the preview
}
```
### solution
```tsx
export function Cart({ items }: { items: number }) {
  if (items === 0) return <p>Your cart is empty</p>;
  return (
    <>
      <p>Items: {items}</p>
      <button>Checkout</button>
    </>
  );
}

export default function App() {
  return <Cart items={2} />;
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Cart } from "./exercise";

test("empty", () => {
  render(<Cart items={0} />);
  expect(screen.queryByText("Your cart is empty")).not.toBeNull();
  expect(screen.queryByRole("button")).toBeNull();
});

test("with items", () => {
  render(<Cart items={2} />);
  expect(screen.queryByText("Items: 2")).not.toBeNull();
  expect(screen.queryByRole("button", { name: "Checkout" })).not.toBeNull();
});
```
