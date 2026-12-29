import assert from "node:assert/strict";
import { DEFAULT_MAILING_ADDRESS, marketingEmailFooter } from "../src/lib/mailing-address.ts";

const original = process.env.MAILING_ADDRESS;
const unsubscribeUrl = "https://truecornerhome.com/unsubscribe?token=abc";

try {
  delete process.env.MAILING_ADDRESS;
  assert.equal(
    marketingEmailFooter(unsubscribeUrl),
    `${DEFAULT_MAILING_ADDRESS}\nUnsubscribe: ${unsubscribeUrl}`,
  );

  process.env.MAILING_ADDRESS = "   ";
  assert.equal(
    marketingEmailFooter(unsubscribeUrl),
    `${DEFAULT_MAILING_ADDRESS}\nUnsubscribe: ${unsubscribeUrl}`,
  );

  process.env.MAILING_ADDRESS = "  Example Mailbox, Town  ";
  assert.equal(
    marketingEmailFooter(unsubscribeUrl),
    `Example Mailbox, Town\nUnsubscribe: ${unsubscribeUrl}`,
  );
} finally {
  if (original === undefined) delete process.env.MAILING_ADDRESS;
  else process.env.MAILING_ADDRESS = original;
}
