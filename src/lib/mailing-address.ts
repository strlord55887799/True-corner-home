export const DEFAULT_MAILING_ADDRESS = "True Corner Home, 8913 Broadway #1094, Merrillville, IN 46410";

export function mailingAddress(): string {
  return process.env.MAILING_ADDRESS?.trim() || DEFAULT_MAILING_ADDRESS;
}

import { marketingSocialLines } from "./social";

export function marketingEmailFooter(unsubscribeUrl: string): string {
  return `${marketingSocialLines().join("\n")}\n${mailingAddress()}\nUnsubscribe: ${unsubscribeUrl}`;
}

function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export function marketingEmailHtml(text: string, unsubscribeUrl: string): string {
  const urls = [unsubscribeUrl, ...marketingSocialLines().filter((line) => line.startsWith("http") === false && line.includes("https://")).map((line) => line.slice(line.indexOf("https://")))];
  return text
    .split("\n")
    .map((line) => {
      let html = escapeHtml(line);
      for (const url of urls) {
        const safe = escapeHtml(url);
        html = html.replaceAll(safe, `<a href="${safe}">${safe}</a>`);
      }
      return line ? `<p>${html}</p>` : "";
    })
    .join("");
}
