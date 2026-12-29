import { getIdentity, type VerifiedIdentity } from "../../cursor/identity";

/** Grok Build user id of the shop owner. Only this person, or their personal API key, may open orders. */
const OWNER_USER_ID = 454025155;

export async function getOwner(request: Request | Headers): Promise<VerifiedIdentity | null> {
  const identity = await getIdentity(request);
  if (!identity.verified) return null;
  if (identity.kind === "person" && identity.userId === OWNER_USER_ID) return identity;
  if (identity.kind === "key" && identity.ownerUserId === OWNER_USER_ID) return identity;
  return null;
}
