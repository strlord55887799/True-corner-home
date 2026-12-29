import { createHmac, timingSafeEqual } from "node:crypto";
import { getIdentity } from "../../cursor/identity";

/** Grok Build user id of the shop owner. Only this person, or their personal API key, may open orders. */
const OWNER_USER_ID = 454025155;
export const OWNER_COOKIE = "tch_owner";

export type OwnerSession = {
  name: string;
  simulated?: boolean;
};

export function grokIdentityEnabled(): boolean {
  return (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
}

export async function getOwner(request: Request | Headers): Promise<OwnerSession | null> {
  if (grokIdentityEnabled()) {
    const identity = await getIdentity(request);
    if (!identity.verified) return null;
    if (identity.kind === "person" && identity.userId === OWNER_USER_ID) {
      return { name: identity.name || identity.email || "owner", simulated: identity.simulated };
    }
    if (identity.kind === "key" && identity.ownerUserId === OWNER_USER_ID) {
      return { name: identity.name || "owner", simulated: identity.simulated };
    }
    return null;
  }
  return passwordOwner(request);
}

export function ownerCookieValue(secret: string, expiresAt: number): string {
  const payload = `owner.${expiresAt}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function ownerCookieValid(value: string, secret: string): boolean {
  const parts = value.split(".");
  if (parts.length !== 3 || parts[0] !== "owner") return false;
  const expiresAt = Number(parts[1]);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expected = Buffer.from(sign(payload, secret));
  const received = Buffer.from(parts[2]);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export function passwordsMatch(input: string, expected: string): boolean {
  const left = Buffer.from(input);
  const right = Buffer.from(expected);
  if (left.length !== right.length) {
    timingSafeEqual(right, right);
    return false;
  }
  return timingSafeEqual(left, right);
}

function passwordOwner(request: Request | Headers): OwnerSession | null {
  const secret = process.env.SESSION_SECRET?.trim() ?? "";
  if (secret === "") return null;
  const cookie = readCookie(request, OWNER_COOKIE);
  if (!cookie || !ownerCookieValid(cookie, secret)) return null;
  return { name: "owner" };
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

function readCookie(request: Request | Headers, name: string): string {
  const headers = request instanceof Headers ? request : request.headers;
  const raw = headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}
