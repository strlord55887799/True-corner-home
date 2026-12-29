import { sql } from "@/lib/db";
import { verifyResendWebhook } from "@/lib/resend-webhook";
import { suppressSubscriberEmail } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

type ResendEvent = {
  type?: string;
  data?: { email?: string; unsubscribed?: boolean; to?: string[] };
};

export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim() ?? "";
  const payload = await request.text();
  if (!secret || !verifyResendWebhook(payload, request.headers, secret)) {
    return Response.json({ error: "Invalid webhook" }, { status: 400 });
  }

  const eventId = request.headers.get("svix-id") ?? "";
  try {
    const seen = await sql<{ id: string }>("select id from resend_webhook_events where id = $1", [eventId]);
    if (seen.length > 0) return Response.json({ ok: true });

    const event = JSON.parse(payload) as ResendEvent;
    const email = String(event.data?.email ?? event.data?.to?.[0] ?? "").trim().toLowerCase();
    if (event.type === "contact.updated" && event.data?.unsubscribed === true && email) {
      await suppressSubscriberEmail(email);
    } else if ((event.type === "contact.deleted" || event.type === "email.complained") && email) {
      await suppressSubscriberEmail(email);
    }

    await sql("insert into resend_webhook_events (id) values ($1) on conflict do nothing", [eventId]);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Resend webhook failed:", error instanceof Error ? error.message : error);
    return Response.json({ error: "Webhook could not be saved" }, { status: 500 });
  }
}
