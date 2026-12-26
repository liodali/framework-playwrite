import { useEffect, useState } from "react";

type Props = { id?: number; load?: (id: number) => Promise<string> };
const defaultLoad = async (i: number) => `Hello user ${i}`; // outside: stable reference for the effect

export default function App({ id = 1, load = defaultLoad }: Props) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    let stale = false;
    setText(null);
    load(id).then((t) => { if (!stale) setText(t); });
    return () => { stale = true; };
  }, [id, load]);

  return <p>{text ?? "Loading…"}</p>;
}
