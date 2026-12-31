import assert from "node:assert/strict";
import { bundleCollageImages, bundleListed, bundleSavings, featuredBundles, featuredProducts, getBundle, getProduct, listedBundles } from "../src/lib/catalog.ts";
import { heroCopy, homepageHeroIds } from "../src/lib/hero-copy.ts";
import { BUNDLE_BANNER } from "../src/lib/seasonal-copy.ts";
import { metaDescription } from "../src/lib/site.ts";

const hidden = ["tape-measure", "screwdriver-set", "felt-furniture-pads", "mop-broom-organizer", "picture-hanging-kit"];
for (const id of hidden) {
  assert.equal(getProduct(id)?.featured, false, id);
}
assert.equal(
  featuredProducts().some((product) => hidden.includes(product.id)),
  false,
);

assert.deepEqual(
  homepageHeroIds,
  [
    "25-x-14-5-black-metal-hanging-jewelry-and-accessory-organizer",
    "7-x-4-pressed-pattern-blue-ginger-glass-vase",
    "7-x-4-pressed-pattern-pink-ginger-glass-vase",
    "foldable-bamboo-storage-box-with-handles-and-lid",
    "small-round-storage-basket",
    "magic-static-duster",
    "telescopic-colorful-duster",
    "7-x-4-pressed-pattern-purple-ginger-glass-vase",
  ],
);
assert.equal(homepageHeroIds.includes("faux-fur-collapsible-storage-ottoman-cube"), false);
const cozy = getBundle("cozy-corner");
assert.ok(cozy);
assert.deepEqual(bundleCollageImages(cozy.productIds), [
  "/products/7-x-4-pressed-pattern-blue-ginger-glass-vase.jpg",
  "/products/25-x-14-5-black-metal-hanging-jewelry-and-accessory-organizer.jpg",
]);
assert.equal(bundleCollageImages(cozy.productIds).some((image) => image.includes("ottoman") || image.includes("daisy")), false);
for (const id of homepageHeroIds) {
  const product = getProduct(id);
  if (heroCopy[id]) assert.equal(product?.name, heroCopy[id].headline);
  assert.equal(product?.inStock, true);
}

const expected = {
  "cozy-corner": { price: 48.99, savings: 1.95 },
  "closet-reset": { price: 37.99, savings: 1.66 },
  "entryway-reset": { price: 36.49, savings: 1.13 },
  "laundry-and-closet": { price: 46.49, savings: 1.36 },
  "floor-care": { price: 32.49, savings: 1.0 },
  "holiday-storage": { price: 47.49, savings: 5.49 },
  "bedroom-storage": { price: 31.96, savings: 4.18 },
  "kitchen-sink": { price: 27.84, savings: 3.55 },
  "housewarming-fix-it": { price: 33.99, savings: 1.49 },
  "detail-dusting": { price: 18.99, savings: 1.18 },
};

for (const [id, want] of Object.entries(expected)) {
  const bundle = getBundle(id);
  assert.ok(bundle, id);
  assert.equal(bundle.price, want.price, id);
  assert.equal(bundleSavings(bundle), want.savings, id);
  for (const productId of bundle.productIds) {
    assert.equal(getProduct(productId)?.inStock, true, productId);
  }
}

assert.equal(getBundle("floor-care")?.featured, false);
assert.equal(
  featuredBundles(new Date("2026-12-29T18:00:00Z")).some((bundle) => bundle.id === "floor-care"),
  false,
);
assert.equal(
  featuredBundles(new Date("2026-12-29T18:00:00Z")).some((bundle) => bundle.id === "holiday-storage"),
  true,
);
assert.equal(bundleListed(getBundle("holiday-storage"), new Date("2027-02-01T06:00:00Z")), false);
assert.equal(
  listedBundles(new Date("2027-02-01T06:00:00Z")).some((bundle) => bundle.id === "holiday-storage"),
  false,
);
assert.equal(getBundle("holiday-storage")?.id, "holiday-storage");
assert.equal(BUNDLE_BANNER, "New year, tidy home. Shop bundles and save.");
assert.equal(metaDescription("Short description."), "Short description.");
assert.ok(metaDescription(`${"word ".repeat(40)}Free shipping on orders of $45+.`).length <= 155);

console.log("merchandising tests passed");
