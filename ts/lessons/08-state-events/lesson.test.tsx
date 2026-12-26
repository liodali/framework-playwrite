import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "./exercise";

test("adds trimmed names", () => {
  render(<App />);
  const input = screen.getByLabelText("Name") as HTMLInputElement;
  const add = (value: string) => {
    fireEvent.change(input, { target: { value } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
  };
  add("  Ada ");
  add("   ");
  expect(screen.getAllByRole("listitem").map((l) => l.textContent)).toEqual(["Ada"]);
  expect(screen.queryByText("Total: 1")).not.toBeNull();
});
