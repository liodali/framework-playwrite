import { expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import App from "./exercise";

test("ignores a stale answer", async () => {
  const resolve: Record<number, (s: string) => void> = {};
  const load = (id: number) => new Promise<string>((r) => { resolve[id] = r; });
  const view = render(<App id={1} load={load} />);
  view.rerender(<App id={2} load={load} />);
  await act(async () => resolve[2]?.("second"));
  await act(async () => resolve[1]?.("first"));
  expect(screen.queryByText("second")).not.toBeNull();
});
