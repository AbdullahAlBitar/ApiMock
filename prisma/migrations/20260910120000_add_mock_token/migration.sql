-- AlterTable
ALTER TABLE "User" ADD COLUMN "mockToken" TEXT;

-- Backfill existing users with random 64-char hex tokens
UPDATE "User"
SET "mockToken" = md5(random()::text || id || clock_timestamp()::text)
  || md5(random()::text || id || 'salt' || clock_timestamp()::text)
WHERE "mockToken" IS NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_mockToken_key" ON "User"("mockToken");

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "mockToken" SET NOT NULL;
