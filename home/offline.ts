/** Register the service worker and ask it to cache this playground so it works offline. */
export function offline(group: "php" | "ts") {
  if (!("serviceWorker" in navigator)) return;
  const send = () => void navigator.serviceWorker.ready.then((r) => r.active?.postMessage(group));
  navigator.serviceWorker.register("/sw.js").then(send).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", send); // a new release drops the old cache
}
