# Lifting state up

summary-hint: `App` owns the cart with `useState<Cart>({})`. `Header` gets the cart, `Shop` gets `onAdd` and `onClear`. Use `countItems` and `total` from the shared file.

## 10a-shared-state: Share state through the parent
Two siblings cannot read each other's state. Move it to their closest **parent**, pass the value down as a prop, and pass a function down to change it.

### syntax
```tsx
function App() {
  const [value, setValue] = useState("");
  return (
    <>
      <Editor value={value} onChange={setValue} />
      <Preview text={value} />
    </>
  );
}
```
### task
Two temperature inputs stay in step: typing in "Celsius" or "Fahrenheit" updates the other. `App` owns the number; `Field` is controlled by its props.
### hint
F = C × 9 / 5 + 32. Give `Field` the props `label`, `value` and `onChange`.
### starter
```tsx
export function Field({ label }: { label: string }) {
  return <input aria-label={label} type="number" />; // TODO: value and onChange from props
}

export default function App() {
  return (
    <>
      <Field label="Celsius" />
      <Field label="Fahrenheit" />
    </>
  );
}
```
### solution
```tsx
import { useState } from "react";

export function Field({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return <input aria-label={label} type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />;
}

export default function App() {
  const [celsius, setCelsius] = useState(0);
  return (
    <>
      <Field label="Celsius" value={celsius} onChange={setCelsius} />
      <Field label="Fahrenheit" value={(celsius * 9) / 5 + 32} onChange={(f) => setCelsius(((f - 32) * 5) / 9)} />
    </>
  );
}
```
### test
```tsx
import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "./exercise";

test("both stay in step", () => {
  render(<App />);
  const c = screen.getByLabelText("Celsius") as HTMLInputElement;
  const f = screen.getByLabelText("Fahrenheit") as HTMLInputElement;
  expect(f.value).toBe("32");
  fireEvent.change(c, { target: { value: "100" } });
  expect(f.value).toBe("212");
  fireEvent.change(f, { target: { value: "32" } });
  expect(c.value).toBe("0");
});
```
