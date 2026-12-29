import assert from "node:assert/strict";
import { legacyRedirectLocation } from "../src/lib/legacy-redirect.ts";

function input(overrides = {}) {
  return {
    pathname: "/",
    search: "",
    hostname: "localhost",
    headers: { host: "localhost" },
    grokBuild: false,
    ...overrides,
    headers: { host: "localhost", ...(overrides.headers ?? {}) },
  };
}

assert.equal(
  legacyRedirectLocation(input({ grokBuild: true, pathname: "/shop", search: "?page=2" })),
  "https://truecornerhome.com/shop?page=2",
);

assert.equal(
  legacyRedirectLocation(
    input({
      hostname: "localhost",
      headers: { host: "localhost", forwardedHost: "true-corner-home.apps.grok.bot" },
      pathname: "/shop",
    }),
  ),
  "https://truecornerhome.com/shop",
);

assert.equal(
  legacyRedirectLocation(
    input({
      headers: { host: "internal.vercel.app", originalHost: "true-corner-home.apps.grok.bot" },
      hostname: "internal.vercel.app",
      grokBuild: true,
    }),
  ),
  "https://truecornerhome.com/",
);

assert.equal(
  legacyRedirectLocation(
    input({
      headers: { host: "localhost", forwarded: 'for=1.1.1.1;host="true-corner-home.apps.grok.bot"' },
      pathname: "/orders",
    }),
  ),
  "https://truecornerhome.com/orders",
);

assert.equal(
  legacyRedirectLocation(
    input({
      hostname: "truecornerhome.com",
      headers: { host: "truecornerhome.com" },
      pathname: "/shop",
      search: "?category=Lighting",
    }),
  ),
  "/shop/lighting",
);

assert.equal(
  legacyRedirectLocation(
    input({
      hostname: "true-corner-home.vercel.app",
      headers: { host: "true-corner-home.vercel.app" },
      pathname: "/",
    }),
  ),
  null,
);

assert.equal(legacyRedirectLocation(input({ pathname: "/shop" })), null);

assert.equal(
  legacyRedirectLocation(
    input({
      hostname: "truecornerhome.com",
      headers: { host: "truecornerhome.com" },
      pathname: "/shop/tools",
      search: "?page=2",
    }),
  ),
  "/shop/hardware-tools?page=2",
);

assert.equal(
  legacyRedirectLocation(
    input({
      hostname: "localhost",
      headers: { host: "localhost" },
      pathname: "/shop",
      search: "?category=Tools",
    }),
  ),
  "/shop/hardware-tools",
);

assert.equal(
  legacyRedirectLocation(
    input({
      hostname: "example.com",
      headers: { host: "example.com" },
      pathname: "/shop",
      search: "?q=mop",
    }),
  ),
  "https://truecornerhome.com/shop?q=mop",
);

console.log("legacy redirect tests passed");
