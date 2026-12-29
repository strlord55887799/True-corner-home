import { priceCart, type CartLineInput } from "@/lib/checkout";
import { allowRequest } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (!(await allowRequest("quote:global", 60, 10 * 60 * 1000))) {
      return Response.json({ error: "Please wait a few minutes and try again." }, { status: 429 });
    }
    const body = (await request.json()) as { items?: CartLineInput[]; coupon?: string; email?: string };
    const priced = await priceCart(body.items ?? [], { code: body.coupon, email: body.email });
    return Response.json(priced);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not price that cart.";
    return Response.json({ error: message }, { status: 400 });
  }
}
