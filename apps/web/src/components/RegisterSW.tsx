"use client";

import { useEffect } from "react";

/** Registers the service worker (offline screen + push). Skipped in `next dev` to keep hot reload simple. */
export function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((e) => console.warn("service worker registration failed", e));
  }, []);
  return null;
}
