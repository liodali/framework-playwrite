# Effects

summary-hint: Hold the text in state. In the effect, reset it, call `load(id)`, and ignore the answer once the cleanup has run. Keep the default `load` outside the component so it stays the same function.

## 09a-use-effect: useEffect
An effect runs **after** React updates the screen, to sync with things outside React. The dependency array says when to run it again.

### syntax
```tsx
useEffect(() => {
  document.title = `${count} unread`;
}, [count]);   // after the first render and whenever count changes
// no array: after every render      []: only after the first
```
### task
A "Read" button adds 1 to a counter. Keep `document.title` equal to "Read N".
### hint
Set `document.title` inside `useEffect`, with `[count]` as the dependencies.
### starter
```tsx
export default function App() {
  return <button>Read</button>; // TODO
}
```
### solution
```tsx
import { useEffect, useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    document.title = `Read ${count}`;
  }, [count]);
  return <button onClick={() => setCount((c) => c + 1)}>Read</button>;
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "./exercise";

test("keeps the title in step", () => {
  render(<App />);
  expect(document.title).toBe("Read 0");
  fireEvent.click(screen.getByRole("button", { name: "Read" }));
  expect(document.title).toBe("Read 1");
});
```

## 09b-cleanup: Cleanup
If an effect starts something (a timer, a listener, a subscription), return a function that stops it. React calls it before the next run and when the component goes away.

### syntax
```tsx
useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id); // cleanup
}, [tick]);

window.addEventListener("resize", onResize);
window.removeEventListener("resize", onResize);
```
### task
Show the last key pressed on `window` as "Key: a" ("Key: none" at first), and remove the listener on unmount.
### hint
Add a `keydown` listener in an effect with `[]`, and return a function that removes that same listener.
### starter
```tsx
export default function App() {
  return <p>Key: none</p>; // TODO: listen for keydown (click the preview, then type)
}
```
### solution
```tsx
import { useEffect, useState } from "react";

export default function App() {
  const [key, setKey] = useState("none");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => setKey(e.key);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return <p>Key: {key}</p>;
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "./exercise";

test("shows the last key", () => {
  render(<App />);
  fireEvent.keyDown(window, { key: "a" });
  expect(screen.queryByText("Key: a")).not.toBeNull();
});

test("removes its listener", () => {
  const add = window.addEventListener;
  const remove = window.removeEventListener;
  const added: unknown[] = [];
  const removed: unknown[] = [];
  window.addEventListener = (type: string, fn: any) => { if (type === "keydown") added.push(fn); add.call(window, type, fn); };
  window.removeEventListener = (type: string, fn: any) => { if (type === "keydown") removed.push(fn); remove.call(window, type, fn); };
  try {
    render(<App />).unmount();
    expect(added[0]).toBeDefined();
    expect(removed[0]).toBe(added[0]);
  } finally {
    window.addEventListener = add;
    window.removeEventListener = remove;
  }
});
```

## 09c-loading-data: Loading data
Fetching in an effect needs three states: loading, data and error. Set them from the promise, and ignore the answer if the effect was cleaned up.

### syntax
```tsx
useEffect(() => {
  let stale = false;
  load()
    .then((d) => { if (!stale) setData(d); })
    .catch(() => { if (!stale) setFailed(true); });
  return () => { stale = true; };
}, [load]);
```
### task
`Quote` shows "Loading…", then the text from `load()`, or "Could not load" if it fails.
### hint
Keep two states: the text (string or null) and `failed` (boolean).
### starter
```tsx
export function Quote({ load }: { load: () => Promise<string> }) {
  return <p>Loading…</p>; // TODO
}

const demo = () => new Promise<string>((resolve) => setTimeout(resolve, 800, "Make it work, then make it right."));

export default function App() {
  return <Quote load={demo} />;
}
```
### solution
```tsx
import { useEffect, useState } from "react";

export function Quote({ load }: { load: () => Promise<string> }) {
  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stale = false;
    load()
      .then((t) => { if (!stale) setText(t); })
      .catch(() => { if (!stale) setFailed(true); });
    return () => { stale = true; };
  }, [load]);

  if (failed) return <p>Could not load</p>;
  return <p>{text ?? "Loading…"}</p>;
}

const demo = () => new Promise<string>((resolve) => setTimeout(resolve, 800, "Make it work, then make it right."));

export default function App() {
  return <Quote load={demo} />;
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Quote } from "./exercise";

test("shows the quote", async () => {
  const load = async () => "Hi";
  render(<Quote load={load} />);
  expect(await screen.findByText("Hi")).toBeDefined();
});

test("shows the failure", async () => {
  const load = async (): Promise<string> => { throw new Error("x"); };
  render(<Quote load={load} />);
  expect(await screen.findByText("Could not load")).toBeDefined();
});
```
