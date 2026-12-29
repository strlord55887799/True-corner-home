import { createStripeCheckout, placeDemoOrder, type CartLineInput, type CustomerInput } from "@/lib/checkout";
import { paymentsMode } from "@/lib/payments";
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
      coupon?: string;
      marketingOptIn?: boolean;
    };
    const items = body.items ?? [];
    const customer = body.customer ?? ({} as CustomerInput);
    const email = String(customer.email ?? "").trim().toLowerCase();
    if (email && !(await allowRequest(`checkout:email:${email}`, 8, 10 * 60 * 1000))) {
      return Response.json({ error: "Please wait a few minutes and try checkout again." }, { status: 429 });
    }

    if (paymentsMode() === "demo") {
      const order = await placeDemoOrder(items, customer, body.coupon);
      return Response.json({ orderId: order.id, accessToken: order.access_token, mode: "demo" });
    }

    const origin = request.headers.get("origin") ?? "";
    const session = await createStripeCheckout(items, customer, origin, body.coupon, body.marketingOptIn === true);
    return Response.json({ url: session.url, mode: "stripe" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Checkout failed.";
    return Response.json({ error: message }, { status: 400 });
  }
}
