import { createStripeCheckout, placeDemoOrder, type CartLineInput, type CustomerInput } from "@/lib/checkout";
import { CHECKOUT_UNAVAILABLE, paymentsMode } from "@/lib/payments";
import { allowRequest } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (!(await allowRequest("checkout:global", 40, 10 * 60 * 1000))) {
      return Response.json({ error: "Please wait a few minutes and try checkout again." }, { status: 429 });
    }

    const body = (await request.json()) as {
      items?: CartLineInput[];
      customer?: CustomerInput;
      email?: string;
      coupon?: string;
      marketingOptIn?: boolean;
    };
    const items = body.items ?? [];
    const customer = body.customer ?? ({} as CustomerInput);
    const email = String(body.email ?? customer.email ?? "").trim().toLowerCase();
    if (email && !(await allowRequest(`checkout:email:${email}`, 8, 10 * 60 * 1000))) {
      return Response.json({ error: "Please wait a few minutes and try checkout again." }, { status: 429 });
    }

    const mode = paymentsMode();
    if (mode === "demo") {
      const order = await placeDemoOrder(items, customer, body.coupon);
      return Response.json({ orderId: order.id, accessToken: order.access_token, mode: "demo" });
    }
    if (mode !== "stripe") {
      return Response.json({ error: CHECKOUT_UNAVAILABLE }, { status: 503 });
    }

    const origin = request.headers.get("origin") ?? "";
    const session = await createStripeCheckout(items, origin, body.coupon, email, body.marketingOptIn === true);
    return Response.json({ url: session.url, mode: "stripe" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Checkout failed.";
    return Response.json({ error: message }, { status: 400 });
  }
}
