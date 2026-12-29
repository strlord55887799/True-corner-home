const memory = new Map<string, string>();

export function readStore(key: string, session = false): string {
  try {
    const store = session ? window.sessionStorage : window.localStorage;
    return store.getItem(key) ?? memory.get(key) ?? "";
  } catch {
    return memory.get(key) ?? "";
  }
}

export function writeStore(key: string, value: string, session = false): void {
  memory.set(key, value);
  try {
    const store = session ? window.sessionStorage : window.localStorage;
    store.setItem(key, value);
  } catch {
    // Storage can be blocked; the in-memory value still applies for this visit.
  }
}

export function trackSignup(event: string, source: string): void {
  const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag !== "function") return;
  const mobile = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
  gtag("event", event, { source, device: mobile ? "mobile" : "desktop" });
}

export const SIGNUP_SUCCESS =
  "You're in! Use code WELCOME10 for 10% off your first order. First orders only. Excludes bundles and sale-priced items. Free shipping on orders of $45 or more after discount.";
export const SIGNUP_ERROR = "We couldn't save your email. Please check the address and try again.";
