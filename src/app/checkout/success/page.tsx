import Link from "next/link";
import { PurchaseTracker } from "@/components/PurchaseTracker";
import { optionalFeedId } from "@/lib/feed-ids";
import { SocialLinks } from "@/components/SocialLinks";
import { ThankYouSignup } from "@/components/ThankYouSignup";
import { fulfillStripeSession, orderConfirmationPath } from "@/lib/checkout";
import { money } from "@/lib/catalog";
import { deliveryNotes } from "@/lib/delivery";
import { subscriberStatus } from "@/lib/subscribers";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order confirmed" };

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;
  if (!sessionId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-serif text-4xl text-forest">Checkout</h1>
        <p className="mt-4">No checkout session was found.</p>
        <Link href="/shop" className="mt-4 inline-block text-forest underline">
          Back to the shop
        </Link>
      </div>
    );
  }

  try {
    const order = await fulfillStripeSession(sessionId);
    const status = await subscriberStatus(order.customer_email);
    const showPrompt = order.status === "paid" && !order.marketing_opt_in && status !== "active";
    const maskedEmail = order.customer_email.replace(/^(.).*(@.*)$/, "$1***$2");
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <PurchaseTracker
          orderId={order.id}
          value={order.total_cents / 100}
          paid={order.status === "paid" && order.payment_mode === "stripe"}
          items={order.items.map((item) => ({
            item_id: item.id,
            item_name: item.name,
            price: item.unitPrice,
            quantity: item.quantity,
          }))}
          metaItems={order.items.every((item) => optionalFeedId(item.id)) ? order.items.map((item) => ({
            id: optionalFeedId(item.id) ?? "",
            name: item.name,
            price: item.unitPrice,
            quantity: item.quantity,
          })) : undefined}
        />
        <h1 className="font-serif text-4xl text-forest">Thank you</h1>
        <p className="mt-3 text-muted">Your payment went through. Order {order.id} is recorded.</p>
        <p className="mt-2">Total {money(order.total_cents / 100)}</p>
        {deliveryNotes(order.items).map((note) => (
          <p key={note} className="mt-2 text-sm text-muted">{note}</p>
        ))}
        {order.marketing_opt_in ? (
          <p className="mt-3 text-sm">Thanks for joining our email list. We&apos;ll send you home tips and offers from True Corner Home.</p>
        ) : null}
        {showPrompt && order.access_token ? (
          <ThankYouSignup orderId={order.id} token={order.access_token} maskedEmail={maskedEmail} />
        ) : null}
        <SocialLinks tone="page" />
        <Link href={orderConfirmationPath(order)} className="mt-6 inline-block rounded-full bg-forest px-4 py-2 text-paper">
          View order
        </Link>
      </div>
    );
  } catch (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-serif text-4xl text-forest">Payment received?</h1>
        <p className="mt-3 text-muted">
          {error instanceof Error ? error.message : "We could not confirm this checkout yet."}
        </p>
        <Link href="/contact" className="mt-4 inline-block text-forest underline">
          Contact the shop
        </Link>
      </div>
    );
  }
}
