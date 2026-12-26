export type Todo = { id: number; title: string; done: boolean };

const demo: Todo[] = [{ id: 1, title: "Learn TS", done: true }, { id: 2, title: "Learn React", done: false }];

export default function App({ todos = demo }: { todos?: Todo[] }) {
  if (todos.length === 0) return <p>Nothing to do</p>;
  return <ul>{todos.map((t) => <li key={t.id}>{t.title}{t.done && " ✓"}</li>)}</ul>;
}
