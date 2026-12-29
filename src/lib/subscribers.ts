import { randomBytes, randomUUID } from "node:crypto";
import { getProduct, money } from "./catalog";
import { sql } from "./db";
import { sendShopEmail } from "./mail";
import { siteUrl } from "./site";

export type Subscriber = {
  id: string;
  email: string;
  unsubscribe_token: string;
  unsubscribed_at: string | null;
  welcome_email_sent_at: string | null;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function welcomeLine(id: string): string {
  const product = getProduct(id);
  if (!product) return `- ${id}`;
  return `- ${product.name} (${money(product.price)})`;
}

export function welcomeEmailText(unsubscribeUrl: string): string {
  return [
    "Hello,",
    "",
    "Welcome to True Corner Home. We're a small shop in Cedar Lake, Indiana, carrying organization products and simple DIY supplies for everyday rooms.",
    "",
    "If you're starting with one area of your home, these are a few places to begin:",
    welcomeLine("freestanding-entryway-coat-rack-organizer-with-shoe-storage-shelves"),
    welcomeLine("25-x-14-5-black-metal-hanging-jewelry-and-accessory-organizer"),
    welcomeLine("microfiber-cleaning-cloths-5pk-15x11in-multipurpose-washable-reusable-jhook-wrap-card"),
    welcomeLine("picture-hanging-kit"),
    "",
    "Free shipping on orders of $45.00 or more. Orders under $45.00 have a $5.99 shipping charge.",
    "",
    "Take 10% off your first order with code WELCOME10. Valid once per new customer; cannot be combined with bundle prices or other offers.",
    "",
    "Explore True Corner Home",
    `${siteUrl()}/shop`,
    "",
    "Thanks for joining us,",
    "True Corner Home",
    "",
    `Unsubscribe: ${unsubscribeUrl}`,
  ].join("\n");
}

export async function subscribeEmail(emailInput: string): Promise<void> {
  const email = emailInput.trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 120) throw new Error("Enter a valid email.");

  const existing = await sql<Subscriber>("select * from subscribers where email = $1", [email]);
  let subscriber = existing[0];
  if (!subscriber) {
    const rows = await sql<Subscriber>(
      `insert into subscribers (id, email, unsubscribe_token)
       values ($1, $2, $3)
       returning *`,
      [`sub_${randomUUID()}`, email, randomBytes(24).toString("hex")],
    );
    subscriber = rows[0];
  } else if (subscriber.unsubscribed_at) {
    const rows = await sql<Subscriber>(
      "update subscribers set unsubscribed_at = null where id = $1 returning *",
      [subscriber.id],
    );
    subscriber = rows[0];
  }

  if (!subscriber || subscriber.welcome_email_sent_at) return;

  const unsubscribeUrl = `${siteUrl()}/unsubscribe?token=${encodeURIComponent(subscriber.unsubscribe_token)}`;
  try {
    await sendShopEmail({
      to: email,
      subject: "Welcome to True Corner Home",
      text: welcomeEmailText(unsubscribeUrl),
      idempotencyKey: `welcome-${subscriber.id}`,
    });
    await sql("update subscribers set welcome_email_sent_at = now() where id = $1 and welcome_email_sent_at is null", [
      subscriber.id,
    ]);
  } catch (error) {
    console.error(`Welcome email failed for ${subscriber.id}:`, error instanceof Error ? error.message : error);
  }
}

export async function unsubscribeByToken(token: string): Promise<boolean> {
  if (!/^[0-9a-f]{48}$/i.test(token)) return false;
  const rows = await sql<{ id: string }>(
    "update subscribers set unsubscribed_at = now() where unsubscribe_token = $1 returning id",
    [token],
  );
  return rows.length > 0;
}

export async function listActiveSubscribers(): Promise<Subscriber[]> {
  return sql<Subscriber>(
    "select id, email, unsubscribe_token, unsubscribed_at, welcome_email_sent_at from subscribers where unsubscribed_at is null order by email",
  );
}
