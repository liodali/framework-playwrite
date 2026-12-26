type Props = { id?: number; load?: (id: number) => Promise<string> };

export default function App({ id = 1, load = async (i: number) => `Hello user ${i}` }: Props) {
  return <p>Loading…</p>; // TODO: useState + useEffect with cleanup
}
