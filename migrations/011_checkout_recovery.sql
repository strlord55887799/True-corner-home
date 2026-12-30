create table if not exists checkout_recovery_emails (
  session_id text primary key,
  sent_at timestamptz not null default now()
);
