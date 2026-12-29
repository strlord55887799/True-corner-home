const LOCAL_ORIGINS = new Set(["http://127.0.0.1:3000", "http://localhost:3000"]);
const APP_ORIGIN = "https://true-corner-home.apps.grok.bot";

export function allowedCheckoutOrigin(origin: string): string {
  const value = origin.trim();
  if (LOCAL_ORIGINS.has(value) || value === APP_ORIGIN) return value;
  throw new Error("Could not start checkout from this page.");
}
