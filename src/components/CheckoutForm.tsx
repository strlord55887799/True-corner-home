"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { useCart } from "./CartProvider";
import { finishMetaCheckout, trackMetaCart } from "@/lib/meta-pixel";
import { DiscountHint } from "./DiscountHint";
import { getSellable, money, shippingFor, store } from "@/lib/catalog";

function CheckoutFormInner({ payments }: { payments: "demo" | "stripe" }) {
  const router = useRouter();
  const params = useSearchParams();
  const { lines, ready, clear } = useCart();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [email, setEmail] = useState("");
  const [quote, setQuote] = useState<{ subtotal: number; discount: number; shipping: number; total: number; discountCode: string | null; message?: string } | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("tch-checkout-coupon");
      if (saved) setCoupon(saved);
    } catch {
      // A blocked session store just leaves the coupon field empty.
    }
  }, []);

  const items = useMemo(
    () =>
      lines
        .map((line) => {
          const item = getSellable(line.id);
          return item ? { ...line, item } : null;
        })
        .filter((line) => line !== null),
    [lines],
  );
  const subtotal = quote?.subtotal ?? items.reduce((sum, line) => sum + line.item.price * line.quantity, 0);
  const shipping = quote?.shipping ?? shippingFor(items.reduce((sum, line) => sum + line.item.price * line.quantity, 0));
  const discount = quote?.discount ?? 0;
  const total = quote?.total ?? subtotal + shipping;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const form = new FormData(event.currentTarget);
    const customer = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      line1: String(form.get("line1") ?? ""),
      line2: String(form.get("line2") ?? ""),
      city: String(form.get("city") ?? ""),
      state: String(form.get("state") ?? ""),
      postal: String(form.get("postal") ?? ""),
      country: String(form.get("country") ?? "US"),
      notes: String(form.get("notes") ?? ""),
    };

    try {
      const metaCheckout = trackMetaCart("InitiateCheckout", lines);
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: lines, customer, coupon, marketingOptIn }),
      });
      const data = (await response.json()) as {
        error?: string;
        url?: string;
        orderId?: string;
        accessToken?: string;
      };
      if (!response.ok) throw new Error(data.error || "Checkout failed.");
      if (data.url) {
        await finishMetaCheckout(metaCheckout);
        window.location.href = data.url;
        return;
      }
      if (data.orderId && data.accessToken) {
        clear();
        router.push(`/order/${data.orderId}?token=${encodeURIComponent(data.accessToken)}`);
        return;
      }
      throw new Error("Checkout did not finish.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
      setPending(false);
    }
  }

  if (!ready) return <p className="mt-6 text-muted">Loading checkout…</p>;
  if (items.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-line bg-paper p-6">
        <p>Your cart is empty.</p>
        <Link href="/shop" className="mt-4 inline-block text-forest underline">
          Back to the shop
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5">
      {params.get("canceled") ? (
        <p className="rounded-2xl border border-line bg-paper p-4 text-sm">Checkout was canceled. Your cart is still here.</p>
      ) : null}
      <div className="rounded-2xl border border-line bg-paper p-4">
        <p className="font-medium">{payments === "demo" ? "Demo checkout" : "Pay with Stripe"}</p>
        <p className="mt-1 text-sm text-muted">
          {payments === "demo"
            ? "No card is charged. The order is saved so the shop owner can see it."
            : "You will finish payment on Stripe’s secure checkout page."}
        </p>
        <ul className="mt-3 space-y-1 text-sm">
          {items.map((line) => (
            <li key={line.id} className="flex justify-between gap-3">
              <span>
                {line.item.name} × {line.quantity}
              </span>
              <span>{money(line.item.price * line.quantity)}</span>
            </li>
          ))}
        </ul>
        {discount > 0 ? (
          <div className="mt-3 flex justify-between text-sm">
            <span>Discount{quote?.discountCode ? ` (${quote.discountCode})` : ""}</span>
            <span>−{money(discount)}</span>
          </div>
        ) : null}
        <div className="mt-3 flex justify-between text-sm">
          <span>Shipping</span>
          <span>{shipping === 0 ? "Free" : money(shipping)}</span>
        </div>
        <div className="mt-2 flex justify-between font-medium">
          <span>Total</span>
          <span>{money(total)}</span>
        </div>
        <p className="mt-2 text-xs text-muted">Free shipping on orders of {money(store.freeShippingOver)} or more.</p>
        <DiscountHint />
        <div className="mt-3 flex gap-2">
          <input
            value={coupon}
            onChange={(event) => setCoupon(event.target.value)}
            placeholder="Discount code"
            className="w-full rounded-full border border-line px-3 py-2 text-sm"
          />
          <button
            type="button"
            className="rounded-full border border-forest px-3 py-2 text-sm text-forest"
            onClick={async () => {
              setQuoteError("");
              const response = await fetch("/api/checkout/quote", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ items: lines, coupon, email }),
              });
              const data = (await response.json()) as {
                error?: string;
                subtotal: number;
                discount: number;
                shipping: number;
                total: number;
                discountCode: string | null;
                message?: string;
              };
              if (!response.ok) {
                setQuote(null);
                setQuoteError(data.error || "That code could not be applied.");
                return;
              }
              setQuote(data);
            }}
          >
            Apply
          </button>
        </div>
        {quoteError ? <p className="mt-2 text-sm text-clay">{quoteError}</p> : null}
        {quote?.message ? <p className="mt-2 text-sm text-clay">{quote.message}</p> : null}
      </div>

      <div className="grid gap-3 rounded-2xl border border-line bg-paper p-4">
        <Field name="name" label="Full name" autoComplete="name" required />
        <label className="text-sm">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line px-3 py-2"
          />
        </label>
        <div className="rounded-xl border border-line p-3 text-sm">
          <p className="font-medium">Stay in touch with True Corner Home</p>
          <p className="mt-1 text-muted">Get home tips, new arrivals, and email-only offers. Your order updates will arrive either way.</p>
          <label className="mt-2 flex items-start gap-2">
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(event) => setMarketingOptIn(event.target.checked)}
              className="mt-1"
            />
            <span>Yes, email me tips and offers from True Corner Home.</span>
          </label>
          <p className="mt-2 text-xs text-muted">
            This is optional. By checking this box, you agree to receive marketing emails from True Corner Home after your purchase. Unsubscribe anytime using the link in any email. See our{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <Field name="phone" label="Phone (optional)" type="tel" autoComplete="tel" />
        <Field name="line1" label="Street address" autoComplete="address-line1" required />
        <Field name="line2" label="Apartment, suite (optional)" autoComplete="address-line2" />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field name="city" label="City" autoComplete="address-level2" required />
          <Field name="state" label="State" autoComplete="address-level1" required />
          <Field name="postal" label="ZIP" autoComplete="postal-code" required />
        </div>
        <Field name="country" label="Country" autoComplete="country" required defaultValue="US" />
        <label className="text-sm">
          Order notes (optional)
          <textarea name="notes" rows={3} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
        </label>
      </div>

      {error ? <p className="text-sm text-clay">{error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-forest px-4 py-3 font-medium text-paper disabled:opacity-60"
      >
        {pending ? "Working…" : payments === "demo" ? "Place demo order" : "Continue to Stripe"}
      </button>
    </form>
  );
}

function Field({
  name,
  label,
  type = "text",
  autoComplete,
  required,
  defaultValue,
}: {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <label className="text-sm">
      {label}
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        defaultValue={defaultValue}
        className="mt-1 w-full rounded-xl border border-line px-3 py-2"
      />
    </label>
  );
}

export function CheckoutForm({ payments }: { payments: "demo" | "stripe" }) {
  return (
    <Suspense fallback={<p className="mt-6 text-muted">Loading checkout…</p>}>
      <CheckoutFormInner payments={payments} />
    </Suspense>
  );
}
