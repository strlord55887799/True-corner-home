import assert from "node:assert/strict";
import { bundleSavings, bundleSavingsText, bundles } from "../src/lib/catalog.ts";

for (const bundle of bundles) {
  const savings = bundleSavings(bundle);
  assert.ok(savings >= 1, `${bundle.id} saves ${savings}, expected at least $1 delivered`);
  const line = bundleSavingsText(bundle);
  if (bundle.price < 45) {
    assert.equal(line.includes("Free shipping included"), false, bundle.id);
    assert.match(line, /^Save \$[0-9]+\.[0-9]{2} compared with buying separately\.$/);
  } else {
    assert.match(line, /Free shipping included\.$/);
  }
}

console.log("bundle savings tests passed");
