import assert from "node:assert/strict";
import { categoryPages } from "../src/lib/category-seo.ts";
import { getBundle, getProduct } from "../src/lib/catalog.ts";
import { guides } from "../src/lib/guides.ts";

const guideSlugs = new Set(guides.map((guide) => guide.slug));
const shopPaths = new Set(categoryPages.map((page) => page.path));
const linkPattern = /\]\((\/(?:guides|product|bundle|shop)(?:\/[^)\s]*)?)\)/g;

for (const slug of ["new-year-declutter-plan", "organize-after-the-holidays", "january-closet-reset", "organize-linen-closet-shelf-by-shelf"]) {
  assert.equal(guideSlugs.has(slug), true, slug);
}

let checked = 0;
for (const guide of guides) {
  for (const match of guide.markdown.matchAll(linkPattern)) {
    const href = match[1];
    checked += 1;
    if (href.startsWith("/guides/")) {
      assert.equal(guideSlugs.has(href.slice("/guides/".length)), true, `${guide.slug} -> ${href}`);
    } else if (href.startsWith("/product/")) {
      const product = getProduct(href.slice("/product/".length));
      assert.ok(product, `${guide.slug} -> ${href}`);
      assert.equal(product.inStock, true, `${guide.slug} -> ${href}`);
    } else if (href.startsWith("/bundle/")) {
      const bundle = getBundle(href.slice("/bundle/".length));
      assert.ok(bundle, `${guide.slug} -> ${href}`);
      assert.equal(bundle.inStock, true, `${guide.slug} -> ${href}`);
    } else {
      assert.equal(shopPaths.has(href), true, `${guide.slug} -> ${href}`);
    }
  }
}

assert.ok(checked > 20);
console.log(`guide link tests passed (${checked} links)`);
