# State & events

summary-hint: Keep two states, the text and the names. On submit: `preventDefault`, trim, stop if empty, add the name, clear the text.

## 08a-use-state: useState
`useState(initial)` returns the current value and a setter. Calling the setter renders again. When the next value depends on the old one, pass a function.

### syntax
```tsx
const [count, setCount] = useState(0);

<button onClick={() => setCount((c) => c + 1)}>{count}</button>
// onClick={save} passes the function; onClick={save()} calls it while rendering
```
### task
Show "Count: N" with three working buttons: "+1", "-1" and "Reset".
### hint
One `useState(0)`, and each button calls the setter in `onClick`.
### starter
```tsx
export default function App() {
  return (
    <>
      <p>Count: 0</p>
      <button>+1</button>
      <button>-1</button>
      <button>Reset</button>
    </>
  );
}
```
### solution
```tsx
import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <>
      <p>Count: {count}</p>
      <button onClick={() => setCount((c) => c + 1)}>+1</button>
      <button onClick={() => setCount((c) => c - 1)}>-1</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </>
  );
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "./exercise";

test("counts", () => {
  render(<App />);
  const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  click("+1");
  click("+1");
  click("-1");
  expect(screen.queryByText("Count: 1")).not.toBeNull();
  click("Reset");
  expect(screen.queryByText("Count: 0")).not.toBeNull();
});
```

## 08b-controlled-input: Controlled inputs
A **controlled** input takes its `value` from state and reports changes with `onChange`. Do not store what you can compute from that state.

### syntax
```tsx
const [text, setText] = useState("");

<input value={text} onChange={(e) => setText(e.target.value)} />

const length = text.length; // derived: no second state
```
### task
An input labelled "Name". Below it, show "Hello, Ada!" (or "Hello, stranger!" while empty) and "3 characters".
### hint
`aria-label="Name"` labels the input. `name || "stranger"` handles the empty case.
### starter
```tsx
export default function App() {
  return (
    <>
      <input aria-label="Name" />
      <p>Hello, stranger!</p>
    </>
  );
}
```
### solution
```tsx
import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  return (
    <>
      <input aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <p>Hello, {name || "stranger"}!</p>
      <p>{name.length} characters</p>
    </>
  );
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "./exercise";

test("follows the input", () => {
  render(<App />);
  expect(screen.queryByText("Hello, stranger!")).not.toBeNull();
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada" } });
  expect(screen.queryByText("Hello, Ada!")).not.toBeNull();
  expect(screen.queryByText("3 characters")).not.toBeNull();
});
```

## 08c-immutable-updates: Updating arrays and objects
React compares by reference, so never change state in place: build a **new** array or object.

### syntax
```tsx
setItems((all) => [...all, item]);                    // add
setItems((all) => all.filter((i) => i.id !== id));    // remove
setItems((all) => all.map((i) => (i.id === id ? { ...i, done: true } : i))); // change
```
### task
Each task button toggles between "todo" and "done" (such as "Write: done"). "Clear done" removes the finished ones.
### hint
Use `map` with a spread to toggle, and `filter` to remove.
### starter
```tsx
type Task = { id: number; title: string; done: boolean };
const start: Task[] = [
  { id: 1, title: "Write", done: false },
  { id: 2, title: "Test", done: false },
];

export default function App() {
  return (
    <>
      <ul>
        {start.map((t) => (
          <li key={t.id}>
            <button>{t.title}: todo</button>
          </li>
        ))}
      </ul>
      <button>Clear done</button>
    </>
  );
}
```
### solution
```tsx
import { useState } from "react";

type Task = { id: number; title: string; done: boolean };
const start: Task[] = [
  { id: 1, title: "Write", done: false },
  { id: 2, title: "Test", done: false },
];

export default function App() {
  const [tasks, setTasks] = useState(start);
  const toggle = (id: number) => setTasks((all) => all.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  return (
    <>
      <ul>
        {tasks.map((t) => (
          <li key={t.id}>
            <button onClick={() => toggle(t.id)}>{t.title}: {t.done ? "done" : "todo"}</button>
          </li>
        ))}
      </ul>
      <button onClick={() => setTasks((all) => all.filter((t) => !t.done))}>Clear done</button>
    </>
  );
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "./exercise";

test("toggles and clears", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Write: todo" }));
  expect(screen.queryByRole("button", { name: "Write: done" })).not.toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Clear done" }));
  expect(screen.getAllByRole("listitem").map((l) => l.textContent)).toEqual(["Test: todo"]);
});
```

## 08d-forms: Forms and submit
Handle a form with `onSubmit` on the `<form>`, so Enter works too. Call `e.preventDefault()`, or the browser reloads the page.

### syntax
```tsx
function submit(e: FormEvent) {
  e.preventDefault();
  onSearch(query.trim());
}

<form onSubmit={submit}>
  <input value={query} onChange={(e) => setQuery(e.target.value)} />
  <button>Search</button>
</form>
```
### task
`Search` calls `onSearch` with the trimmed text when the form is submitted, but not when it is blank.
### hint
Keep the text in state. In the submit handler, call `onSearch` only if the trimmed text is not empty.
### starter
```tsx
export function Search({ onSearch }: { onSearch: (query: string) => void }) {
  // TODO: state and onSubmit
  return (
    <form>
      <input aria-label="Query" />
      <button>Search</button>
    </form>
  );
}

export default function App() {
  return <Search onSearch={(q) => console.log("search:", q)} />;
}
```
### solution
```tsx
import { useState, type FormEvent } from "react";

export function Search({ onSearch }: { onSearch: (query: string) => void }) {
  const [query, setQuery] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim());
  }

  return (
    <form onSubmit={submit}>
      <input aria-label="Query" value={query} onChange={(e) => setQuery(e.target.value)} />
      <button>Search</button>
    </form>
  );
}

export default function App() {
  return <Search onSearch={(q) => console.log("search:", q)} />;
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Search } from "./exercise";

test("sends trimmed text and ignores blanks", () => {
  const seen: string[] = [];
  render(<Search onSearch={(q) => seen.push(q)} />);
  const send = (value: string) => {
    fireEvent.change(screen.getByLabelText("Query"), { target: { value } });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
  };
  send("  react  ");
  send("   ");
  expect(seen).toEqual(["react"]);
});
```
