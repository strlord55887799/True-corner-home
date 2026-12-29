"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { getSellable, money, shippingFor, store, upsellProducts } from "@/lib/catalog";
import { AddToCartButton } from "./AddToCartButton";

export function CartView() {
  const { lines, ready, setQuantity, remove } = useCart();

  if (!ready) return <p className="mt-6 text-muted">Loading cart…</p>;

  const items = lines
    .map((line) => {
      const item = getSellable(line.id);
      return item ? { ...line, item } : null;
    })
    .filter((line) => line !== null);

  const subtotal = items.reduce((sum, line) => sum + line.item.price * line.quantity, 0);
  const shipping = shippingFor(subtotal);
  const upsells = upsellProducts(items.map((line) => line.id));

  if (items.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-line bg-paper p-6">
        <p>Your cart is empty.</p>
        <Link href="/shop" className="mt-4 inline-block rounded-full bg-forest px-4 py-2 text-paper">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      {items.map((line) => (
        <div key={line.id} className="flex gap-3 rounded-2xl border border-line bg-paper p-3">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
            <Image src={line.item.image} alt="" fill className="object-cover" sizes="80px" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium">{line.item.name}</p>
            <p className="text-sm text-muted">{money(line.item.price)}</p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                className="h-9 w-9 rounded-full border border-line"
                onClick={() => setQuantity(line.id, line.quantity - 1)}
                aria-label={`Decrease ${line.item.name}`}
              >
                −
              </button>
              <span>{line.quantity}</span>
              <button
                type="button"
                className="h-9 w-9 rounded-full border border-line"
                onClick={() => setQuantity(line.id, line.quantity + 1)}
                aria-label={`Increase ${line.item.name}`}
              >
                +
              </button>
              <button type="button" className="ml-auto text-sm text-clay" onClick={() => remove(line.id)}>
                Remove
              </button>
            </div>
          </div>
        </div>
      ))}
      <div className="rounded-2xl border border-line bg-paper p-4">
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>{money(subtotal)}</span>
        </div>
        <div className="mt-2 flex justify-between text-sm">
          <span>Shipping</span>
          <span>{shipping === 0 ? "Free" : money(shipping)}</span>
        </div>
        <p className="mt-2 text-xs text-muted">Free shipping on orders of {money(store.freeShippingOver)} or more.</p>
        <div className="mt-3 flex justify-between font-medium">
          <span>Total</span>
          <span>{money(subtotal + shipping)}</span>
        </div>
        <Link href="/checkout" className="mt-4 block rounded-full bg-forest px-4 py-3 text-center font-medium text-paper">
          Checkout
        </Link>
      </div>
      {upsells.length > 0 ? (
        <div className="rounded-2xl border border-line bg-paper p-4">
          <h2 className="font-serif text-2xl text-forest">Add a small extra</h2>
          <ul className="mt-3 space-y-3">
            {upsells.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
                <span>
                  {item.name} · {money(item.price)}
                </span>
                <AddToCartButton id={item.id} inStock={item.inStock} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
