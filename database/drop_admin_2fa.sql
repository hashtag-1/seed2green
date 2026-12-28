-- Optional: remove the unused 2FA columns from an existing Supabase database.
ALTER TABLE admin
    DROP COLUMN IF EXISTS totp_secret,
    DROP COLUMN IF EXISTS totp_enabled,
    DROP COLUMN IF EXISTS backup_codes,
    DROP COLUMN IF EXISTS totp_pending_secret;
