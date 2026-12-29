alter table orders add column if not exists discount_code text;
alter table orders add column if not exists discount_cents integer not null default 0;

alter table subscribers add column if not exists unsubscribe_token text;
alter table subscribers add column if not exists unsubscribed_at timestamptz;
alter table subscribers add column if not exists welcome_email_sent_at timestamptz;

update subscribers
set unsubscribe_token = md5(random()::text || id || clock_timestamp()::text)
where unsubscribe_token is null;

alter table subscribers alter column unsubscribe_token set not null;

create unique index if not exists subscribers_unsubscribe_token_idx on subscribers (unsubscribe_token);
