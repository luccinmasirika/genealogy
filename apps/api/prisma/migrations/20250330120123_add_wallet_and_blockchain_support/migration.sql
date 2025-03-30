-- AlterTable
ALTER TABLE "FamilyTree" ADD COLUMN     "metadata" TEXT;

-- CreateTable
CREATE TABLE "UserWallet" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "walletAddress" TEXT NOT NULL,
    "isMain" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserWallet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FamilyTreeInvite" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "familyTreeId" TEXT NOT NULL,
    "walletAddress" TEXT,
    "email" TEXT,
    "role" TEXT NOT NULL DEFAULT 'member',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FamilyTreeInvite_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserWallet_walletAddress_key" ON "UserWallet"("walletAddress");

-- CreateIndex
CREATE INDEX "UserWallet_userId_idx" ON "UserWallet"("userId");

-- CreateIndex
CREATE INDEX "UserWallet_walletAddress_idx" ON "UserWallet"("walletAddress");

-- CreateIndex
CREATE UNIQUE INDEX "FamilyTreeInvite_code_key" ON "FamilyTreeInvite"("code");

-- CreateIndex
CREATE INDEX "FamilyTreeInvite_familyTreeId_idx" ON "FamilyTreeInvite"("familyTreeId");

-- AddForeignKey
ALTER TABLE "UserWallet" ADD CONSTRAINT "UserWallet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FamilyTreeInvite" ADD CONSTRAINT "FamilyTreeInvite_familyTreeId_fkey" FOREIGN KEY ("familyTreeId") REFERENCES "FamilyTree"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
