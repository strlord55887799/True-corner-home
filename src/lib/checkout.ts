import { randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import Stripe from "stripe";
import { cents, getBundle, getProduct, getSellable, shippingFor, store } from "./catalog";
import { sql } from "./db";
import { applyEligibleDiscount, codeDiscountRate, excludedByMargin, jan10Active, normalizeCode } from "./discounts";
import { getSupplierCosts } from "./supplier";
import { checkoutLineItems } from "./checkout-lines";
import { allowedCheckoutOrigin } from "./origin";
import { notifyCustomerOfPaidOrder, notifyOwnerOfPaidOrder } from "./order-email";
import { CHECKOUT_UNAVAILABLE, paymentsMode, stripeSecret } from "./payments";
import { subscribeEmail } from "./subscribers";
import { isConsentCollectionError, stripePromoConsentEnabled } from "./stripe-consent";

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

export type BundleComponent = {
  id: string;
  name: string;
  quantity: number;
};

export type PricedLine = {
  id: string;
  kind: "product" | "bundle";
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  image: string;
  components?: BundleComponent[];
};

export type PriceOptions = {
  code?: string;
  email?: string;
  now?: Date;
};

export type PricedCart = {
  items: PricedLine[];
  subtotal: number;
  discount: number;
  discountCode: string | null;
  shipping: number;
  total: number;
  message?: string;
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
  discount_code: string | null;
  discount_cents: number;
  notes: string | null;
  access_token: string | null;
  owner_email_sent_at: string | null;
  customer_email_sent_at: string | null;
  marketing_opt_in: boolean;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function priceCart(lines: CartLineInput[], options: PriceOptions = {}): Promise<PricedCart> {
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
    const bundle = item.kind === "bundle" ? getBundle(item.id) : undefined;
    items.push({
      id: item.id,
      kind: item.kind,
      name: item.name,
      quantity,
      unitPrice: item.price,
      lineTotal: Math.round(item.price * quantity * 100) / 100,
      image: item.image,
      components: bundle
        ? [...new Set(bundle.productIds)].map((productId) => ({
            id: productId,
            name: getProduct(productId)?.name ?? productId,
            quantity: quantity * bundle.productIds.filter((id) => id === productId).length,
          }))
        : undefined,
    });
  }

  const merchandiseCents = items.reduce((sum, item) => sum + cents(item.lineTotal), 0);
  const code = normalizeCode(options.code);
  let discountCents = 0;
  let message: string | undefined;
  if (code) {
    if (code !== "WELCOME10" && code !== "JAN10") throw new Error("That discount code is not valid.");
    if (code === "JAN10" && !jan10Active(options.now ?? new Date())) {
      throw new Error("JAN10 is valid January 1–31, 2027, through 11:59 PM Central Time.");
    }
    if (code === "WELCOME10") {
      const email = String(options.email ?? "").trim().toLowerCase();
      if (email && !EMAIL.test(email)) throw new Error("Enter your email to use WELCOME10.");
      if (!EMAIL.test(email)) throw new Error("Enter your email to use WELCOME10.");
      const prior = await sql<{ id: string }>(
        "select id from orders where customer_email = $1 and status in ('paid', 'demo_paid') limit 1",
        [email],
      );
      if (prior.length > 0) throw new Error("WELCOME10 is valid once, on a first order.");
    }
    const rate = codeDiscountRate(code);
    const costs = await getSupplierCosts(items.map((item) => item.id));
    const eligible = items.map((item) => {
      if (item.kind === "bundle" || getBundle(item.id)?.noDiscount) return false;
      const product = getProduct(item.id);
      if (product?.noDiscount) return false;
      if (!costs) return true;
      const cost = costs.get(item.id);
      if (cost === undefined) return true;
      return !excludedByMargin(item.unitPrice, cost, rate);
    });
    const applied = applyEligibleDiscount(
      items.map((item) => cents(item.lineTotal)),
      eligible.map((ok) => !ok),
      rate,
    );
    discountCents = applied.discountCents;
    message = applied.message;
    const shares = applied.shares;
    items.forEach((item, index) => {
      item.lineTotal = (cents(item.lineTotal) - shares[index]) / 100;
    });
  }

  const subtotal = (merchandiseCents - discountCents) / 100;
  const shipping = shippingFor(subtotal);
  const total = Math.round((subtotal + shipping) * 100) / 100;
  return {
    items,
    subtotal,
    discount: discountCents / 100,
    discountCode: discountCents > 0 ? code : null,
    shipping,
    total,
    ...(message ? { message } : {}),
  };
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
  discount: number;
  discountCode: string | null;
  marketingOptIn?: boolean;
}): Promise<OrderRecord> {
  const id = `ord_${randomUUID()}`;
  const accessToken = randomBytes(32).toString("hex");
  const rows = await sql<OrderRecord>(
    `insert into orders (
      id, status, payment_mode, stripe_session_id, customer_name, customer_email, customer_phone,
      shipping_line1, shipping_line2, shipping_city, shipping_state, shipping_postal, shipping_country,
      items, subtotal_cents, shipping_cents, total_cents, notes, access_token, discount_code, discount_cents, marketing_opt_in
    ) values (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15,$16,$17,$18,$19,$20,$21,$22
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
      options.discountCode,
      cents(options.discount),
      Boolean(options.marketingOptIn),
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

export async function placeDemoOrder(
  lines: CartLineInput[],
  customerInput: CustomerInput,
  code?: string,
): Promise<OrderRecord> {
  if (paymentsMode() !== "demo") {
    throw new Error(stripeSecret() ? "Demo checkout is off while Stripe is connected." : CHECKOUT_UNAVAILABLE);
  }
  const customer = validateCustomer(customerInput);
  const priced = await priceCart(lines, { code, email: customer.email });
  return saveOrder({
    status: "demo_paid",
    paymentMode: "demo",
    customer,
    ...priced,
  });
}

export async function createStripeCheckout(
  lines: CartLineInput[],
  origin: string,
  code?: string,
  email?: string,
  marketingOptIn = false,
): Promise<{ url: string }> {
  const secret = stripeSecret();
  if (secret === "") throw new Error("Stripe is not connected yet.");
  const allowedOrigin = allowedCheckoutOrigin(origin);

  const priced = await priceCart(lines, { code, email });
  const stripe = new Stripe(secret);
  const knownEmail = String(email ?? "").trim().toLowerCase();

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    ...(knownEmail ? { customer_email: knownEmail } : {}),
    customer_creation: "always",
    billing_address_collection: "auto",
    success_url: `${allowedOrigin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${allowedOrigin}/cart?canceled=1`,
    shipping_address_collection: { allowed_countries: ["US"] },
    phone_number_collection: { enabled: true },
    ...(stripePromoConsentEnabled() ? { consent_collection: { promotions: "auto" as const } } : {}),
    after_expiration: {
      recovery: {
        enabled: true,
        allow_promotion_codes: false,
      },
    },
    metadata: {
      cart: priced.items.map((item) => `${item.id}:${item.quantity}`).join(","),
      coupon: code ? String(code).trim().toUpperCase() : "",
      expected_total: String(cents(priced.total)),
      marketing_opt_in: marketingOptIn ? "1" : "0",
      marketing_consent_at: marketingOptIn ? new Date().toISOString() : "",
    },
    line_items: checkoutLineItems(priced),
  };

  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.create(params);
  } catch (error) {
    if (!params.consent_collection || !isConsentCollectionError(error)) throw error;
    console.error(
      "Stripe rejected consent_collection; retrying checkout without it:",
      error instanceof Error ? error.message : error,
    );
    const withoutConsent = { ...params };
    delete withoutConsent.consent_collection;
    session = await stripe.checkout.sessions.create(withoutConsent);
  }

  if (!session.url) throw new Error("Stripe did not return a checkout link.");
  return { url: session.url };
}

export async function fulfillStripeSession(sessionId: string): Promise<OrderRecord> {
  const existing = await getOrderByStripeSession(sessionId);
  if (existing) {
    await notifyOwnerOfPaidOrder(existing);
    await notifyCustomerOfPaidOrder(existing);
    if (existing.marketing_opt_in) await subscribePaidOrder(existing, true);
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
  const shippingDetails = session.collected_information?.shipping_details;
  const address = shippingDetails?.address ?? session.customer_details?.address;
  const customer = validateCustomer({
    name: shippingDetails?.name || session.customer_details?.name || "Customer",
    email: session.customer_details?.email || session.customer_email || "",
    phone: session.customer_details?.phone || "",
    line1: address?.line1 || "",
    line2: address?.line2 || "",
    city: address?.city || "",
    state: address?.state || "",
    postal: address?.postal_code || "",
    country: address?.country || "US",
    notes: "",
  });
  const priced = await priceCart(cart, {
    code: session.metadata?.coupon || "",
    email: customer.email,
    now: new Date((session.created ?? Math.floor(Date.now() / 1000)) * 1000),
  });
  if (session.amount_total !== cents(priced.total)) {
    throw new Error("Stripe total did not match the order total.");
  }

  try {
    const order = await saveOrder({
      status: "paid",
      paymentMode: "stripe",
      stripeSessionId: session.id,
      customer,
      marketingOptIn: session.metadata?.marketing_opt_in === "1",
      ...priced,
    });
    await notifyOwnerOfPaidOrder(order);
    await notifyCustomerOfPaidOrder(order);
    await subscribePaidOrder(order, session.metadata?.marketing_opt_in === "1");
    return order;
  } catch (error) {
    const raced = await getOrderByStripeSession(sessionId);
    if (raced) {
      await notifyOwnerOfPaidOrder(raced);
      await notifyCustomerOfPaidOrder(raced);
      if (raced.marketing_opt_in) await subscribePaidOrder(raced, true);
      return raced;
    }
    throw error;
  }
}

async function subscribePaidOrder(order: OrderRecord, optedIn: boolean): Promise<void> {
  if (!optedIn || order.status !== "paid") return;
  try {
    await subscribeEmail(order.customer_email, "checkout", { resubscribe: true });
  } catch (error) {
    console.error(`Checkout signup failed for ${order.id}:`, error instanceof Error ? error.message : error);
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
    discount_code: row.discount_code ?? null,
    discount_cents: row.discount_cents ?? 0,
    marketing_opt_in: Boolean(row.marketing_opt_in),
  };
}

export function publicStoreInfo() {
  return {
    payments: paymentsMode(),
    shippingFlatRate: store.shippingFlatRate,
    freeShippingOver: store.freeShippingOver,
  };
}
