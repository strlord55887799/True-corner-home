import { fulfillStripeSession } from "@/lib/checkout";
import { subscribeEmail } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { sessionId?: string };
    const order = await fulfillStripeSession(String(body.sessionId ?? ""));
    if (order.status !== "paid") throw new Error("Payment is not complete yet.");
    await subscribeEmail(order.customer_email, "thank_you", { resubscribe: true });
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save that email.";
    return Response.json({ error: message }, { status: 400 });
  }
}
