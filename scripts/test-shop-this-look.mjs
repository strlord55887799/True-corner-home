import assert from "node:assert/strict";
import fs from "node:fs";
import { getBundle, getProduct } from "../src/lib/catalog.ts";
import { looks, packagingOnlyProductIds, showsProductPhoto } from "../src/lib/looks.ts";

const file = JSON.parse(fs.readFileSync(new URL("../data/looks.json", import.meta.url), "utf8"));
assert.equal(looks.length, 3);
assert.deepEqual(
  looks.map((look) => look.id),
  ["warm-wood-retreat", "tidy-laundry-closet", "after-holiday-storage"],
);

for (const look of looks) {
  assert.equal(look.productIds.length, 3, look.id);
  const bundle = getBundle(look.anchorBundleId);
  assert.ok(bundle, look.anchorBundleId);
  assert.equal(bundle.inStock, true, look.anchorBundleId);
  for (const id of look.productIds) {
    const product = getProduct(id);
    assert.ok(product, id);
    assert.equal(product.inStock, true, id);
  }
  assert.equal("price" in look, false);
}

for (const id of packagingOnlyProductIds) {
  assert.ok(getProduct(id), id);
  assert.equal(showsProductPhoto(id), false, id);
}

assert.equal(showsProductPhoto("pantrymate-3-tier-steel-culinary-bedroom-rolling-cart-w-chrome-finish"), true);
assert.equal(showsProductPhoto("7-x-4-pressed-pattern-blue-ginger-glass-vase"), true);
assert.equal(showsProductPhoto("faux-fur-collapsible-storage-ottoman-cube"), true);
assert.equal(showsProductPhoto("daisy-led-string-lights"), false);
assert.equal(showsProductPhoto("rolling-laundry-hamper-with-wheels"), false);
assert.equal(file.looks.every((look) => !("price" in look)), true);

const page = fs.readFileSync(new URL("../src/app/shop-this-look/page.tsx", import.meta.url), "utf8");
assert.equal(page.includes("DiscountHint"), false);
assert.equal(/\$\d/.test(page), false);
assert.match(page, /Shop this look \| True Corner Home/);

console.log("shop this look tests passed");
