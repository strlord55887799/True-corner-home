import { createStripeCheckout, placeDemoOrder, type CartLineInput, type CustomerInput } from "@/lib/checkout";
import { paymentsMode } from "@/lib/payments";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { items?: CartLineInput[]; customer?: CustomerInput };
    const items = body.items ?? [];
    const customer = body.customer ?? ({} as CustomerInput);

    if (paymentsMode() === "demo") {
      const order = await placeDemoOrder(items, customer);
      return Response.json({ orderId: order.id, mode: "demo" });
    }

    const origin = request.headers.get("origin") ?? "";
    const session = await createStripeCheckout(items, customer, origin);
    return Response.json({ url: session.url, mode: "stripe" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Checkout failed.";
    return Response.json({ error: message }, { status: 400 });
  }
}
