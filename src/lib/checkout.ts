import { randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import Stripe from "stripe";
import { cents, getSellable, shippingFor, store } from "./catalog";
import { sql } from "./db";
import { allowedCheckoutOrigin } from "./origin";
import { notifyOwnerOfPaidOrder } from "./order-email";
import { paymentsMode, stripeSecret } from "./payments";

export type CartLineInput = {
  id: string;
  quantity: number;
};

export type CustomerInput = {
  name: string;
  email: string;
  phone?: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postal: string;
  country: string;
  notes?: string;
};

export type PricedLine = {
  id: string;
  kind: "product" | "bundle";
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  image: string;
};

export type OrderRecord = {
  id: string;
  created_at: string;
  status: string;
  payment_mode: string;
  stripe_session_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  shipping_line1: string;
  shipping_line2: string | null;
  shipping_city: string;
  shipping_state: string;
  shipping_postal: string;
  shipping_country: string | null;
  items: PricedLine[];
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  notes: string | null;
  access_token: string | null;
  owner_email_sent_at: string | null;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function priceCart(lines: CartLineInput[]): {
  items: PricedLine[];
  subtotal: number;
  shipping: number;
  total: number;
} {
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > 30) {
    throw new Error("Add at least one item to the cart.");
  }

  const merged = new Map<string, number>();
  for (const line of lines) {
    const id = String(line.id ?? "").trim();
    const quantity = Number(line.quantity);
    if (!id || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      throw new Error("Each cart item needs a valid quantity.");
    }
    merged.set(id, (merged.get(id) ?? 0) + quantity);
  }

  const items: PricedLine[] = [];
  for (const [id, quantity] of merged) {
    if (quantity > 20) throw new Error("Each cart item needs a valid quantity.");
    const item = getSellable(id);
    if (!item) throw new Error("One of the items is no longer in the catalog.");
    if (!item.inStock) throw new Error(`${item.name} is out of stock.`);
    items.push({
      id: item.id,
      kind: item.kind,
      name: item.name,
      quantity,
      unitPrice: item.price,
      lineTotal: Math.round(item.price * quantity * 100) / 100,
      image: item.image,
    });
  }

  const subtotal = Math.round(items.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100;
  const shipping = shippingFor(subtotal);
  const total = Math.round((subtotal + shipping) * 100) / 100;
  return { items, subtotal, shipping, total };
}

export function validateCustomer(input: CustomerInput): CustomerInput {
  const customer = {
    name: String(input.name ?? "").trim(),
    email: String(input.email ?? "").trim().toLowerCase(),
    phone: String(input.phone ?? "").trim(),
    line1: String(input.line1 ?? "").trim(),
    line2: String(input.line2 ?? "").trim(),
    city: String(input.city ?? "").trim(),
    state: String(input.state ?? "").trim(),
    postal: String(input.postal ?? "").trim(),
    country: String(input.country ?? "").trim().toUpperCase() || "US",
    notes: String(input.notes ?? "").trim(),
  };

  if (customer.name.length < 2 || customer.name.length > 80) throw new Error("Enter your name.");
  if (!EMAIL.test(customer.email) || customer.email.length > 120) throw new Error("Enter a valid email.");
  if (customer.phone.length > 30) throw new Error("Phone number is too long.");
  if (customer.line1.length < 3 || customer.line1.length > 120) throw new Error("Enter a street address.");
  if (customer.line2.length > 120) throw new Error("Address line 2 is too long.");
  if (customer.city.length < 2 || customer.city.length > 80) throw new Error("Enter a city.");
  if (customer.state.length < 2 || customer.state.length > 40) throw new Error("Enter a state.");
  if (customer.postal.length < 3 || customer.postal.length > 20) throw new Error("Enter a ZIP code.");
  if (customer.country.length < 2 || customer.country.length > 40) throw new Error("Enter a country.");
  if (customer.notes.length > 500) throw new Error("Notes are too long.");
  return customer;
}

export async function saveOrder(options: {
  status: string;
  paymentMode: "demo" | "stripe";
  stripeSessionId?: string | null;
  customer: CustomerInput;
  items: PricedLine[];
  subtotal: number;
  shipping: number;
  total: number;
}): Promise<OrderRecord> {
  const id = `ord_${randomUUID()}`;
  const accessToken = randomBytes(32).toString("hex");
  const rows = await sql<OrderRecord>(
    `insert into orders (
      id, status, payment_mode, stripe_session_id, customer_name, customer_email, customer_phone,
      shipping_line1, shipping_line2, shipping_city, shipping_state, shipping_postal, shipping_country,
      items, subtotal_cents, shipping_cents, total_cents, notes, access_token
    ) values (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15,$16,$17,$18,$19
    ) returning *`,
    [
      id,
      options.status,
      options.paymentMode,
      options.stripeSessionId ?? null,
      options.customer.name,
      options.customer.email,
      options.customer.phone || null,
      options.customer.line1,
      options.customer.line2 || null,
      options.customer.city,
      options.customer.state,
      options.customer.postal,
      options.customer.country,
      JSON.stringify(options.items),
      cents(options.subtotal),
      cents(options.shipping),
      cents(options.total),
      options.customer.notes || null,
      accessToken,
    ],
  );
  return normalizeOrder(rows[0]);
}

export async function getOrder(id: string): Promise<OrderRecord | null> {
  if (!/^ord_[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = await sql<OrderRecord>("select * from orders where id = $1", [id]);
  return rows[0] ? normalizeOrder(rows[0]) : null;
}

export async function getOrderForConfirmation(id: string, token: string): Promise<OrderRecord | null> {
  if (!/^[0-9a-f]{64}$/i.test(token)) return null;
  const order = await getOrder(id);
  if (!order?.access_token) return null;
  const expected = Buffer.from(order.access_token);
  const received = Buffer.from(token);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;
  return order;
}

export function orderConfirmationPath(order: Pick<OrderRecord, "id" | "access_token">): string {
  if (!order.access_token) return `/order/${order.id}`;
  return `/order/${order.id}?token=${encodeURIComponent(order.access_token)}`;
}

export async function getOrderByStripeSession(sessionId: string): Promise<OrderRecord | null> {
  const rows = await sql<OrderRecord>("select * from orders where stripe_session_id = $1", [sessionId]);
  return rows[0] ? normalizeOrder(rows[0]) : null;
}

export async function listOrders(): Promise<OrderRecord[]> {
  const rows = await sql<OrderRecord>("select * from orders order by created_at desc limit 200");
  return rows.map(normalizeOrder);
}

export async function placeDemoOrder(lines: CartLineInput[], customerInput: CustomerInput): Promise<OrderRecord> {
  if (paymentsMode() !== "demo") {
    throw new Error("Demo checkout is off while Stripe is connected.");
  }
  const priced = priceCart(lines);
  const customer = validateCustomer(customerInput);
  return saveOrder({
    status: "demo_paid",
    paymentMode: "demo",
    customer,
    ...priced,
  });
}

export async function createStripeCheckout(
  lines: CartLineInput[],
  customerInput: CustomerInput,
  origin: string,
): Promise<{ url: string }> {
  const secret = stripeSecret();
  if (secret === "") throw new Error("Stripe is not connected yet.");
  const allowedOrigin = allowedCheckoutOrigin(origin);

  const priced = priceCart(lines);
  const customer = validateCustomer(customerInput);
  const stripe = new Stripe(secret);

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: customer.email,
    success_url: `${allowedOrigin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${allowedOrigin}/checkout?canceled=1`,
    shipping_address_collection: { allowed_countries: ["US"] },
    phone_number_collection: { enabled: true },
    metadata: {
      customer_name: customer.name,
      customer_phone: customer.phone ?? "",
      notes: customer.notes ?? "",
      line1: customer.line1,
      line2: customer.line2 ?? "",
      city: customer.city,
      state: customer.state,
      postal: customer.postal,
      country: customer.country,
      cart: priced.items.map((item) => `${item.id}:${item.quantity}`).join(","),
    },
    line_items: [
      ...priced.items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "usd",
          unit_amount: cents(item.unitPrice),
          product_data: { name: item.name },
        },
      })),
      ...(priced.shipping > 0
        ? [
            {
              quantity: 1,
              price_data: {
                currency: "usd",
                unit_amount: cents(priced.shipping),
                product_data: { name: "Shipping" },
              },
            },
          ]
        : []),
    ],
  });

  if (!session.url) throw new Error("Stripe did not return a checkout link.");
  return { url: session.url };
}

export async function fulfillStripeSession(sessionId: string): Promise<OrderRecord> {
  const existing = await getOrderByStripeSession(sessionId);
  if (existing) {
    await notifyOwnerOfPaidOrder(existing);
    return existing;
  }

  const secret = stripeSecret();
  if (secret === "") throw new Error("Stripe is not connected.");
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) throw new Error("Invalid checkout session.");

  const stripe = new Stripe(secret);
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid") {
    throw new Error("Payment is not complete yet.");
  }

  const cart = parseCartMetadata(session.metadata?.cart || "");
  const priced = priceCart(cart);
  const shippingDetails = session.collected_information?.shipping_details;
  const address = shippingDetails?.address;
  const customer = validateCustomer({
    name: shippingDetails?.name || session.metadata?.customer_name || "Customer",
    email: session.customer_details?.email || session.customer_email || "",
    phone: session.customer_details?.phone || session.metadata?.customer_phone || "",
    line1: address?.line1 || session.metadata?.line1 || "",
    line2: address?.line2 || session.metadata?.line2 || "",
    city: address?.city || session.metadata?.city || "",
    state: address?.state || session.metadata?.state || "",
    postal: address?.postal_code || session.metadata?.postal || "",
    country: address?.country || session.metadata?.country || "US",
    notes: session.metadata?.notes || "",
  });

  try {
    const order = await saveOrder({
      status: "paid",
      paymentMode: "stripe",
      stripeSessionId: session.id,
      customer,
      ...priced,
    });
    await notifyOwnerOfPaidOrder(order);
    return order;
  } catch (error) {
    const raced = await getOrderByStripeSession(sessionId);
    if (raced) {
      await notifyOwnerOfPaidOrder(raced);
      return raced;
    }
    throw error;
  }
}

function parseCartMetadata(value: string): CartLineInput[] {
  if (!value.trim()) return [];
  return value.split(",").map((part) => {
    const [id, quantity] = part.split(":");
    return { id: id ?? "", quantity: Number(quantity) };
  });
}

function normalizeOrder(row: OrderRecord): OrderRecord {
  return {
    ...row,
    items: typeof row.items === "string" ? (JSON.parse(row.items) as PricedLine[]) : row.items,
    created_at: typeof row.created_at === "string" ? row.created_at : new Date(row.created_at).toISOString(),
  };
}

export function publicStoreInfo() {
  return {
    payments: paymentsMode(),
    shippingFlatRate: store.shippingFlatRate,
    freeShippingOver: store.freeShippingOver,
  };
}
