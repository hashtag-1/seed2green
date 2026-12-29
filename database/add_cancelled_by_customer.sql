-- Run once in Supabase -> SQL Editor BEFORE deploying. It deletes nothing.
ALTER TABLE orders ADD COLUMN IF NOT EXISTS cancelled_by_customer BOOLEAN NOT NULL DEFAULT FALSE;
