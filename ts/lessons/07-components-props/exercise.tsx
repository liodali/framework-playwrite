export type Todo = { id: number; title: string; done: boolean };

const demo: Todo[] = [{ id: 1, title: "Learn TS", done: true }, { id: 2, title: "Learn React", done: false }];

export default function App({ todos = demo }: { todos?: Todo[] }) {
  return <p>TODO</p>;
}
