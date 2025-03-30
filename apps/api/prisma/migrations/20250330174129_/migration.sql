/*
  Warnings:

  - A unique constraint covering the columns `[txHash]` on the table `FamilyTree` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `txHash` to the `FamilyTree` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "FamilyTree" ADD COLUMN     "txHash" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "FamilyTree_txHash_key" ON "FamilyTree"("txHash");
