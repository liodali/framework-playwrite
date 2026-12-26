# 13 · Redux Toolkit
One store, slices, actions, selectors, strong devtools. More setup, more structure.
`createSlice` lets you "mutate" the draft; Immer produces a new object.

```ts
const slice = createSlice({ name: "n", initialState: { n: 0 }, reducers: { inc: (s) => { s.n++; } } });
const store = configureStore({ reducer: slice.reducer });
useSelector((s: RootState) => s.n); useDispatch()(slice.actions.inc());
```
**Exercise:** same cart with a slice, a store and a `<Provider>`.
