alter table orders add column if not exists shipping_country text;
alter table orders add column if not exists owner_email_sent_at timestamptz;
