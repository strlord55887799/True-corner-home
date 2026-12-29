import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { verifyResendWebhook } from "../src/lib/resend-webhook.ts";

const secret = `whsec_${Buffer.from("test-secret-key-32-bytes-long!!").toString("base64")}`;
const payload = '{"type":"contact.updated"}';
const id = "msg_test";
const timestamp = String(Math.floor(Date.now() / 1000));
const key = Buffer.from(secret.slice(6), "base64");
const signature = createHmac("sha256", key).update(`${id}.${timestamp}.${payload}`).digest("base64");

const headers = new Headers({
  "svix-id": id,
  "svix-timestamp": timestamp,
  "svix-signature": `v1,${signature}`,
});

assert.equal(verifyResendWebhook(payload, headers, secret), true);
assert.equal(verifyResendWebhook(payload, headers, "whsec_wrong"), false);
assert.equal(verifyResendWebhook('{"type":"other"}', headers, secret), false);
console.log("resend webhook tests passed");
