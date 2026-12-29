import Link from "next/link";
import { headers } from "next/headers";
import { listOrders } from "@/lib/checkout";
import { money } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { getOwner, grokIdentityEnabled } from "@/lib/owner";
import { OwnerLoginForm } from "@/components/OwnerLoginForm";
import { getSuppliers } from "@/lib/supplier";

export const dynamic = "force-dynamic";
export const metadata = { title: "Orders", robots: { index: false, follow: false } };

type ContactMessage = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  message: string;
};

type Subscriber = {
  id: string;
  created_at: string;
  email: string;
};

export default async function OrdersPage() {
  const owner = await getOwner(await headers());
  if (!owner) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-serif text-4xl text-forest">Orders</h1>
        <p className="mt-4 text-muted">
          {grokIdentityEnabled()
            ? "This page is for the shop owner. Sign in with Grok Bot to view orders."
            : "This page is for the shop owner."}
        </p>
        {grokIdentityEnabled() ? null : <OwnerLoginForm />}
      </div>
    );
  }

  const orders = await listOrders();
  const supplierIds = orders.flatMap((order) =>
    order.items.flatMap((item) => [item.id, ...(item.components ?? []).map((component) => component.id)]),
  );
  const suppliers = await getSuppliers(supplierIds);
  const messages = await sql<ContactMessage>(
    "select id, created_at, name, email, message from contact_messages order by created_at desc limit 100",
  );
  const subscribers = await sql<Subscriber>(
    "select id, created_at, email from subscribers order by created_at desc limit 200",
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Orders</h1>
      <p className="mt-2 text-sm">
        <Link href="/promo" className="text-forest underline">
          Compose weekly promo email
        </Link>
      </p>
      <p className="mt-2 text-sm text-muted">
        Signed in as {owner.name}.
      </p>
      {orders.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-line bg-paper p-5">No orders yet.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="rounded-2xl border border-line bg-paper p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{order.customer_name}</p>
                  <p className="text-sm text-muted">{order.customer_email}</p>
                </div>
                <p className="text-sm">
                  {order.payment_mode === "demo" ? "Demo" : "Stripe"} · {money(order.total_cents / 100)}
                </p>
              </div>
              <p className="mt-2 text-sm text-muted">
                {order.shipping_line1}
                {order.shipping_line2 ? `, ${order.shipping_line2}` : ""}, {order.shipping_city}, {order.shipping_state}{" "}
                {order.shipping_postal}
                {order.shipping_country ? `, ${order.shipping_country}` : ""}
                {order.customer_phone ? ` · ${order.customer_phone}` : ""}
              </p>
              <ul className="mt-3 space-y-1 text-sm">
                {order.items.map((item) => {
                  const supplier = suppliers.get(item.id);
                  return (
                    <li key={`${order.id}-${item.id}`}>
                      {item.name} × {item.quantity}
                      {supplier ? ` · ${supplier.itemNumber} · case ${supplier.casePack}` : ""}
                      {item.components?.length ? (
                        <ul className="mt-1 list-disc pl-5 text-muted">
                          {item.components.map((component) => {
                            const part = suppliers.get(component.id);
                            return (
                              <li key={`${order.id}-${item.id}-${component.id}`}>
                                {component.name} × {component.quantity}
                                {part ? ` · ${part.itemNumber} · case ${part.casePack}` : ""}
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              {order.notes ? <p className="mt-2 text-sm">Notes: {order.notes}</p> : null}
              <p className="mt-2 text-xs text-muted">{order.id}</p>
            </article>
          ))}
        </div>
      )}

      <h2 className="mt-10 font-serif text-3xl text-forest">Subscribers</h2>
      {subscribers.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-line bg-paper p-5">No email signups yet.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {subscribers.map((subscriber) => (
            <li key={subscriber.id} className="rounded-2xl border border-line bg-paper px-4 py-3 text-sm">
              {subscriber.email}
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-10 font-serif text-3xl text-forest">Messages</h2>
      {messages.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-line bg-paper p-5">No messages yet.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {messages.map((message) => (
            <article key={message.id} className="rounded-2xl border border-line bg-paper p-4">
              <p className="font-medium">
                {message.name} · {message.email}
              </p>
              <p className="mt-2 text-sm">{message.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
