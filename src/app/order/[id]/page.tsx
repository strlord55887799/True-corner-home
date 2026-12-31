import Link from "next/link";
import { notFound } from "next/navigation";
import { PurchaseTracker } from "@/components/PurchaseTracker";
import { optionalFeedId } from "@/lib/feed-ids";
import { SocialLinks } from "@/components/SocialLinks";
import { getOrderForConfirmation } from "@/lib/checkout";
import { money } from "@/lib/catalog";
import { deliveryNotes } from "@/lib/delivery";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order" };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { id } = await params;
  const { token } = await searchParams;
  const order = await getOrderForConfirmation(id, token ?? "");
  if (!order) notFound();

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
      <h1 className="font-serif text-4xl text-forest">Order received</h1>
      <p className="mt-3 text-muted">
        {order.payment_mode === "demo"
          ? "This was a demo order. No payment was charged."
          : "Thank you. The shop has your order."}
      </p>
      <div className="mt-6 rounded-2xl border border-line bg-paper p-5">
        <p className="text-sm text-muted">Order {order.id}</p>
        <p className="mt-1">{order.customer_name}</p>
        <p className="text-sm text-muted">{order.customer_email}</p>
        <ul className="mt-4 space-y-2 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>{money(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between text-sm">
          <span>Shipping</span>
          <span>{order.shipping_cents === 0 ? "Free" : money(order.shipping_cents / 100)}</span>
        </div>
        <div className="mt-2 flex justify-between font-medium">
          <span>Total</span>
          <span>{money(order.total_cents / 100)}</span>
        </div>
      </div>
      {deliveryNotes(order.items).map((note) => (
        <p key={note} className="mt-2 text-sm text-muted">{note}</p>
      ))}
      <SocialLinks tone="page" />
      <Link href="/shop" className="mt-6 inline-block text-forest underline">
        Keep shopping
      </Link>
    </div>
  );
}
