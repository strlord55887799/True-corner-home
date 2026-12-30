import assert from "node:assert/strict";
import fs from "node:fs";
import { featuredProducts, getBundle, getProduct } from "../src/lib/catalog.ts";
import { homepageHeroIds } from "../src/lib/hero-copy.ts";
import { featuredTodayIds, hiddenImageIds, looks, showsProductPhoto } from "../src/lib/looks.ts";

assert.equal(looks.length, 3);
assert.deepEqual(
  looks.map((look) => look.id),
  ["soft-home-corner", "tidy-laundry-closet", "after-holiday-storage"],
);
assert.equal(featuredTodayIds.length, 6);

function assertSellable(id) {
  const item = getProduct(id) ?? getBundle(id);
  assert.ok(item, id);
  assert.equal(item.inStock, true, id);
}

for (const id of featuredTodayIds) {
  assertSellable(id);
  assert.equal(showsProductPhoto(id), true, id);
}

for (const look of looks) {
  assertSellable(look.anchorBundleId);
  const bundle = getBundle(look.anchorBundleId);
  assert.ok(bundle);
  if (look.coverImage) {
    const coverProduct = bundle.productIds.map((id) => getProduct(id)).find((product) => product?.image === look.coverImage);
    assert.ok(coverProduct, `${look.id} cover`);
    assert.equal(showsProductPhoto(coverProduct.id), true, coverProduct.id);
  }
  for (const id of [...look.productIds, ...look.alsoHandyIds]) assertSellable(id);
  assert.equal("price" in look, false);
}

for (const id of hiddenImageIds) {
  assert.ok(getProduct(id), id);
  assert.equal(showsProductPhoto(id), false, id);
}

assert.equal(getProduct("picture-hanging-kit")?.featured, false);
assert.equal(featuredProducts().some((product) => product.id === "picture-hanging-kit"), false);
assert.equal(homepageHeroIds.includes("picture-hanging-kit"), false);

const page = fs.readFileSync(new URL("../src/app/shop-this-look/page.tsx", import.meta.url), "utf8");
assert.equal(page.includes("DiscountHint"), false);
assert.equal(/\$\d/.test(page), false);
assert.match(page, /Shop this look \| True Corner Home/);
assert.match(page, /Featured today/);
assert.match(page, /Also handy/);
assert.match(page, /object-contain/);

console.log("shop this look tests passed");
