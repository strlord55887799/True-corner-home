import assert from "node:assert/strict";
import { getBundle, getProduct, shippingFor } from "../src/lib/catalog.ts";
import { displayedCartTotals } from "../src/lib/cart-totals.ts";
import { CODE_DISCOUNT_RATE, applyEligibleDiscount } from "../src/lib/discounts.ts";

const screwdriver = getProduct("24-piece-t-bar-screwdriver-set");
const tape = getProduct("tape-measure");
const bundle = getBundle("closet-reset");
assert.ok(screwdriver && tape && bundle);
assert.equal(Boolean(screwdriver.noDiscount), false);
assert.equal(tape.noDiscount, true);

const merchandise = Math.round((screwdriver.price + tape.price + bundle.price) * 100) / 100;
assert.equal(merchandise, 54.05);

const lineCents = [screwdriver, tape, bundle].map((item) => Math.round(item.price * 100));
const applied = applyEligibleDiscount(lineCents, [false, true, true], CODE_DISCOUNT_RATE);
assert.equal(applied.discountCents, 100);
assert.deepEqual(applied.shares, [100, 0, 0]);

const discountedSubtotal = Math.round((merchandise - applied.discountCents / 100) * 100) / 100;
assert.equal(discountedSubtotal, 53.05);
const quote = {
  subtotal: discountedSubtotal,
  discount: applied.discountCents / 100,
  discountCode: "WELCOME10",
  shipping: shippingFor(discountedSubtotal),
  total: Math.round((discountedSubtotal + shippingFor(discountedSubtotal)) * 100) / 100,
};

const before = displayedCartTotals(merchandise, null, 45, 5.99);
assert.equal(before.total, 54.05);
assert.equal(before.discount, 0);

const after = displayedCartTotals(merchandise, quote, 45, 5.99);
assert.equal(after.subtotal, 54.05);
assert.equal(after.discount, 1);
assert.equal(after.discountCode, "WELCOME10");
assert.equal(after.shipping, 0);
assert.equal(after.total, 53.05);
assert.equal(after.shippingBasis, 53.05);
assert.notEqual(after.total, before.total);

const stale = displayedCartTotals(64.04, quote, 45, 5.99);
assert.equal(stale.subtotal, 54.05);
assert.equal(stale.discount, 1);
assert.equal(stale.total, 53.05);

const nearFree = 46.5;
const dropped = displayedCartTotals(
  nearFree,
  {
    subtotal: 44.5,
    discount: 2,
    discountCode: "WELCOME10",
    shipping: shippingFor(44.5),
    total: Math.round((44.5 + shippingFor(44.5)) * 100) / 100,
  },
  45,
  5.99,
);
assert.equal(shippingFor(nearFree), 0);
assert.equal(dropped.shipping, 5.99);
assert.equal(dropped.shippingBasis, 44.5);
assert.equal(dropped.total, 50.49);

console.log("cart discount display tests passed");
