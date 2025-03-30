-- AlterTable
ALTER TABLE "User" ADD COLUMN     "publicTree" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "shareData" BOOLEAN NOT NULL DEFAULT false;
