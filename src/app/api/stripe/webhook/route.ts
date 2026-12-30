import Stripe from "stripe";
import { fulfillStripeSession } from "@/lib/checkout";
import { sendAbandonedCheckoutEmail } from "@/lib/checkout-recovery";
import { stripeSecret } from "@/lib/payments";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const secret = stripeSecret();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? "";
  if (!secret || !webhookSecret) return Response.json({ error: "Stripe webhook is not configured." }, { status: 500 });

  const payload = await request.text();
  const signature = request.headers.get("stripe-signature") ?? "";
  let event: Stripe.Event;
  try {
    event = new Stripe(secret).webhooks.constructEvent(payload, signature, webhookSecret);
  } catch {
    return Response.json({ error: "Invalid webhook" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === "paid") {
      try {
        await fulfillStripeSession(session.id);
      } catch (error) {
        console.error("Stripe webhook fulfillment failed:", error instanceof Error ? error.message : error);
        return Response.json({ error: "Could not record the order" }, { status: 500 });
      }
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    try {
      await sendAbandonedCheckoutEmail(new Stripe(secret), session);
    } catch (error) {
      console.error("Abandoned checkout email failed:", error instanceof Error ? error.message : error);
      return Response.json({ error: "Could not send the reminder" }, { status: 500 });
    }
  }

  return Response.json({ ok: true });
}
