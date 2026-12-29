alter table orders add column if not exists access_token text;

create unique index if not exists orders_access_token_idx on orders (access_token);
