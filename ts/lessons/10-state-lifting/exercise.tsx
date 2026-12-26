import { products } from "../../shared/cart";

// TODO: useState in App, pass props to <Header> and <Shop>
export default function App() {
  return (
    <>
      <p data-testid="count">Items: 0</p>
      <p data-testid="total">Total: 0</p>
      {products.map((p) => <button key={p.id}>Add {p.name}</button>)}
      <button>Clear</button>
    </>
  );
}
