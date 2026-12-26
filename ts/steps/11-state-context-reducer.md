# Context & reducer

summary-hint: A reducer with `add` and `clear` actions, a context holding `{ cart, dispatch }`, and a `useCart()` hook that reads it.

## 11a-use-reducer: useReducer
A **reducer** is a pure function `(state, action) => newState`. Components only `dispatch` what happened; the logic sits in one place.

### syntax
```tsx
type Action = { type: "add"; amount: number } | { type: "reset" };

function reducer(total: number, action: Action): number {
  switch (action.type) {
    case "add": return total + action.amount;
    case "reset": return 0;
  }
}

const [total, dispatch] = useReducer(reducer, 0);
dispatch({ type: "add", amount: 5 });
```
### task
Write `reducer` for `increment`, `decrement` (never below 0) and `reset`, then use it with the buttons "+", "-", "Reset" and a "Count: N" paragraph.
### hint
`Math.max(0, count - 1)`. Each button dispatches an object with a `type`.
### starter
```tsx
export type Action = { type: "increment" }; // TODO: add the other two

export function reducer(count: number, action: Action): number {
  return count; // TODO
}

export default function App() {
  return <p>Count: 0</p>; // TODO: useReducer and buttons
}
```
### solution
```tsx
import { useReducer } from "react";

export type Action = { type: "increment" } | { type: "decrement" } | { type: "reset" };

export function reducer(count: number, action: Action): number {
  switch (action.type) {
    case "increment": return count + 1;
    case "decrement": return Math.max(0, count - 1);
    case "reset": return 0;
  }
}

export default function App() {
  const [count, dispatch] = useReducer(reducer, 0);
  return (
    <>
      <p>Count: {count}</p>
      <button onClick={() => dispatch({ type: "increment" })}>+</button>
      <button onClick={() => dispatch({ type: "decrement" })}>-</button>
      <button onClick={() => dispatch({ type: "reset" })}>Reset</button>
    </>
  );
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import App, { reducer } from "./exercise";

test("reducer", () => {
  expect(reducer(1, { type: "increment" })).toBe(2);
  expect(reducer(0, { type: "decrement" })).toBe(0);
  expect(reducer(7, { type: "reset" })).toBe(0);
});

test("buttons dispatch", () => {
  render(<App />);
  const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  click("+");
  click("+");
  click("-");
  expect(screen.queryByText("Count: 1")).not.toBeNull();
});
```

## 11b-context: Context
**Context** hands a value to any component below, without passing it through every level. Create it, provide it, and read it with `useContext`.

### syntax
```tsx
const Theme = createContext("light");     // the default value

<Theme value="dark">                      {/* provide */}
  <Toolbar />
</Theme>

const theme = useContext(Theme);          // read, at any depth
```
### task
Provide the user "Ada" from `App`. `Avatar`, two levels down, shows "Signed in as Ada".
### hint
Wrap `<Layout />` in `<UserContext value="Ada">` and call `useContext(UserContext)` in `Avatar`.
### starter
```tsx
import { createContext } from "react";

export const UserContext = createContext("guest");

export function Avatar() {
  return <p>Signed in as ?</p>; // TODO: read the context
}

function Layout() {
  return <header><Avatar /></header>;
}

export default function App() {
  return <Layout />; // TODO: provide "Ada"
}
```
### solution
```tsx
import { createContext, useContext } from "react";

export const UserContext = createContext("guest");

export function Avatar() {
  const user = useContext(UserContext);
  return <p>Signed in as {user}</p>;
}

function Layout() {
  return <header><Avatar /></header>;
}

export default function App() {
  return (
    <UserContext value="Ada">
      <Layout />
    </UserContext>
  );
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import App, { Avatar, UserContext } from "./exercise";

test("the app provides the user", () => {
  render(<App />);
  expect(screen.queryByText("Signed in as Ada")).not.toBeNull();
});

test("the avatar reads any provider", () => {
  render(<UserContext value="Linus"><Avatar /></UserContext>);
  expect(screen.queryByText("Signed in as Linus")).not.toBeNull();
});
```
