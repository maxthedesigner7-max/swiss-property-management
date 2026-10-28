-- AlterTable
ALTER TABLE "BookingAccount" ADD COLUMN     "lastSyncedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "BookingCredential" (
    "id" TEXT NOT NULL,
    "bookingAccountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "apiPassword" TEXT NOT NULL,
    "connected" BOOLEAN NOT NULL DEFAULT false,
    "lastTestAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BookingCredential_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BookingCredential_bookingAccountId_key" ON "BookingCredential"("bookingAccountId");

-- AddForeignKey
ALTER TABLE "BookingCredential" ADD CONSTRAINT "BookingCredential_bookingAccountId_fkey" FOREIGN KEY ("bookingAccountId") REFERENCES "BookingAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;
