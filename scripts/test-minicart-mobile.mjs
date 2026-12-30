import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(new URL("../src/components/MiniCart.tsx", import.meta.url), "utf8");

assert.match(source, /createPortal/);
assert.match(source, /document\.body/);
assert.match(source, /fixed inset-0 z-50/);
assert.match(source, /top-0/);
assert.match(source, /h-dvh/);
assert.match(source, /min-h-11 min-w-11/);
assert.doesNotMatch(source, /drawerTop/);
assert.doesNotMatch(source, /--drawer-top/);

console.log("minicart mobile checks passed");
