-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('PAYMENT_OVERDUE', 'LEASE_EXPIRING', 'MAINTENANCE_PENDING', 'PAYMENT_RECEIVED', 'LEASE_CREATED');

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "link" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);
