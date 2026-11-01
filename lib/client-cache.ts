/**
 * Drop every page the service worker cached. Call this on sign-out so a shared
 * device cannot show the previous user's portal pages from disk.
 */
export async function clearServiceWorkerCaches() {
  if (typeof window === "undefined") return;

  if ("serviceWorker" in navigator) {
    try {
      const registration = await navigator.serviceWorker.ready;
      registration.active?.postMessage({ type: "CLEAR_CACHES" });
    } catch {
      // No active worker: nothing was cached by it.
    }
  }

  if ("caches" in window) {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    } catch {
      // Cache Storage can be unavailable in private browsing; sign-out must still work.
    }
  }
}
