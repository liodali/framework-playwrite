import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import App from "./exercise";

test("shows names", async () => {
  render(<App fetchUsers={async () => ["Grace"]} />);
  expect(await screen.findByText("Grace")).toBeDefined();
});

test("shows failure", async () => {
  render(<App fetchUsers={async () => { throw new Error("x"); }} />);
  expect(await screen.findByText("Failed")).toBeDefined();
});
