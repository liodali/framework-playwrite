# TanStack Query

summary-hint: Create the client with `useState(() => new QueryClient())` in `App`, and call `useQuery` in a child inside the provider: a component cannot read the provider it renders itself.

## 14a-use-query: useQuery
TanStack Query caches server data. Give it a `queryKey` (the cache name) and a `queryFn` (how to fetch), and it returns the data and its status. A `QueryClientProvider` wraps the app once.

### syntax
```tsx
<QueryClientProvider client={client}><App /></QueryClientProvider>

const { data, isPending, isError } = useQuery({
  queryKey: ["user", id],        // a new id is a new cache entry
  queryFn: () => fetchUser(id),
});
```
### task
`Version` shows "Loading…", then "v" followed by the number from `fetchVersion()`.
### hint
Call `useQuery` with the key `["version"]` and `queryFn: fetchVersion`, and return early while `isPending`.
### starter
```tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export function Version({ fetchVersion }: { fetchVersion: () => Promise<number> }) {
  return <p>Loading…</p>; // TODO: useQuery
}

const demo = () => new Promise<number>((resolve) => setTimeout(resolve, 800, 5));

export default function App() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Version fetchVersion={demo} />
    </QueryClientProvider>
  );
}
```
### solution
```tsx
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { useState } from "react";

export function Version({ fetchVersion }: { fetchVersion: () => Promise<number> }) {
  const { data, isPending } = useQuery({ queryKey: ["version"], queryFn: fetchVersion });
  return <p>{isPending ? "Loading…" : `v${data}`}</p>;
}

const demo = () => new Promise<number>((resolve) => setTimeout(resolve, 800, 5));

export default function App() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Version fetchVersion={demo} />
    </QueryClientProvider>
  );
}
```
### test
```tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Version } from "./exercise";

test("shows the fetched version", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <Version fetchVersion={async () => 7} />
    </QueryClientProvider>,
  );
  expect(await screen.findByText("v7")).toBeDefined();
});
```

## 14b-mutation: Mutations
A **mutation** changes server data. When it succeeds, invalidate the queries it affects so they are fetched again.

### syntax
```tsx
const client = useQueryClient();
const add = useMutation({
  mutationFn: saveTodo,
  onSuccess: () => client.invalidateQueries({ queryKey: ["todos"] }),
});
add.mutate("milk");
```
### task
`Todos` already lists the items. Add an "Add milk" button that saves with `api.add` and refreshes the list.
### hint
`useMutation` with `mutationFn: api.add`, and in `onSuccess` invalidate the `["todos"]` query.
### starter
```tsx
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { useState } from "react";

export type Api = { list: () => Promise<string[]>; add: (item: string) => Promise<void> };

export function Todos({ api }: { api: Api }) {
  const { data = [] } = useQuery({ queryKey: ["todos"], queryFn: api.list });
  // TODO: useQueryClient, useMutation and an "Add milk" button
  return <ul>{data.map((t, i) => <li key={i}>{t}</li>)}</ul>;
}

function memoryApi(): Api {
  const items = ["bread"];
  return { list: async () => [...items], add: async (item) => { items.push(item); } };
}

export default function App() {
  const [client] = useState(() => new QueryClient());
  const [api] = useState(memoryApi);
  return (
    <QueryClientProvider client={client}>
      <Todos api={api} />
    </QueryClientProvider>
  );
}
```
### solution
```tsx
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export type Api = { list: () => Promise<string[]>; add: (item: string) => Promise<void> };

export function Todos({ api }: { api: Api }) {
  const { data = [] } = useQuery({ queryKey: ["todos"], queryFn: api.list });
  const client = useQueryClient();
  const add = useMutation({
    mutationFn: api.add,
    onSuccess: () => client.invalidateQueries({ queryKey: ["todos"] }),
  });
  return (
    <>
      <button onClick={() => add.mutate("milk")}>Add milk</button>
      <ul>{data.map((t, i) => <li key={i}>{t}</li>)}</ul>
    </>
  );
}

function memoryApi(): Api {
  const items = ["bread"];
  return { list: async () => [...items], add: async (item) => { items.push(item); } };
}

export default function App() {
  const [client] = useState(() => new QueryClient());
  const [api] = useState(memoryApi);
  return (
    <QueryClientProvider client={client}>
      <Todos api={api} />
    </QueryClientProvider>
  );
}
```
### test
```tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Todos, type Api } from "./exercise";

test("adds, then shows the new list", async () => {
  const items = ["bread"];
  const api: Api = { list: async () => [...items], add: async (item) => { items.push(item); } };
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><Todos api={api} /></QueryClientProvider>);
  await screen.findByText("bread");
  fireEvent.click(screen.getByRole("button", { name: "Add milk" }));
  expect(await screen.findByText("milk")).toBeDefined();
});
```
