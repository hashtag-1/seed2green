-- ============================================
-- Seed2Greens - eSewa Payment Migration
-- Run this once against your database.
-- Adds payment tracking columns needed
-- for the eSewa integration.
-- ============================================

ALTER TABLE orders

    ADD COLUMN payment_status
        ENUM('Pending', 'Paid', 'Failed')
        NOT NULL DEFAULT 'Pending'
        AFTER payment_method,

    ADD COLUMN transaction_uuid
        VARCHAR(100)
        NULL
        AFTER payment_status,

    ADD COLUMN esewa_transaction_code
        VARCHAR(100)
        NULL
        AFTER transaction_uuid,

    ADD COLUMN esewa_ref_id
        VARCHAR(100)
        NULL
        AFTER esewa_transaction_code,

    ADD INDEX idx_transaction_uuid
        (transaction_uuid);