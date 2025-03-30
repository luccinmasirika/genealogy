/*
  Warnings:

  - You are about to drop the column `metadata` on the `FamilyTree` table. All the data in the column will be lost.
  - You are about to drop the `FamilyTreeInvite` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserWallet` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "FamilyTreeInvite" DROP CONSTRAINT "FamilyTreeInvite_familyTreeId_fkey";

-- DropForeignKey
ALTER TABLE "UserWallet" DROP CONSTRAINT "UserWallet_userId_fkey";

-- AlterTable
ALTER TABLE "FamilyTree" DROP COLUMN "metadata";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "deathDate" TIMESTAMP(3),
ADD COLUMN     "deathPlace" TEXT;

-- DropTable
DROP TABLE "FamilyTreeInvite";

-- DropTable
DROP TABLE "UserWallet";
