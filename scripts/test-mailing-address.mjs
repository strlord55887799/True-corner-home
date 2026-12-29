import assert from "node:assert/strict";
import { marketingEmailFooter } from "../src/lib/mailing-address.ts";

const original = process.env.MAILING_ADDRESS;
const unsubscribeUrl = "https://truecornerhome.com/unsubscribe?token=abc";

try {
  delete process.env.MAILING_ADDRESS;
  assert.equal(marketingEmailFooter(unsubscribeUrl), `Unsubscribe: ${unsubscribeUrl}`);

  process.env.MAILING_ADDRESS = "   ";
  assert.equal(marketingEmailFooter(unsubscribeUrl), `Unsubscribe: ${unsubscribeUrl}`);

  process.env.MAILING_ADDRESS = "  Example Mailbox, Town  ";
  assert.equal(
    marketingEmailFooter(unsubscribeUrl),
    `Example Mailbox, Town\nUnsubscribe: ${unsubscribeUrl}`,
  );
} finally {
  if (original === undefined) delete process.env.MAILING_ADDRESS;
  else process.env.MAILING_ADDRESS = original;
}
