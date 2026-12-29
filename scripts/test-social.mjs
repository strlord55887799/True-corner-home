import assert from "node:assert/strict";
import { FACEBOOK_URL, socialEmailLines, socialLinks, socialSameAs } from "../src/lib/social.ts";

const originalServer = process.env.SOCIAL_INSTAGRAM_URL;
const originalPublic = process.env.NEXT_PUBLIC_INSTAGRAM_URL;

try {
  delete process.env.SOCIAL_INSTAGRAM_URL;
  delete process.env.NEXT_PUBLIC_INSTAGRAM_URL;
  assert.deepEqual(socialLinks(), [{ name: "Facebook", href: FACEBOOK_URL }]);
  assert.deepEqual(socialSameAs(), [FACEBOOK_URL]);
  assert.equal(socialEmailLines().some((line) => line.includes("instagram.com")), false);

  process.env.SOCIAL_INSTAGRAM_URL = "https://www.instagram.com/example-review/";
  assert.equal(socialLinks().some((link) => link.name === "Instagram"), true);

  process.env.SOCIAL_INSTAGRAM_URL = "javascript:alert(1)";
  assert.equal(socialLinks().some((link) => link.name === "Instagram"), false);
} finally {
  if (originalServer === undefined) delete process.env.SOCIAL_INSTAGRAM_URL;
  else process.env.SOCIAL_INSTAGRAM_URL = originalServer;
  if (originalPublic === undefined) delete process.env.NEXT_PUBLIC_INSTAGRAM_URL;
  else process.env.NEXT_PUBLIC_INSTAGRAM_URL = originalPublic;
}

console.log("social link tests passed");
