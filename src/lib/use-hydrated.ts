import { useSyncExternalStore } from "react";

const noSubscription = () => () => {};

/**
 * False in the server HTML and until React has hydrated, true afterwards.
 * Use it to keep a submit button disabled until the form's JavaScript handler is attached:
 * otherwise the browser submits the form natively and, with the default GET, puts every
 * field (passwords included) in the URL.
 */
export function useHydrated(): boolean {
    return useSyncExternalStore(noSubscription, () => true, () => false);
}
