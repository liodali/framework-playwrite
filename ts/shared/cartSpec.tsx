import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ComponentType } from "react";

/** The same behaviour for every state-management lesson. */
export function cartSpec(App: ComponentType) {
  test("header and buttons share the same cart", () => {
    render(<App />);
    const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
    click("Clear");
    click("Add Apple");
    click("Add Apple");
    click("Add Book");
    expect(screen.getByTestId("count").textContent).toBe("Items: 3");
    expect(screen.getByTestId("total").textContent).toBe("Total: 14");
    click("Clear");
    expect(screen.getByTestId("count").textContent).toBe("Items: 0");
  });
}
