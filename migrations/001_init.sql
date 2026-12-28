create table if not exists orders (
  id text primary key,
  created_at timestamptz not null default now(),
  status text not null,
  payment_mode text not null,
  stripe_session_id text unique,
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  shipping_line1 text not null,
  shipping_line2 text,
  shipping_city text not null,
  shipping_state text not null,
  shipping_postal text not null,
  items jsonb not null,
  subtotal_cents integer not null,
  shipping_cents integer not null,
  total_cents integer not null,
  notes text
);

create index if not exists orders_created_at_idx on orders (created_at desc);

create table if not exists contact_messages (
  id text primary key,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  message text not null
);

create index if not exists contact_messages_created_at_idx on contact_messages (created_at desc);
