import { createContext, useContext, useReducer, type Dispatch } from "react";
import { countItems, products, total, type Cart } from "../../shared/cart";

type Action = { type: "add"; id: string } | { type: "clear" };

function reducer(cart: Cart, action: Action): Cart {
  switch (action.type) {
    case "add": return { ...cart, [action.id]: (cart[action.id] ?? 0) + 1 };
    case "clear": return {};
  }
}

const CartContext = createContext<{ cart: Cart; dispatch: Dispatch<Action> } | null>(null);

function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("Missing CartContext");
  return value;
}

function Header() {
  const { cart } = useCart();
  return (
    <>
      <p data-testid="count">Items: {countItems(cart)}</p>
      <p data-testid="total">Total: {total(cart)}</p>
    </>
  );
}

function Shop() {
  const { dispatch } = useCart();
  return (
    <>
      {products.map((p) => <button key={p.id} onClick={() => dispatch({ type: "add", id: p.id })}>Add {p.name}</button>)}
      <button onClick={() => dispatch({ type: "clear" })}>Clear</button>
    </>
  );
}

export default function App() {
  const [cart, dispatch] = useReducer(reducer, {});
  return (
    <CartContext value={{ cart, dispatch }}>
      <Header />
      <Shop />
    </CartContext>
  );
}
