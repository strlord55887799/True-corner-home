import assert from "node:assert/strict";
import { demoCheckoutAllowed, paymentsMode } from "../src/lib/payments.ts";

const original = {
  NODE_ENV: process.env.NODE_ENV,
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  ALLOW_DEMO_CHECKOUT: process.env.ALLOW_DEMO_CHECKOUT,
};

function restore() {
  for (const [key, value] of Object.entries(original)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

try {
  process.env.STRIPE_SECRET_KEY = "";
  process.env.ALLOW_DEMO_CHECKOUT = "";
  process.env.NODE_ENV = "production";
  assert.equal(demoCheckoutAllowed(), false);
  assert.equal(paymentsMode(), "unavailable");

  process.env.ALLOW_DEMO_CHECKOUT = "1";
  assert.equal(demoCheckoutAllowed(), false);
  assert.equal(paymentsMode(), "unavailable");

  process.env.NODE_ENV = "development";
  process.env.ALLOW_DEMO_CHECKOUT = "";
  assert.equal(demoCheckoutAllowed(), false);
  assert.equal(paymentsMode(), "unavailable");

  process.env.ALLOW_DEMO_CHECKOUT = "true";
  assert.equal(demoCheckoutAllowed(), true);
  assert.equal(paymentsMode(), "demo");

  process.env.STRIPE_SECRET_KEY = "sk_test_example";
  process.env.NODE_ENV = "production";
  assert.equal(paymentsMode(), "stripe");
} finally {
  restore();
}
