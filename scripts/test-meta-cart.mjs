import assert from "node:assert/strict";
import { parseMetaProducts } from "../src/lib/feed-ids.ts";

const parsed = parseMetaProducts("tch-113:1,tch-1020:4,unknown:2,tch-046:1");
assert.deepEqual(parsed, [
  { id: "3-pack-magnetized-tip-screwdriver-set-with-20-attachable-bits", quantity: 1 },
  { id: "medium-fine-cheesecloth-2-yards", quantity: 4 },
  { id: "entryway-reset", quantity: 1 },
]);
assert.deepEqual(parseMetaProducts("tch-113:0,bad"), []);
console.log("meta cart tests passed");
