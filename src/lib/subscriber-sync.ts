import { sql } from "./db";
import { upsertResendContact } from "./resend-contacts";

type SyncRow = {
  id: string;
  email: string;
  unsubscribed_at: string | null;
  resend_sync_attempts: number;
};

export async function markSubscriberSyncPending(id: string): Promise<void> {
  await sql(
    `update subscribers
     set resend_sync_status = 'pending', resend_sync_error = null, resend_sync_after = now()
     where id = $1`,
    [id],
  );
}

export async function syncSubscriber(id: string): Promise<void> {
  const rows = await sql<SyncRow>(
    "select id, email, unsubscribed_at, resend_sync_attempts from subscribers where id = $1",
    [id],
  );
  const row = rows[0];
  if (!row) return;
  try {
    const contactId = await upsertResendContact(row.email, Boolean(row.unsubscribed_at));
    await sql(
      `update subscribers
       set resend_contact_id = $2, resend_sync_status = 'synced', resend_synced_at = now(),
           resend_sync_error = null, resend_sync_after = null
       where id = $1`,
      [row.id, contactId],
    );
  } catch (error) {
    const attempts = (row.resend_sync_attempts ?? 0) + 1;
    const delayMinutes = Math.min(60, 2 ** Math.min(attempts, 6));
    const message = error instanceof Error ? error.message : "Resend sync failed";
    console.error(`Resend sync failed for ${row.id}:`, message);
    await sql(
      `update subscribers
       set resend_sync_status = 'failed', resend_sync_attempts = $2, resend_sync_error = $3,
           resend_sync_after = now() + ($4 || ' minutes')::interval
       where id = $1`,
      [row.id, attempts, message.slice(0, 300), String(delayMinutes)],
    );
  }
}

export async function retryDueSubscriberSyncs(limit = 5): Promise<number> {
  const rows = await sql<{ id: string }>(
    `select id from subscribers
     where resend_sync_status in ('pending', 'failed')
       and (resend_sync_after is null or resend_sync_after <= now())
     order by resend_sync_after nulls first
     limit $1`,
    [limit],
  );
  for (const row of rows) await syncSubscriber(row.id);
  return rows.length;
}
