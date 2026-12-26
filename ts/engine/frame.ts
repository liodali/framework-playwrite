// Entry point of the sandboxed iframe: receives transpiled modules, answers with the test report.
import { runTests } from "./runtime";

// A form submitted without preventDefault would navigate the frame away before it can report.
// Bubble phase on window runs after React's handlers, so lesson code sees an untouched event.
addEventListener("submit", (event) => event.preventDefault());

addEventListener("message", async (event) => {
  if (event.source !== parent) return;
  const { modules, entry } = event.data;
  parent.postMessage({ report: await runTests(modules, entry) }, "*");
});
