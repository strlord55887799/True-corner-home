create table if not exists subscribers (
  id text primary key,
  created_at timestamptz not null default now(),
  email text not null unique
);

create index if not exists subscribers_created_at_idx on subscribers (created_at desc);
