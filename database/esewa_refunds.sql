-- eSewa payments and refund tracking. Safe to run more than once.
-- Run in Supabase -> SQL Editor BEFORE deploying the code. It deletes nothing.
BEGIN;

ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) NOT NULL DEFAULT 'Unpaid'
        CHECK (payment_status IN ('Unpaid', 'Pending', 'Paid', 'Failed')),
    ADD COLUMN IF NOT EXISTS esewa_ref_id VARCHAR(100),
    ADD COLUMN IF NOT EXISTS refund_status VARCHAR(20) NOT NULL DEFAULT 'None'
        CHECK (refund_status IN ('None', 'Requested', 'Processing', 'Refunded', 'Rejected')),
    ADD COLUMN IF NOT EXISTS refund_reason TEXT,
    ADD COLUMN IF NOT EXISTS refund_note TEXT,
    ADD COLUMN IF NOT EXISTS refund_reference VARCHAR(100),
    ADD COLUMN IF NOT EXISTS refund_updated_at TIMESTAMP;

-- One row per try, so a late reply to an earlier try still finds its order
CREATE TABLE IF NOT EXISTS esewa_attempts (
    transaction_uuid VARCHAR(100) PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'INITIATED',
    ref_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_esewa_attempts_order ON esewa_attempts (order_id);
ALTER TABLE esewa_attempts ENABLE ROW LEVEL SECURITY;

COMMIT;
