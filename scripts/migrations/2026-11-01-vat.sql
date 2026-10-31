-- VAT system (2026-11-01). Run once after `prisma db push` adds the new columns.
-- Idempotent: safe to run again.
-- Swiss Properties leases that already had a VAT rate become standard-rated; all others stay
-- EXEMPT (the default). Swiss Homes is not VAT registered, so its leases are never standard-rated.
UPDATE "Lease" l SET "vatTreatment" = 'STANDARD'
FROM "Unit" u JOIN "Property" p ON p.id = u."propertyId"
WHERE u.id = l."unitId" AND p.brand = 'SWISS_PROPERTIES' AND l."vatRate" > 0 AND l."vatTreatment" = 'EXEMPT';
UPDATE "Lease" l SET "vatTreatment" = 'EXEMPT'
FROM "Unit" u JOIN "Property" p ON p.id = u."propertyId"
WHERE u.id = l."unitId" AND p.brand <> 'SWISS_PROPERTIES' AND l."vatTreatment" <> 'EXEMPT';
