const DEFAULT_AUDIENCE_ID = "f078c4e0-1b88-4792-a6ff-708959ab376d";

export function resendAudienceId(): string {
  return process.env.RESEND_AUDIENCE_ID?.trim() || DEFAULT_AUDIENCE_ID;
}

function apiKey(): string {
  return process.env.RESEND_API_KEY?.trim() ?? "";
}

async function resendFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const key = apiKey();
  if (!key) throw new Error("RESEND_API_KEY is not set");
  return fetch(`https://api.resend.com${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
      ...(init.headers ?? {}),
    },
  });
}

type ResendContact = { id: string; email?: string; unsubscribed?: boolean };

export async function getResendContact(email: string): Promise<ResendContact | null> {
  const response = await resendFetch(`/contacts/${encodeURIComponent(email)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Resend lookup failed (${response.status})`);
  return (await response.json()) as ResendContact;
}

async function addToAudience(contactId: string): Promise<void> {
  const response = await resendFetch(`/contacts/${encodeURIComponent(contactId)}/segments/${resendAudienceId()}`, {
    method: "POST",
  });
  if (!response.ok && response.status !== 409) {
    throw new Error(`Resend segment add failed (${response.status})`);
  }
}

export async function upsertResendContact(email: string, unsubscribed: boolean): Promise<string> {
  const existing = await getResendContact(email);
  if (!existing) {
    const response = await resendFetch("/contacts", {
      method: "POST",
      body: JSON.stringify({
        email,
        unsubscribed,
        segments: [{ id: resendAudienceId() }],
      }),
    });
    if (!response.ok) throw new Error(`Resend create failed (${response.status})`);
    const created = (await response.json()) as ResendContact;
    return created.id;
  }

  if (unsubscribed && !existing.unsubscribed) {
    const response = await resendFetch(`/contacts/${encodeURIComponent(email)}`, {
      method: "PATCH",
      body: JSON.stringify({ unsubscribed: true }),
    });
    if (!response.ok) throw new Error(`Resend unsubscribe failed (${response.status})`);
  } else if (!unsubscribed && existing.unsubscribed) {
    throw new Error("Refusing to resubscribe an unsubscribed Resend contact");
  }

  await addToAudience(existing.id);
  return existing.id;
}
