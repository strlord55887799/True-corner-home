CREATE TABLE IF NOT EXISTS supplier_items (product_id text PRIMARY KEY, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
