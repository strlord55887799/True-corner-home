import { getOwner } from "@/lib/owner";
import { sql } from "@/lib/db";
import { getResendContact, upsertResendContact } from "@/lib/resend-contacts";
import { syncSubscriber } from "@/lib/subscriber-sync";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const owner = await getOwner(request);
  if (!owner) return Response.json({ error: "Owner sign-in required." }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { dryRun?: boolean };
  const dryRun = body.dryRun !== false;
  const rows = await sql<{ id: string; email: string; unsubscribed_at: string | null }>(
    "select id, email, unsubscribed_at from subscribers order by email",
  );

  const summary = { checked: rows.length, created: 0, updated: 0, suppressed: 0, failed: 0, dryRun };
  for (const row of rows) {
    try {
      const contact = await getResendContact(row.email);
      const unsubscribed = Boolean(row.unsubscribed_at) || Boolean(contact?.unsubscribed);
      if (dryRun) {
        if (!contact) summary.created += 1;
        else if (unsubscribed && !contact.unsubscribed) summary.suppressed += 1;
        else summary.updated += 1;
      } else {
        if (unsubscribed && !row.unsubscribed_at) {
          await sql("update subscribers set unsubscribed_at = now() where id = $1 and unsubscribed_at is null", [row.id]);
        }
        await upsertResendContact(row.email, unsubscribed);
        await syncSubscriber(row.id);
        if (!contact) summary.created += 1;
        else if (unsubscribed) summary.suppressed += 1;
        else summary.updated += 1;
      }
    } catch (error) {
      summary.failed += 1;
      console.error(`Backfill failed for ${row.id}:`, error instanceof Error ? error.message : error);
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  return Response.json(summary);
}
