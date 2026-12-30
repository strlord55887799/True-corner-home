import assert from "node:assert/strict";
import {
  RECOVERY_CART_URL,
  RECOVERY_SUBJECT,
  recoveryCheckoutUrl,
  recoveryEmailHtml,
  recoveryEmailText,
  recoveryLinesFromCartMetadata,
  recoveryRecipient,
  shouldSendRecoveryEmail,
} from "../src/lib/checkout-recovery.ts";
import { getProduct } from "../src/lib/catalog.ts";

const optedIn = {
  id: "cs_test_123",
  livemode: true,
  status: "expired",
  payment_status: "unpaid",
  customer_details: { email: "Buyer@Example.com" },
  consent: { promotions: "opt_in" },
  after_expiration: { recovery: { url: "https://checkout.stripe.com/recover/abc" } },
};

assert.equal(shouldSendRecoveryEmail(optedIn, false), true);
assert.equal(recoveryRecipient(optedIn), "buyer@example.com");
assert.equal(shouldSendRecoveryEmail({ ...optedIn, consent: { promotions: "opt_out" } }, false), false);
assert.equal(shouldSendRecoveryEmail({ ...optedIn, customer_details: { email: "" }, customer_email: "" }, false), false);
assert.equal(shouldSendRecoveryEmail({ ...optedIn, status: "complete", payment_status: "paid" }, false), false);
assert.equal(shouldSendRecoveryEmail({ ...optedIn, livemode: false }, false), false);
assert.equal(shouldSendRecoveryEmail({ ...optedIn, livemode: false }, true), true);
assert.equal(recoveryCheckoutUrl(optedIn), "https://checkout.stripe.com/recover/abc");
assert.equal(recoveryCheckoutUrl({ ...optedIn, after_expiration: { recovery: { url: "" } } }), RECOVERY_CART_URL);

const tape = getProduct("tape-measure");
assert.ok(tape);
const lines = recoveryLinesFromCartMetadata("tape-measure:2");
assert.equal(lines[0]?.name, tape.name);
assert.equal(lines[0]?.quantity, 2);

const text = recoveryEmailText({
  lines,
  checkoutUrl: recoveryCheckoutUrl(optedIn),
  unsubscribeUrl: "https://truecornerhome.com/unsubscribe?token=abc",
});
assert.equal(RECOVERY_SUBJECT, "You left something in your cart");
assert.equal(text.includes(tape.name), true);
assert.equal(text.includes("https://checkout.stripe.com/recover/abc"), true);
assert.equal(text.includes("You're getting this because you agreed to emails at checkout."), true);
assert.equal(text.includes("Unsubscribe:"), true);
assert.equal(text.includes("WELCOME10"), false);
assert.equal(text.includes("JAN10"), false);
assert.equal(text.includes("8913 Broadway"), false);
assert.equal(text.includes("% off"), false);

const html = recoveryEmailHtml({
  lines,
  checkoutUrl: recoveryCheckoutUrl(optedIn),
});
assert.equal(html.includes("Return to checkout"), true);
assert.equal(html.includes("8913 Broadway"), false);

console.log("checkout recovery tests passed");
