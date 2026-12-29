import { money } from "./catalog";
import { getSupplier } from "./supplier";
import { sql } from "./db";
import type { OrderRecord } from "./checkout";

const OWNER_EMAIL = "danmitchell085@gmail.com";
function mailFrom(): string {
  return process.env.RESEND_FROM?.trim() || "onboarding@resend.dev";
}

export function orderEmailSubject(orderId: string): string {
  return `True Corner Home new order ${orderId}`;
}

export function orderEmailBody(order: OrderRecord): string {
  const lines = [
    `Order id: ${order.id}`,
    `Date/time: ${formatOrderTime(order.created_at)}`,
    `Customer name: ${order.customer_name}`,
    `Customer email: ${order.customer_email}`,
    "Shipping address:",
    order.customer_name,
    order.shipping_line1,
  ];
  if (order.shipping_line2) lines.push(order.shipping_line2);
  lines.push(
    `${order.shipping_city}, ${order.shipping_state} ${order.shipping_postal}`,
    order.shipping_country || "US",
  );
  if (order.customer_phone) lines.push(`Phone: ${order.customer_phone}`);
  lines.push("", "Items:");
  for (const item of order.items) {
    const supplier = getSupplier(item.id);
    const extra = supplier
      ? `${supplier.itemNumber} · case pack ${supplier.casePack} · ${supplier.productUrl}`
      : "";
    lines.push(
      `- ${item.name}${extra ? ` (${extra})` : ""} × ${item.quantity} @ ${money(item.unitPrice)} = ${money(item.lineTotal)}`,
    );
    for (const component of item.components ?? []) {
      const part = getSupplier(component.id);
      const detail = part ? `${part.itemNumber} · case pack ${part.casePack} · ${part.productUrl}` : "";
      lines.push(`  - ${component.name}${detail ? ` (${detail})` : ""} × ${component.quantity}`);
    }
  }
  lines.push("");
  if (order.discount_cents > 0) {
    lines.push(`Discount: ${order.discount_code ?? "code"} −${money(order.discount_cents / 100)}`);
  }
  lines.push(
    `Shipping charged: ${order.shipping_cents === 0 ? "Free" : money(order.shipping_cents / 100)}`,
    `Order total: ${money(order.total_cents / 100)}`,
  );
  return lines.join("\n");
}

export async function notifyOwnerOfPaidOrder(order: OrderRecord): Promise<void> {
  if (order.payment_mode !== "stripe" || order.status !== "paid") return;
  if (order.owner_email_sent_at) return;

  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  if (apiKey === "") {
    console.error(`Order email skipped for ${order.id}: RESEND_API_KEY is not set`);
    return;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
        "idempotency-key": order.id,
      },
      body: JSON.stringify({
        from: mailFrom(),
        to: [OWNER_EMAIL],
        subject: orderEmailSubject(order.id),
        text: orderEmailBody(order),
      }),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`Resend returned ${response.status}${detail ? `: ${detail.slice(0, 300)}` : ""}`);
    }
    await sql("update orders set owner_email_sent_at = now() where id = $1 and owner_email_sent_at is null", [order.id]);
  } catch (error) {
    console.error(`Order email failed for ${order.id}:`, error instanceof Error ? error.message : error);
  }
}

function formatOrderTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString();
}
