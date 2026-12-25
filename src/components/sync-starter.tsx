"use client";

import { useEffect } from "react";

/** Loads the sign-in code after the page is usable, since most visits do not need it. */
export function SyncStarter() {
  useEffect(() => {
    let stop: (() => void) | undefined;
    let ended = false;
    const timer = setTimeout(async () => {
      const { startSync } = await import("@/lib/sync");
      if (!ended) stop = startSync();
    }, 1200);
    return () => {
      ended = true;
      clearTimeout(timer);
      stop?.();
    };
  }, []);
  return null;
}
