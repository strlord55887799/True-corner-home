-- Honest customer reviews. No seed data.
create table if not exists product_reviews (
  id text primary key,
  product_id text not null,
  order_id text not null,
  customer_email text not null,
  display_name text not null,
  rating integer not null check (rating between 1 and 5),
  title text not null default '',
  body text not null,
  verified_buyer boolean not null check (verified_buyer = true),
  photo_consent_at timestamptz,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  moderation_reason text,
  created_at timestamptz not null default now(),
  moderated_at timestamptz,
  unique (customer_email, product_id),
  unique (order_id, product_id)
);
create index if not exists product_reviews_public_idx on product_reviews (product_id, status, created_at desc);

create table if not exists product_review_photos (
  review_id text primary key references product_reviews(id) on delete cascade,
  jpeg_base64 text not null
);

create table if not exists product_review_limits (
  key text primary key,
  count integer not null,
  reset_at timestamptz not null
);

-- Records for the teammate who sends review requests. TCH order_id = orders.id; Nik & Nak order_id = orders.session_id.
create table if not exists review_order_delivery (
  order_id text primary key,
  delivered_at timestamptz not null
);
create table if not exists review_request_emails (
  order_id text primary key,
  customer_email text not null,
  status text not null check (status in ('sending','sent','failed','skipped')),
  claimed_at timestamptz not null default now(),
  sent_at timestamptz,
  provider_id text
);
create table if not exists review_email_optouts (
  customer_email text primary key,
  created_at timestamptz not null default now()
);
