import assert from "node:assert/strict";
import { DEFAULT_MAILING_ADDRESS, marketingEmailFooter, marketingEmailHtml } from "../src/lib/mailing-address.ts";
import { FACEBOOK_URL } from "../src/lib/social.ts";

const originalAddress = process.env.MAILING_ADDRESS;
const originalInstagram = process.env.SOCIAL_INSTAGRAM_URL;
const originalPublicInstagram = process.env.NEXT_PUBLIC_INSTAGRAM_URL;
const unsubscribeUrl = "https://truecornerhome.com/unsubscribe?token=abc";

try {
  delete process.env.SOCIAL_INSTAGRAM_URL;
  delete process.env.NEXT_PUBLIC_INSTAGRAM_URL;
  delete process.env.MAILING_ADDRESS;

  const footer = marketingEmailFooter(unsubscribeUrl);
  assert.equal(footer.includes("Follow us on Facebook for weekly deals"), true);
  assert.equal(footer.includes(`Facebook: ${FACEBOOK_URL}`), true);
  assert.equal(footer.includes("Instagram:"), false);
  assert.equal(footer.endsWith(`${DEFAULT_MAILING_ADDRESS}\nUnsubscribe: ${unsubscribeUrl}`), true);

  process.env.MAILING_ADDRESS = "   ";
  assert.equal(
    marketingEmailFooter(unsubscribeUrl).endsWith(`${DEFAULT_MAILING_ADDRESS}\nUnsubscribe: ${unsubscribeUrl}`),
    true,
  );

  process.env.MAILING_ADDRESS = "  Example Mailbox, Town  ";
  assert.equal(marketingEmailFooter(unsubscribeUrl).endsWith(`Example Mailbox, Town\nUnsubscribe: ${unsubscribeUrl}`), true);

  process.env.SOCIAL_INSTAGRAM_URL = "https://www.instagram.com/example-review/";
  assert.equal(marketingEmailFooter(unsubscribeUrl).includes("Instagram: https://www.instagram.com/example-review/"), true);

  const html = marketingEmailHtml(`Hello\n\n${marketingEmailFooter(unsubscribeUrl)}`, unsubscribeUrl);
  assert.equal(html.includes("Follow us on Facebook for weekly deals"), true);
  assert.equal(html.includes(`href="${FACEBOOK_URL}"`), true);
  assert.equal(html.includes(`href="${unsubscribeUrl}"`), true);
  assert.equal(html.includes("Example Mailbox, Town"), true);
} finally {
  if (originalAddress === undefined) delete process.env.MAILING_ADDRESS;
  else process.env.MAILING_ADDRESS = originalAddress;
  if (originalInstagram === undefined) delete process.env.SOCIAL_INSTAGRAM_URL;
  else process.env.SOCIAL_INSTAGRAM_URL = originalInstagram;
  if (originalPublicInstagram === undefined) delete process.env.NEXT_PUBLIC_INSTAGRAM_URL;
  else process.env.NEXT_PUBLIC_INSTAGRAM_URL = originalPublicInstagram;
}
