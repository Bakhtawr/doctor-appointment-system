-- DropForeignKey
ALTER TABLE "Appointment" DROP CONSTRAINT "Appointment_patientId_fkey";

-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN     "userId" INTEGER;

-- CreateTable
CREATE TABLE "Patient" (
    "id" SERIAL NOT NULL,
    "fullName" TEXT NOT NULL,
    "fatherOrHusband" TEXT,
    "dateOfBirth" TIMESTAMP(3),
    "age" INTEGER,
    "gender" TEXT NOT NULL,
    "cnic" TEXT,
    "bloodGroup" TEXT,
    "maritalStatus" TEXT,
    "profilePhoto" TEXT,
    "mobileNumber" TEXT NOT NULL,
    "alternateNumber" TEXT,
    "email" TEXT,
    "address" TEXT,
    "city" TEXT,
    "state" TEXT,
    "country" TEXT,
    "emergencyContact" TEXT,
    "emergencyContactNo" TEXT,
    "emergencyRelation" TEXT,
    "chiefComplaint" TEXT,
    "currentSymptoms" TEXT,
    "symptomsSince" TIMESTAMP(3),
    "medicalHistory" TEXT,
    "previousSurgeries" TEXT,
    "currentMedications" TEXT,
    "allergies" TEXT,
    "chronicConditions" TEXT,
    "familyHistory" TEXT,
    "insuranceProvider" TEXT,
    "policyNumber" TEXT,
    "insuranceType" TEXT,
    "billingAddress" TEXT,
    "paymentMethod" TEXT,
    "appointmentDate" TIMESTAMP(3),
    "department" TEXT,
    "visitType" TEXT,
    "referralSource" TEXT,
    "cnicCopy" TEXT,
    "medicalReports" TEXT,
    "prescription" TEXT,
    "labReports" TEXT,
    "insuranceCard" TEXT,
    "consent" BOOLEAN NOT NULL DEFAULT false,
    "privacyAgreement" BOOLEAN NOT NULL DEFAULT false,
    "consentDate" TIMESTAMP(3),
    "guardianSignature" TEXT,

    CONSTRAINT "Patient_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Patient_cnic_key" ON "Patient"("cnic");

-- CreateIndex
CREATE UNIQUE INDEX "Patient_email_key" ON "Patient"("email");

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
