-- AlterTable
ALTER TABLE "Doctor" ADD COLUMN     "dateJoined" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "education" TEXT,
ADD COLUMN     "experience" INTEGER,
ADD COLUMN     "image" TEXT;
