-- Localise to UAE: rename canton→emirate, update country default,
-- replace PropertyType enum, add new UnitType values

-- ─── 1. Rename canton → emirate ─────────────────────────────────────────────
ALTER TABLE "Property" RENAME COLUMN "canton" TO "emirate";

-- ─── 2. Update country default ───────────────────────────────────────────────
ALTER TABLE "Property" ALTER COLUMN "country" SET DEFAULT 'United Arab Emirates';

-- ─── 3. Replace PropertyType enum ────────────────────────────────────────────
-- 3a. Create the new enum
CREATE TYPE "PropertyType_new" AS ENUM (
  'APARTMENT', 'VILLA', 'TOWNHOUSE', 'STUDIO', 'PENTHOUSE',
  'DUPLEX', 'OFFICE', 'RETAIL', 'WAREHOUSE', 'MIXED_USE', 'LAND'
);

-- 3b. Add a temporary column with the new type
ALTER TABLE "Property" ADD COLUMN "type_new" "PropertyType_new";

-- 3c. Map old values → new values
UPDATE "Property" SET "type_new" = CASE
  WHEN "type"::text = 'RESIDENTIAL' THEN 'APARTMENT'::"PropertyType_new"
  WHEN "type"::text = 'COMMERCIAL'  THEN 'OFFICE'::"PropertyType_new"
  WHEN "type"::text = 'MIXED'       THEN 'MIXED_USE'::"PropertyType_new"
  ELSE 'APARTMENT'::"PropertyType_new"
END;

-- 3d. Drop the old column and rename
ALTER TABLE "Property" DROP COLUMN "type";
ALTER TABLE "Property" RENAME COLUMN "type_new" TO "type";
ALTER TABLE "Property" ALTER COLUMN "type" SET NOT NULL;

-- 3e. Drop old enum and rename new one
DROP TYPE "PropertyType";
ALTER TYPE "PropertyType_new" RENAME TO "PropertyType";

-- ─── 4. Add new UnitType values ───────────────────────────────────────────────
ALTER TYPE "UnitType" ADD VALUE IF NOT EXISTS 'PENTHOUSE';
ALTER TYPE "UnitType" ADD VALUE IF NOT EXISTS 'DUPLEX';
ALTER TYPE "UnitType" ADD VALUE IF NOT EXISTS 'RETAIL';
ALTER TYPE "UnitType" ADD VALUE IF NOT EXISTS 'OFFICE';
