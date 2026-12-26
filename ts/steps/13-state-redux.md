# Redux Toolkit

summary-hint: One `cart` slice with `add` and `clear`, a store, and a `<Provider>`. `Header` uses `useSelector`, `Shop` uses `useDispatch`.

## 13a-slice: Slices
A **slice** is a piece of state with its reducers. `createSlice` writes the action creators for you, and lets you change a draft directly: Immer turns that into a new object.

### syntax
```ts
const counter = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    added: (state, action: PayloadAction<number>) => { state.value += action.payload; },
  },
});

counter.actions.added(5);       // { type: "counter/added", payload: 5 }
counter.reducer(state, action); // the reducer for a store
```
### task
Finish the `todos` slice: `added(text)` appends a todo and `removed(index)` deletes one.
### hint
`state.push(action.payload)` and `state.splice(action.payload, 1)`.
### starter
```tsx
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useState } from "react";

export const todos = createSlice({
  name: "todos",
  initialState: ["learn slices"],
  reducers: {
    added: (state, action: PayloadAction<string>) => {}, // TODO
    removed: (state, action: PayloadAction<number>) => {}, // TODO
  },
});

// A reducer is only a function, so the preview can try it without a store.
export default function App() {
  const [list, setList] = useState(todos.getInitialState);
  return (
    <>
      <button onClick={() => setList((l) => todos.reducer(l, todos.actions.added(`todo ${l.length + 1}`)))}>Add</button>
      <ul>
        {list.map((t, i) => (
          <li key={i}>
            {t} <button onClick={() => setList((l) => todos.reducer(l, todos.actions.removed(i)))}>Remove</button>
          </li>
        ))}
      </ul>
    </>
  );
}
```
### solution
```tsx
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useState } from "react";

export const todos = createSlice({
  name: "todos",
  initialState: ["learn slices"],
  reducers: {
    added: (state, action: PayloadAction<string>) => { state.push(action.payload); },
    removed: (state, action: PayloadAction<number>) => { state.splice(action.payload, 1); },
  },
});

export default function App() {
  const [list, setList] = useState(todos.getInitialState);
  return (
    <>
      <button onClick={() => setList((l) => todos.reducer(l, todos.actions.added(`todo ${l.length + 1}`)))}>Add</button>
      <ul>
        {list.map((t, i) => (
          <li key={i}>
            {t} <button onClick={() => setList((l) => todos.reducer(l, todos.actions.removed(i)))}>Remove</button>
          </li>
        ))}
      </ul>
    </>
  );
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { todos } from "./exercise";

test("adds and removes", () => {
  const { added, removed } = todos.actions;
  let state = todos.reducer(["a"], added("b"));
  expect(state).toEqual(["a", "b"]);
  state = todos.reducer(state, removed(0));
  expect(state).toEqual(["b"]);
});
```

## 13b-store: Store, Provider and hooks
`configureStore` combines the slices. `<Provider>` hands the store to React, `useSelector` reads from it and `useDispatch` sends actions.

### syntax
```tsx
const store = configureStore({ reducer: { counter: counter.reducer } });
type RootState = ReturnType<typeof store.getState>;

<Provider store={store}><App /></Provider>

const value = useSelector((s: RootState) => s.counter.value);
const dispatch = useDispatch();
dispatch(counter.actions.added(1));
```
### task
Connect the counter: show "Value: N" from the store, and let a "+5" button dispatch `added(5)`.
### hint
Wrap `<Counter />` in a `<Provider>` with a store from `makeStore`, and use both hooks inside `Counter`.
### starter
```tsx
import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";

const counter = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: { added: (s, a: PayloadAction<number>) => { s.value += a.payload; } },
});

const makeStore = () => configureStore({ reducer: { counter: counter.reducer } });

function Counter() {
  return <p>Value: 0</p>; // TODO: useSelector, useDispatch and a "+5" button
}

export default function App() {
  return <Counter />; // TODO: a Provider with a store
}
```
### solution
```tsx
import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";

const counter = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: { added: (s, a: PayloadAction<number>) => { s.value += a.payload; } },
});

const makeStore = () => configureStore({ reducer: { counter: counter.reducer } });
type RootState = ReturnType<ReturnType<typeof makeStore>["getState"]>;

function Counter() {
  const value = useSelector((s: RootState) => s.counter.value);
  const dispatch = useDispatch();
  return (
    <>
      <p>Value: {value}</p>
      <button onClick={() => dispatch(counter.actions.added(5))}>+5</button>
    </>
  );
}

export default function App() {
  const [store] = useState(makeStore);
  return <Provider store={store}><Counter /></Provider>;
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "./exercise";

test("reads and writes the store", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "+5" }));
  fireEvent.click(screen.getByRole("button", { name: "+5" }));
  expect(screen.queryByText("Value: 10")).not.toBeNull();
});
```
