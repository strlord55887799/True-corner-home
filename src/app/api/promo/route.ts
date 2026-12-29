import { getOwner } from "@/lib/owner";
import { sendShopEmail } from "@/lib/mail";
import { marketingEmailFooter, marketingEmailHtml } from "@/lib/mailing-address";
import { allowRequest } from "@/lib/rate-limit";
import { siteUrl } from "@/lib/site";
import { listActiveSubscribers } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const owner = await getOwner(request);
  if (!owner) return Response.json({ error: "Owner sign-in required." }, { status: 401 });
  if (!(await allowRequest("promo:owner", 4, 60 * 60 * 1000))) {
    return Response.json({ error: "Please wait before sending another promo." }, { status: 429 });
  }

  try {
    const body = (await request.json()) as { subject?: string; body?: string };
    const subject = String(body.subject ?? "").trim();
    const message = String(body.body ?? "").trim();
    if (subject.length < 3 || subject.length > 140) throw new Error("Enter a subject.");
    if (message.length < 10 || message.length > 8000) throw new Error("Enter the email message.");

    const subscribers = await listActiveSubscribers();
    let sent = 0;
    for (const subscriber of subscribers) {
      const unsubscribeUrl = `${siteUrl()}/unsubscribe?token=${encodeURIComponent(subscriber.unsubscribe_token)}`;
      await sendShopEmail({
        to: subscriber.email,
        subject,
        text: `${message}\n\n${marketingEmailFooter(unsubscribeUrl)}`,
        html: marketingEmailHtml(`${message}\n\n${marketingEmailFooter(unsubscribeUrl)}`, unsubscribeUrl),
        idempotencyKey: `promo-${subscriber.id}-${subject}`.slice(0, 250),
      });
      sent += 1;
    }
    return Response.json({ ok: true, sent });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not send that email.";
    return Response.json({ error: message }, { status: 400 });
  }
}
