import { create } from "zustand";
import { countItems, products, total, type Cart } from "../../shared/cart";

type Store = { cart: Cart; add: (id: string) => void; clear: () => void };

const useCart = create<Store>()((set) => ({
  cart: {},
  add: (id) => set((s) => ({ cart: { ...s.cart, [id]: (s.cart[id] ?? 0) + 1 } })),
  clear: () => set({ cart: {} }),
}));

function Header() {
  const count = useCart((s) => countItems(s.cart));
  const sum = useCart((s) => total(s.cart));
  return (
    <>
      <p data-testid="count">Items: {count}</p>
      <p data-testid="total">Total: {sum}</p>
    </>
  );
}

function Shop() {
  const add = useCart((s) => s.add);
  const clear = useCart((s) => s.clear);
  return (
    <>
      {products.map((p) => <button key={p.id} onClick={() => add(p.id)}>Add {p.name}</button>)}
      <button onClick={clear}>Clear</button>
    </>
  );
}

export default function App() {
  return <><Header /><Shop /></>;
}
