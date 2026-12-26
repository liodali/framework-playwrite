import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { useState } from "react";

type Props = { fetchUsers?: () => Promise<string[]> };

function Users({ fetchUsers }: Required<Props>) {
  const { data, isPending, isError } = useQuery({ queryKey: ["users"], queryFn: fetchUsers });
  if (isPending) return <p>Loading…</p>;
  if (isError) return <p>Failed</p>;
  return <ul>{data.map((n) => <li key={n}>{n}</li>)}</ul>;
}

export default function App({ fetchUsers = async () => ["Ada", "Linus"] }: Props) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return <QueryClientProvider client={client}><Users fetchUsers={fetchUsers} /></QueryClientProvider>;
}
