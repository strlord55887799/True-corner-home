import assert from "node:assert/strict";
import { getProduct, relatedProducts } from "../src/lib/catalog.ts";
import { shopPagePath } from "../src/lib/pagination.ts";

const first = getProduct("tape-measure");
const second = getProduct("screwdriver-set");
assert.ok(first && second);

const relatedA = relatedProducts(first).map((item) => item.id);
const relatedB = relatedProducts(second).map((item) => item.id);
assert.equal(relatedA.length, 4);
assert.notDeepEqual(relatedA, relatedB);
assert.deepEqual(relatedProducts(first).map((item) => item.id), relatedA);

assert.equal(shopPagePath("/shop/kitchen-dining", 1), "/shop/kitchen-dining");
assert.equal(shopPagePath("/shop/kitchen-dining", 2), "/shop/kitchen-dining?page=2");

console.log("related product tests passed");
