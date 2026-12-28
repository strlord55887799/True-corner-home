import { getIdentity, type VerifiedIdentity } from "../../cursor/identity";

export async function getOwner(request: Request | Headers): Promise<VerifiedIdentity | null> {
  const identity = await getIdentity(request);
  if (!identity.verified) return null;
  if (identity.kind === "person") return identity;
  if (identity.kind === "key" && identity.ownerUserId) return identity;
  return null;
}
