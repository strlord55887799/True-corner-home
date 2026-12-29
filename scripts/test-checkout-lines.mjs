import assert from "node:assert/strict";
import { getBundle, getProduct } from "../src/lib/catalog.ts";
import { checkoutLineItems } from "../src/lib/checkout-lines.ts";
import { CODE_DISCOUNT_RATE, applyEligibleDiscount } from "../src/lib/discounts.ts";

const eligible = getProduct("magic-static-duster");
const sale = getProduct("tape-measure");
const bundle = getBundle("cozy-corner");
assert.ok(eligible && sale && bundle);
assert.equal(sale.noDiscount, true);

const lineCents = [eligible, sale, bundle].map((item) => Math.round(item.price * 100));
const applied = applyEligibleDiscount(lineCents, [false, true, true], CODE_DISCOUNT_RATE);
const priced = {
  items: [
    { id: eligible.id, kind: "product", name: eligible.name, quantity: 1, unitPrice: eligible.price, lineTotal: (lineCents[0] - applied.shares[0]) / 100, image: eligible.image },
    { id: sale.id, kind: "product", name: sale.name, quantity: 1, unitPrice: sale.price, lineTotal: (lineCents[1] - applied.shares[1]) / 100, image: sale.image },
    { id: bundle.id, kind: "bundle", name: bundle.name, quantity: 1, unitPrice: bundle.price, lineTotal: (lineCents[2] - applied.shares[2]) / 100, image: bundle.image },
  ],
  subtotal: 0,
  discount: applied.discountCents / 100,
  discountCode: "WELCOME10",
  shipping: 5.99,
  total: 0,
};

const lines = checkoutLineItems(priced);
assert.equal(applied.shares[0], Math.round(lineCents[0] * CODE_DISCOUNT_RATE));
assert.equal(applied.shares[1], 0);
assert.equal(applied.shares[2], 0);
assert.equal(lines[0].price_data.unit_amount, lineCents[0] - applied.shares[0]);
assert.equal(lines[1].price_data.unit_amount, lineCents[1]);
assert.equal(lines[2].price_data.unit_amount, lineCents[2]);
assert.equal(lines[3].price_data.product_data.name, "Shipping");
assert.equal(lines[3].price_data.unit_amount, 599);

console.log("checkout line tests passed");
