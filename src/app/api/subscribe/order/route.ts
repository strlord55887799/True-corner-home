import { getOrderForConfirmation } from "@/lib/checkout";
import { allowRequest } from "@/lib/rate-limit";
import { subscribeEmail } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (!(await allowRequest("subscribe-order:global", 20, 10 * 60 * 1000))) {
      return Response.json({ error: "Please wait a few minutes and try again." }, { status: 429 });
    }
    const body = (await request.json()) as { orderId?: string; token?: string };
    const order = await getOrderForConfirmation(String(body.orderId ?? ""), String(body.token ?? ""));
    if (!order || order.status !== "paid") {
      return Response.json({ error: "Could not save that email." }, { status: 400 });
    }
    await subscribeEmail(order.customer_email, "thank_you", { resubscribe: true });
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save that email.";
    return Response.json({ error: message }, { status: 400 });
  }
}
