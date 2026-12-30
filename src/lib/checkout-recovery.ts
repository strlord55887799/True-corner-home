import type Stripe from "stripe";
import { getSellable, money } from "./catalog";
import { sql } from "./db";
import { sendShopEmail } from "./mail";
import { supportEmail } from "./site";

export const RECOVERY_CART_URL = "https://truecornerhome.com/cart";
export const RECOVERY_FROM = "True Corner Home <support@truecornerhome.com>";
export const RECOVERY_SUBJECT = "You left something in your cart";

export type RecoveryLine = {
  name: string;
  quantity: number;
  amount: number | null;
};

export type RecoverySession = {
  id: string;
  livemode?: boolean | null;
  status?: string | null;
  payment_status?: string | null;
  customer_email?: string | null;
  customer_details?: { email?: string | null } | null;
  consent?: { promotions?: string | null } | null;
  after_expiration?: { recovery?: { url?: string | null } | null } | null;
  metadata?: { cart?: string | null } | null;
};

export function recoveryEmailsAllowTest(): boolean {
  const flag = process.env.STRIPE_RECOVERY_ALLOW_TEST?.trim().toLowerCase() ?? "";
  return flag === "1" || flag === "true";
}

export function recoveryRecipient(session: RecoverySession): string {
  return String(session.customer_details?.email || session.customer_email || "")
    .trim()
    .toLowerCase();
}

export function shouldSendRecoveryEmail(session: RecoverySession, allowTest = recoveryEmailsAllowTest()): boolean {
  if (!session.id) return false;
  if (session.livemode === false && !allowTest) return false;
  if (session.status === "complete" || session.payment_status === "paid") return false;
  if (session.consent?.promotions !== "opt_in") return false;
  return recoveryRecipient(session) !== "";
}

export function recoveryCheckoutUrl(session: RecoverySession): string {
  const url = session.after_expiration?.recovery?.url?.trim() ?? "";
  return url || RECOVERY_CART_URL;
}

export function recoveryLinesFromCartMetadata(cart: string | null | undefined): RecoveryLine[] {
  if (!cart?.trim()) return [];
  return cart.split(",").flatMap((part) => {
    const [id, quantityRaw] = part.split(":");
    const item = getSellable(String(id ?? "").trim());
    const quantity = Number(quantityRaw);
    if (!item || !Number.isInteger(quantity) || quantity < 1) return [];
    return [{ name: item.name, quantity, amount: Math.round(item.price * quantity * 100) / 100 }];
  });
}

export function recoveryEmailText(options: {
  lines: RecoveryLine[];
  checkoutUrl: string;
  unsubscribeUrl?: string | null;
}): string {
  const rows = ["You left items in your True Corner Home checkout.", ""];
  if (options.lines.length > 0) {
    rows.push("Items:");
    for (const line of options.lines) {
      const price = line.amount == null ? "" : ` · ${money(line.amount)}`;
      rows.push(`- ${line.name} × ${line.quantity}${price}`);
    }
    rows.push("");
  }
  rows.push(
    `Return to checkout: ${options.checkoutUrl}`,
    "",
    "True Corner Home",
    "",
    "You're getting this because you agreed to emails at checkout.",
  );
  if (options.unsubscribeUrl) {
    rows.push(`Unsubscribe: ${options.unsubscribeUrl}`);
  }
  rows.push(`If you don't want these reminders, reply to this email or write to ${supportEmail()}.`);
  return rows.join("\n");
}

export function recoveryEmailHtml(options: {
  lines: RecoveryLine[];
  checkoutUrl: string;
  unsubscribeUrl?: string | null;
}): string {
  const escape = (value: string) =>
    value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const items =
    options.lines.length > 0
      ? `<ul>${options.lines
          .map((line) => {
            const price = line.amount == null ? "" : ` · ${escape(money(line.amount))}`;
            return `<li>${escape(line.name)} × ${line.quantity}${price}</li>`;
          })
          .join("")}</ul>`
      : "";
  const unsubscribe = options.unsubscribeUrl
    ? `<p><a href="${escape(options.unsubscribeUrl)}">Unsubscribe</a></p>`
    : "";
  return [
    "<p>You left items in your True Corner Home checkout.</p>",
    items,
    `<p><a href="${escape(options.checkoutUrl)}" style="display:inline-block;background:#2f4a3c;color:#fffdf9;padding:12px 18px;border-radius:999px;text-decoration:none;">Return to checkout</a></p>`,
    "<p>True Corner Home</p>",
    "<p>You're getting this because you agreed to emails at checkout.</p>",
    unsubscribe,
    `<p>If you don't want these reminders, reply to this email or write to ${escape(supportEmail())}.</p>`,
  ].join("");
}

async function unsubscribeUrlFor(email: string): Promise<string | null> {
  const rows = await sql<{ unsubscribe_token: string; unsubscribed_at: string | null }>(
    "select unsubscribe_token, unsubscribed_at from subscribers where email = $1 limit 1",
    [email],
  );
  const subscriber = rows[0];
  if (!subscriber || subscriber.unsubscribed_at) return null;
  return `https://truecornerhome.com/unsubscribe?token=${encodeURIComponent(subscriber.unsubscribe_token)}`;
}

async function claimRecoverySend(sessionId: string): Promise<boolean> {
  const rows = await sql<{ session_id: string }>(
    "insert into checkout_recovery_emails (session_id) values ($1) on conflict (session_id) do nothing returning session_id",
    [sessionId],
  );
  return rows.length > 0;
}

async function releaseRecoverySend(sessionId: string): Promise<void> {
  await sql("delete from checkout_recovery_emails where session_id = $1", [sessionId]);
}

export async function sendAbandonedCheckoutEmail(
  stripe: Stripe,
  sessionInput: Stripe.Checkout.Session,
): Promise<"sent" | "skipped"> {
  const session = await stripe.checkout.sessions.retrieve(sessionInput.id);
  if (!shouldSendRecoveryEmail(session)) return "skipped";

  const existingOrder = await sql<{ id: string }>("select id from orders where stripe_session_id = $1 limit 1", [session.id]);
  if (existingOrder.length > 0) return "skipped";

  const claimed = await claimRecoverySend(session.id);
  if (!claimed) return "skipped";

  try {
    let lines: RecoveryLine[] = [];
    try {
      const listed = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });
      lines = listed.data
        .filter((item) => (item.description ?? "") !== "Shipping")
        .map((item) => ({
          name: item.description || "Item",
          quantity: item.quantity ?? 1,
          amount: item.amount_total == null ? null : item.amount_total / 100,
        }));
    } catch {
      lines = recoveryLinesFromCartMetadata(session.metadata?.cart);
    }
    if (lines.length === 0) lines = recoveryLinesFromCartMetadata(session.metadata?.cart);

    const email = recoveryRecipient(session);
    const checkoutUrl = recoveryCheckoutUrl(session);
    const unsubscribeUrl = await unsubscribeUrlFor(email);
    await sendShopEmail({
      to: email,
      from: RECOVERY_FROM,
      subject: RECOVERY_SUBJECT,
      text: recoveryEmailText({ lines, checkoutUrl, unsubscribeUrl }),
      html: recoveryEmailHtml({ lines, checkoutUrl, unsubscribeUrl }),
      idempotencyKey: session.id,
      replyTo: supportEmail(),
    });
    return "sent";
  } catch (error) {
    await releaseRecoverySend(session.id);
    throw error;
  }
}
