import assert from "node:assert/strict";
import {
  CODE_DISCOUNT_RATE,
  MIN_MARGIN_AFTER_DISCOUNT,
  applyEligibleDiscount,
  excludedByMargin,
  marginAfterDiscount,
} from "../src/lib/discounts.ts";
import { getBundle, getProduct } from "../src/lib/catalog.ts";

const eligible = getProduct("magic-static-duster");
const sale = getProduct("tape-measure");
assert.equal(Boolean(eligible?.noDiscount), false);
assert.equal(sale?.noDiscount, true);
for (const id of [
  "ever-spring-20-oz-glass-foaming-dish-soap-dispenser",
  "broom-dustpan-with-handle-set",
  "faux-fur-collapsible-storage-ottoman-cube",
  "dual-mode-white-led-flashlight-and-lantern",
  "100-piece-12-cable-ties",
]) {
  assert.equal(getProduct(id)?.noDiscount, true, id);
}

const mixed = applyEligibleDiscount(
  [Math.round(eligible.price * 100), Math.round(sale.price * 100)],
  [false, true],
  CODE_DISCOUNT_RATE,
);
assert.equal(mixed.discountCents, Math.round(eligible.price * 100 * CODE_DISCOUNT_RATE));
assert.equal(mixed.shares[0], mixed.discountCents);
assert.equal(mixed.shares[1], 0);
assert.equal(mixed.message, "This code doesn't apply to bundles or sale-priced items.");

const bundle = getBundle("cozy-corner");
assert.ok(bundle);
const withBundle = applyEligibleDiscount(
  [Math.round(bundle.price * 100), Math.round(eligible.price * 100), Math.round(sale.price * 100)],
  [true, false, true],
  CODE_DISCOUNT_RATE,
);
assert.equal(withBundle.shares[0], 0);
assert.equal(withBundle.shares[1], Math.round(eligible.price * 100 * CODE_DISCOUNT_RATE));
assert.equal(withBundle.shares[2], 0);
assert.equal(withBundle.message, "This code doesn't apply to bundles or sale-priced items.");

const screwdriver = getProduct("screwdriver-set");
assert.equal(screwdriver?.noDiscount, true);
const allExcluded = applyEligibleDiscount(
  [Math.round(sale.price * 100), Math.round(screwdriver.price * 100)],
  [true, true],
  CODE_DISCOUNT_RATE,
);
assert.equal(allExcluded.discountCents, 0);
assert.deepEqual(allExcluded.shares, [0, 0]);
assert.equal(allExcluded.message, "This code doesn't apply to bundles or sale-priced items.");

assert.equal(CODE_DISCOUNT_RATE, 0.1);
assert.equal(MIN_MARGIN_AFTER_DISCOUNT, 0.25);
assert.equal(excludedByMargin(10, 8, CODE_DISCOUNT_RATE), true);
assert.equal(marginAfterDiscount(20, 2, CODE_DISCOUNT_RATE) >= MIN_MARGIN_AFTER_DISCOUNT, true);

console.log("discount eligibility tests passed");
