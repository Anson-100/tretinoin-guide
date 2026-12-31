import { useSyncExternalStore } from "react";

// Same width as Tailwind's `sm`, so it always agrees with the sm: classes.
const QUERY = "(min-width: 40rem)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const getSnapshot = () => !window.matchMedia(QUERY).matches;
const getServerSnapshot = () => null;

/** true on phones, false on wider screens, null on the server (not known yet). */
export default function useIsPhone(): boolean | null {
  return useSyncExternalStore<boolean | null>(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
}
