import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import { sendShopEmail } from "@/lib/mail";
import { allowRequest } from "@/lib/rate-limit";
import { supportEmail } from "@/lib/site";

export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    if (!(await allowRequest("contact:global", 30, 10 * 60 * 1000))) {
      return Response.json({ error: "Please wait a few minutes and try again." }, { status: 429 });
    }

    const body = (await request.json()) as { name?: string; email?: string; message?: string };
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const message = String(body.message ?? "").trim();
    if (email && !(await allowRequest(`contact:email:${email}`, 4, 10 * 60 * 1000))) {
      return Response.json({ error: "Please wait a few minutes and try again." }, { status: 429 });
    }
    if (name.length < 2 || name.length > 80) throw new Error("Enter your name.");
    if (!EMAIL.test(email) || email.length > 120) throw new Error("Enter a valid email.");
    if (message.length < 8 || message.length > 2000) throw new Error("Enter a short message.");

    const id = `msg_${randomUUID()}`;
    await sql(
      "insert into contact_messages (id, name, email, message) values ($1, $2, $3, $4)",
      [id, name, email, message],
    );
    try {
      await sendShopEmail({
        to: supportEmail(),
        replyTo: email,
        subject: `True Corner Home contact: ${name}`,
        text: [`Name: ${name}`, `Email: ${email}`, "", message].join("\n"),
        idempotencyKey: id,
      });
    } catch (error) {
      console.error("Contact notification failed:", error instanceof Error ? error.message : error);
    }
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not send the message.";
    return Response.json({ error: message }, { status: 400 });
  }
}
