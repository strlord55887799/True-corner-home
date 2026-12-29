import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";

const layout = readFileSync(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
assert.equal(layout.split('name="trustpilot-one-time-domain-verification-id"').length - 1, 1);
assert.equal(layout.includes('content="0557b17b-5ef1-4c0e-8184-e02d55584579"'), true);

const port = 3061;
const child = spawn("npx", ["next", "start", "-H", "127.0.0.1", "-p", String(port)], {
  cwd: new URL("..", import.meta.url),
  stdio: ["ignore", "pipe", "pipe"],
});

async function waitForHome() {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`);
      if (response.ok) return response.text();
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("Homepage did not start");
}

try {
  const html = await waitForHome();
  const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? "";
  const tag = '<meta name="trustpilot-one-time-domain-verification-id" content="0557b17b-5ef1-4c0e-8184-e02d55584579"/>';
  assert.equal(head.split(tag).length - 1, 1);
  assert.equal(html.split(tag).length - 1, 1);
} finally {
  child.kill("SIGTERM");
}

console.log("trustpilot tag tests passed");
