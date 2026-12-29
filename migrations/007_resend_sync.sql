alter table subscribers add column if not exists signup_source text;
alter table subscribers add column if not exists consent_at timestamptz;
alter table subscribers add column if not exists consent_version text;
alter table subscribers add column if not exists resend_contact_id text;
alter table subscribers add column if not exists resend_sync_status text;
alter table subscribers add column if not exists resend_synced_at timestamptz;
alter table subscribers add column if not exists resend_sync_error text;
alter table subscribers add column if not exists resend_sync_attempts integer not null default 0;
alter table subscribers add column if not exists resend_sync_after timestamptz;

create table if not exists resend_webhook_events (
  id text primary key,
  received_at timestamptz not null default now()
);
