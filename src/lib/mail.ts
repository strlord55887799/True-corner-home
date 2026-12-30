import { supportEmail } from "./site";

function mailFrom(): string {
  return process.env.RESEND_FROM?.trim() || "onboarding@resend.dev";
}

export async function sendShopEmail(options: {
  to: string;
  subject: string;
  text: string;
  html?: string;
  idempotencyKey: string;
  replyTo?: string;
  from?: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  if (apiKey === "") {
    throw new Error("RESEND_API_KEY is not set");
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
      "idempotency-key": options.idempotencyKey,
    },
    body: JSON.stringify({
      from: options.from?.trim() || mailFrom(),
      to: [options.to],
      subject: options.subject,
      text: options.text,
      reply_to: options.replyTo?.trim() || supportEmail(),
      ...(options.html ? { html: options.html } : {}),
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Resend returned ${response.status}${detail ? `: ${detail.slice(0, 300)}` : ""}`);
  }
}
