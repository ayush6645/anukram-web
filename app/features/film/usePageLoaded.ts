import { useSyncExternalStore } from "react";

function listen(tell: () => void) {
  addEventListener("load", tell);
  return () => removeEventListener("load", tell);
}

/** True when all other files of the page have arrived. */
export const usePageLoaded = () => useSyncExternalStore(listen, () => document.readyState === "complete");
