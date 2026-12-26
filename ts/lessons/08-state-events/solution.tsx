import { useState, type FormEvent } from "react";

export default function App() {
  const [text, setText] = useState("");
  const [names, setNames] = useState<string[]>([]);

  function add(e: FormEvent) {
    e.preventDefault();
    const name = text.trim();
    if (!name) return;
    setNames((prev) => [...prev, name]);
    setText("");
  }

  return (
    <form onSubmit={add}>
      <input aria-label="Name" value={text} onChange={(e) => setText(e.target.value)} />
      <button>Add</button>
      <ul>{names.map((n, i) => <li key={i}>{n}</li>)}</ul>
      <p>Total: {names.length}</p>
    </form>
  );
}
