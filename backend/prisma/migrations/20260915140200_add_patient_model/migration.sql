/*
  Warnings:

  - The `medicalReports` column on the `Patient` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `prescription` column on the `Patient` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `labReports` column on the `Patient` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - A unique constraint covering the columns `[mobileNumber]` on the table `Patient` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[address]` on the table `Patient` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[policyNumber]` on the table `Patient` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Patient" DROP COLUMN "medicalReports",
ADD COLUMN     "medicalReports" TEXT[],
DROP COLUMN "prescription",
ADD COLUMN     "prescription" TEXT[],
DROP COLUMN "labReports",
ADD COLUMN     "labReports" TEXT[];

-- CreateIndex
CREATE UNIQUE INDEX "Patient_mobileNumber_key" ON "Patient"("mobileNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Patient_address_key" ON "Patient"("address");

-- CreateIndex
CREATE UNIQUE INDEX "Patient_policyNumber_key" ON "Patient"("policyNumber");
