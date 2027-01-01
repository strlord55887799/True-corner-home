import { sql, storeName } from "@/lib/review-store";
import { unsubscribeEmailForRequest } from "@/lib/review-unsubscribe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function page(body: string, status = 200) {
  return new Response(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Review emails</title></head><body style="font-family:Arial,sans-serif;max-width:480px;margin:48px auto;padding:0 20px;line-height:1.5">' +
      body + "</body></html>",
    {
      status,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "referrer-policy": "same-origin",
        "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      },
    },
  );
}

// GET only asks for confirmation, because email security scanners open links.
export async function GET(request: Request) {
  try {
    const email = await unsubscribeEmailForRequest(request);
    if (!email) return page("<p>This unsubscribe link is invalid.</p>", 400);
    return page('<h1>Stop review request emails</h1><p>' + storeName.replaceAll("&", "&amp;") + '</p><form method="post"><button type="submit" style="padding:10px 16px">Unsubscribe</button></form>');
  } catch {
    return page("<p>Please try again later.</p>", 500);
  }
}

// Also handles RFC 8058 one-click unsubscribe requests from email providers.
export async function POST(request: Request) {
  try {
    const email = await unsubscribeEmailForRequest(request);
    if (!email) return page("<p>This unsubscribe link is invalid.</p>", 400);
    await sql("insert into review_email_optouts (customer_email) values ($1) on conflict do nothing", [email]);
    return page("<p>You won't receive further review request emails from us.</p>");
  } catch {
    return page("<p>Please try again later.</p>", 500);
  }
}
