// Entry point of the sandboxed iframe. One message, one job: test, run or preview.
import { describeError, renderApp, runScript } from "./preview";
import { runTests } from "./runtime";

const send = (message: object) => parent.postMessage(message, "*");
const log = (line: string) => send({ log: line });

// A form submitted without preventDefault would navigate the frame away.
// Bubble phase on window runs after React's handlers, so lesson code sees an untouched event.
addEventListener("submit", (event) => event.preventDefault());

addEventListener("message", async (event) => {
  if (event.source !== parent) return;
  const { type, modules, entry } = event.data;
  if (type === "test") return send({ report: await runTests(modules, entry) });
  addEventListener("error", (e: ErrorEvent) => log(describeError(e.error ?? e.message)));
  addEventListener("unhandledrejection", (e: PromiseRejectionEvent) => log(describeError(e.reason)));
  try {
    if (type === "run") runScript(modules, entry, log);
    else renderApp(modules, entry, document.getElementById("root")!, log);
  } catch (error) {
    log(describeError(error));
  }
  send({ ran: true }); // after the synchronous part: its logs are already on the way
});
