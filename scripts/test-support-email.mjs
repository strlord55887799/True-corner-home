import assert from "node:assert/strict";
import { sendShopEmail } from "../src/lib/mail.ts";
import { SUPPORT_EMAIL, supportEmail } from "../src/lib/site.ts";

const originalSupport = process.env.SUPPORT_EMAIL;
const originalKey = process.env.RESEND_API_KEY;
const originalFetch = globalThis.fetch;

try {
  delete process.env.SUPPORT_EMAIL;
  assert.equal(SUPPORT_EMAIL, "support@truecornerhome.com");
  assert.equal(supportEmail(), "support@truecornerhome.com");

  process.env.SUPPORT_EMAIL = "  help@example.com  ";
  assert.equal(supportEmail(), "help@example.com");

  process.env.RESEND_API_KEY = "test-key";
  const calls = [];
  globalThis.fetch = async (_url, init) => {
    calls.push(JSON.parse(String(init.body)));
    return new Response("{}", { status: 200 });
  };

  delete process.env.SUPPORT_EMAIL;
  await sendShopEmail({
    to: "customer@example.com",
    subject: "Welcome",
    text: "Hello",
    idempotencyKey: "welcome-test",
  });
  assert.equal(calls[0].reply_to, "support@truecornerhome.com");

  await sendShopEmail({
    to: "support@truecornerhome.com",
    replyTo: "shopper@example.com",
    subject: "True Corner Home contact: Ada",
    text: "Need help",
    idempotencyKey: "contact-test",
  });
  assert.equal(calls[1].to[0], "support@truecornerhome.com");
  assert.equal(calls[1].reply_to, "shopper@example.com");
  assert.equal(calls[1].subject, "True Corner Home contact: Ada");
} finally {
  globalThis.fetch = originalFetch;
  if (originalSupport === undefined) delete process.env.SUPPORT_EMAIL;
  else process.env.SUPPORT_EMAIL = originalSupport;
  if (originalKey === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = originalKey;
}

console.log("support email tests passed");
