import assert from "node:assert/strict";
import { bundleListed, bundleSavings, featuredBundles, featuredProducts, getBundle, getProduct, listedBundles } from "../src/lib/catalog.ts";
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
    "faux-fur-collapsible-storage-ottoman-cube",
    "25-x-14-5-black-metal-hanging-jewelry-and-accessory-organizer",
    "7-x-4-pressed-pattern-blue-ginger-glass-vase",
    "daisy-led-string-lights",
    "foldable-bamboo-storage-box-with-handles-and-lid",
    "three-tier-9-pair-shoe-organizing-rack",
    "rolling-laundry-hamper-with-wheels",
    "freestanding-entryway-coat-rack-organizer-with-shoe-storage-shelves",
  ],
);
for (const id of homepageHeroIds) {
  const product = getProduct(id);
  assert.equal(product?.name, heroCopy[id].headline);
  assert.equal(product?.inStock, true);
}

const expected = {
  "cozy-corner": { price: 48.99, savings: 5.97 },
  "closet-reset": { price: 45.99, savings: 5.47 },
  "entryway-reset": { price: 47.99, savings: 5.47 },
  "laundry-and-closet": { price: 53.49, savings: 5.98 },
  "floor-care": { price: 46.49, savings: 5.47 },
  "holiday-storage": { price: 47.49, savings: 5.49 },
  "bedroom-storage": { price: 38.99, savings: 1 },
  "kitchen-sink": { price: 38.49, savings: 1.49 },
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
assert.match(BUNDLE_BANNER, /\$45\.99/);
assert.equal(metaDescription("Short description."), "Short description.");
assert.ok(metaDescription(`${"word ".repeat(40)}Free shipping on orders of $45+.`).length <= 155);

console.log("merchandising tests passed");
