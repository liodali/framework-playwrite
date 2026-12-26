import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import App from "./exercise";

test("lists todos", () => {
  render(<App />);
  expect(screen.getAllByRole("listitem").map((l) => l.textContent)).toEqual(["Learn TS ✓", "Learn React"]);
});

test("empty state", () => {
  render(<App todos={[]} />);
  expect(screen.queryByText("Nothing to do")).not.toBeNull();
});
