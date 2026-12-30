import assert from "node:assert/strict";
import { bundlesForProduct, frequentlyBoughtTogether, getBundle, getProduct } from "../src/lib/catalog.ts";

const vase = frequentlyBoughtTogether("7-x-4-pressed-pattern-blue-ginger-glass-vase");
assert.ok(vase);
assert.equal(vase.bundle.id, "cozy-corner");
assert.equal(vase.items.length >= 2 && vase.items.length <= 3, true);
assert.equal(
  vase.items.every((item) => vase.bundle.productIds.includes(item.id) && item.id !== "7-x-4-pressed-pattern-blue-ginger-glass-vase"),
  true,
);
assert.equal(vase.bundle.price, getBundle("cozy-corner")?.price);

const unbundled = frequentlyBoughtTogether("twist-floor-mop");
assert.equal(bundlesForProduct("twist-floor-mop").length, 0);
assert.equal(unbundled, null);

const missing = frequentlyBoughtTogether("not-a-real-product");
assert.equal(missing, null);
assert.ok(getProduct("twist-floor-mop"));

console.log("frequently bought together tests passed");
