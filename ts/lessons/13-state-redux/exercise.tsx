import { products } from "../../shared/cart";

// TODO: createSlice + configureStore + Provider + useSelector/useDispatch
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
