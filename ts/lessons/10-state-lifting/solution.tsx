import { useState } from "react";
import { countItems, products, total, type Cart } from "../../shared/cart";

function Header({ cart }: { cart: Cart }) {
  return (
    <>
      <p data-testid="count">Items: {countItems(cart)}</p>
      <p data-testid="total">Total: {total(cart)}</p>
    </>
  );
}

function Shop({ onAdd, onClear }: { onAdd: (id: string) => void; onClear: () => void }) {
  return (
    <>
      {products.map((p) => <button key={p.id} onClick={() => onAdd(p.id)}>Add {p.name}</button>)}
      <button onClick={onClear}>Clear</button>
    </>
  );
}

export default function App() {
  const [cart, setCart] = useState<Cart>({});
  const add = (id: string) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
  return (
    <>
      <Header cart={cart} />
      <Shop onAdd={add} onClear={() => setCart({})} />
    </>
  );
}
