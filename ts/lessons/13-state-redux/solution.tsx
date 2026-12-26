import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import { countItems, products, total, type Cart } from "../../shared/cart";

const cartSlice = createSlice({
  name: "cart",
  initialState: {} as Cart,
  reducers: {
    add: (cart, { payload }: PayloadAction<string>) => { cart[payload] = (cart[payload] ?? 0) + 1; },
    clear: () => ({}),
  },
});
const { add, clear } = cartSlice.actions;

const store = configureStore({ reducer: { cart: cartSlice.reducer } });
type RootState = ReturnType<typeof store.getState>;

function Header() {
  const cart = useSelector((s: RootState) => s.cart);
  return (
    <>
      <p data-testid="count">Items: {countItems(cart)}</p>
      <p data-testid="total">Total: {total(cart)}</p>
    </>
  );
}

function Shop() {
  const dispatch = useDispatch<typeof store.dispatch>();
  return (
    <>
      {products.map((p) => <button key={p.id} onClick={() => dispatch(add(p.id))}>Add {p.name}</button>)}
      <button onClick={() => dispatch(clear())}>Clear</button>
    </>
  );
}

export default function App() {
  return <Provider store={store}><Header /><Shop /></Provider>;
}
