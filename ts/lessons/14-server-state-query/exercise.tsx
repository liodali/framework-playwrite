type Props = { fetchUsers?: () => Promise<string[]> };

export default function App({ fetchUsers = async () => ["Ada", "Linus"] }: Props) {
  return <p>Loading…</p>; // TODO: QueryClientProvider + useQuery
}
