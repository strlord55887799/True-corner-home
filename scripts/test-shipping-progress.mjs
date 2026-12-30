import assert from "node:assert/strict";
import { store } from "../src/lib/catalog.ts";
import { money } from "../src/lib/money.ts";
import { freeShippingProgress } from "../src/lib/shipping-progress.ts";

const below = freeShippingProgress(38.93, store.freeShippingOver);
assert.equal(below.reached, false);
assert.equal(below.label, `You're ${money(store.freeShippingOver - 38.93)} away from free shipping`);

const at = freeShippingProgress(store.freeShippingOver, store.freeShippingOver);
assert.equal(at.reached, true);
assert.equal(at.label, "You've got free shipping.");

const afterDiscount = freeShippingProgress(44.5, store.freeShippingOver);
assert.equal(afterDiscount.reached, false);
assert.equal(afterDiscount.gap, 0.5);

console.log("shipping progress tests passed");
