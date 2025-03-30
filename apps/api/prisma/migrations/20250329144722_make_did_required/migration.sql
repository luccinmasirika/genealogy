/*
  Warnings:

  - Made the column `did` on table `User` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "didType" TEXT NOT NULL DEFAULT 'ION',
ALTER COLUMN "did" SET NOT NULL;
