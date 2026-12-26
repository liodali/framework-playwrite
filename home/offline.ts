/** Register the service worker and ask it to cache this playground so it works offline. */
export function offline(group: "php" | "ts") {
  if (!("serviceWorker" in navigator)) return;
  const send = () => void navigator.serviceWorker.ready.then((r) => r.active?.postMessage(group));
  // Look for a new release right away: the browser's own check can come half a minute later.
  navigator.serviceWorker.register("/sw.js").then((r) => { send(); return r.update(); }).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", send); // a new release drops the old cache
}
