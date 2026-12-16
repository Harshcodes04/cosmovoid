import { useSyncExternalStore } from "react";

// Keep the static shell identical on the server and during hydration.
// Later client-side navigation can load the interactive views immediately.
const subscribe = () => () => {};
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);
