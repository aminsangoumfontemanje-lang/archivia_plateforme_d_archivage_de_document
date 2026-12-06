/*
  Warnings:

  - A unique constraint covering the columns `[invitationCode]` on the table `Organization` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "RegistrationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Operation" ADD VALUE 'APPROVE_USER';
ALTER TYPE "Operation" ADD VALUE 'REJECT_USER';
ALTER TYPE "Operation" ADD VALUE 'ADD_ORGANIZATION_MEMBER';

-- AlterTable
ALTER TABLE "Organization" ADD COLUMN     "invitationCode" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "registrationStatus" "RegistrationStatus" NOT NULL DEFAULT 'APPROVED';

-- CreateTable
CREATE TABLE "OrganizationMember" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrganizationMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OrganizationMember_organizationId_isActive_idx" ON "OrganizationMember"("organizationId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "OrganizationMember_organizationId_email_key" ON "OrganizationMember"("organizationId", "email");

-- CreateIndex
CREATE UNIQUE INDEX "Organization_invitationCode_key" ON "Organization"("invitationCode");

-- CreateIndex
CREATE INDEX "User_organizationId_registrationStatus_idx" ON "User"("organizationId", "registrationStatus");

-- AddForeignKey
ALTER TABLE "OrganizationMember" ADD CONSTRAINT "OrganizationMember_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
