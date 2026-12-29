import { siteUrl } from "./site";

const LOCAL_ORIGINS = new Set(["http://127.0.0.1:3000", "http://localhost:3000", "http://127.0.0.1:3001", "http://localhost:3001", "http://127.0.0.1:3002", "http://localhost:3002"]);

export function allowedCheckoutOrigin(origin: string): string {
  const value = origin.trim();
  if (LOCAL_ORIGINS.has(value) || value === siteUrl() || value === "https://true-corner-home.apps.grok.bot") {
    return value;
  }
  const vercel = process.env.VERCEL_URL?.trim() ?? "";
  if (vercel !== "" && value === `https://${vercel}`) return value;
  throw new Error("Could not start checkout from this page.");
}
