-- VAT system (2026-11-01). Run once after `prisma db push` adds the new columns.
-- Idempotent: safe to run again.
-- Leases that already had a VAT rate become standard-rated; all others stay EXEMPT (the default).
UPDATE "Lease" SET "vatTreatment" = 'STANDARD' WHERE "vatRate" > 0 AND "vatTreatment" = 'EXEMPT';
