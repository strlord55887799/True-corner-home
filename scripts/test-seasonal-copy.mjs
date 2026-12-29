import assert from "node:assert/strict";
import { BUNDLE_BANNER, discountHint, holidayNoteActive, homeMeta, offerBanner } from "../src/lib/seasonal-copy.ts";

const december = new Date("2026-12-29T18:00:00Z");
const january = new Date("2027-01-15T18:00:00Z");
const february = new Date("2027-02-01T06:00:00Z");

assert.match(offerBanner(december), /WELCOME10/);
assert.match(offerBanner(december), /First orders only\. Excludes bundles and sale-priced items\./);
assert.match(offerBanner(january), /JAN10/);
assert.match(offerBanner(january), /Valid through January 31, 2027\. Excludes bundles and sale-priced items\./);
assert.match(discountHint(december), /First orders only\. Excludes bundles and sale-priced items\./);
assert.match(discountHint(january), /Valid through January 31, 2027\. Excludes bundles and sale-priced items\./);
assert.match(offerBanner(february), /WELCOME10/);
assert.match(discountHint(january), /after discounts/);
assert.match(homeMeta(january).description, /JAN10/);
assert.equal(holidayNoteActive(december), true);
assert.equal(holidayNoteActive(new Date("2027-01-01T06:00:00Z")), false);
assert.equal(BUNDLE_BANNER, "New year, tidy home. Shop bundles and save.");

console.log("seasonal copy tests passed");
