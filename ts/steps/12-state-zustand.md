# Zustand

summary-hint: The store holds `cart`, `add(id)` and `clear()`. `Header` selects the count and the total; `Shop` selects the two functions.

## 12a-store: A store
`create` makes a hook holding state and the functions that change it. It lives outside React: no provider, and any component can use it. `set` merges what you return into the state.

### syntax
```tsx
type Store = { count: number; add: () => void };

const useCounter = create<Store>()((set) => ({
  count: 0,
  add: () => set((s) => ({ count: s.count + 1 })),
}));

const count = useCounter((s) => s.count); // select what you need
```
### task
Finish `useLight`. `Status` shows "on" or "off", and the "Toggle" button in `Switch` flips it.
### hint
`toggle: () => set((s) => ({ on: !s.on }))`, read with `useLight((s) => s.on)`.
### starter
```tsx
import { create } from "zustand";

export const useLight = create<{ on: boolean; toggle: () => void }>()((set) => ({
  on: false,
  toggle: () => {}, // TODO
}));

function Status() {
  return <p>off</p>; // TODO: read the store
}

function Switch() {
  return <button>Toggle</button>; // TODO: call toggle
}

export default function App() {
  return <><Status /><Switch /></>;
}
```
### solution
```tsx
import { create } from "zustand";

export const useLight = create<{ on: boolean; toggle: () => void }>()((set) => ({
  on: false,
  toggle: () => set((s) => ({ on: !s.on })),
}));

function Status() {
  const on = useLight((s) => s.on);
  return <p>{on ? "on" : "off"}</p>;
}

function Switch() {
  const toggle = useLight((s) => s.toggle);
  return <button onClick={toggle}>Toggle</button>;
}

export default function App() {
  return <><Status /><Switch /></>;
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import App, { useLight } from "./exercise";

test("the button changes what Status shows", () => {
  useLight.setState({ on: false });
  render(<App />);
  expect(screen.queryByText("off")).not.toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Toggle" }));
  expect(screen.queryByText("on")).not.toBeNull();
  expect(useLight.getState().on).toBe(true);
});
```

## 12b-selectors: Selectors
A component renders again only when what its selector returns changes. Select the smallest thing you need, and compute the rest.

### syntax
```tsx
const total = useCart((s) => s.prices.reduce((a, b) => a + b, 0)); // renders when the sum changes
const first = useCart((s) => s.prices[0]);
// const all = useCart((s) => s);   renders on every change
```
### task
`Best` shows "Best: N" using a selector, and the "Add 50" button adds that score.
### hint
`useScores((s) => Math.max(...s.scores))`, and select `add` for the button.
### starter
```tsx
import { create } from "zustand";

type Store = { scores: number[]; add: (n: number) => void };

export const useScores = create<Store>()((set) => ({
  scores: [10, 30, 20],
  add: (n) => set((s) => ({ scores: [...s.scores, n] })),
}));

function Best() {
  return <p>Best: ?</p>; // TODO: select the highest score
}

export default function App() {
  return (
    <>
      <Best />
      <button>Add 50</button> {/* TODO */}
    </>
  );
}
```
### solution
```tsx
import { create } from "zustand";

type Store = { scores: number[]; add: (n: number) => void };

export const useScores = create<Store>()((set) => ({
  scores: [10, 30, 20],
  add: (n) => set((s) => ({ scores: [...s.scores, n] })),
}));

function Best() {
  const best = useScores((s) => Math.max(...s.scores));
  return <p>Best: {best}</p>;
}

export default function App() {
  const add = useScores((s) => s.add);
  return (
    <>
      <Best />
      <button onClick={() => add(50)}>Add 50</button>
    </>
  );
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import App, { useScores } from "./exercise";

test("shows the best score", () => {
  useScores.setState({ scores: [10, 30, 20] });
  render(<App />);
  expect(screen.queryByText("Best: 30")).not.toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Add 50" }));
  expect(screen.queryByText("Best: 50")).not.toBeNull();
});
```
