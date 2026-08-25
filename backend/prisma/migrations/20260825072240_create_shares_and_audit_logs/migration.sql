/*
  Warnings:

  - You are about to drop the `_system_health` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "SharePermission" AS ENUM ('VIEW', 'EDIT');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('USER_REGISTERED', 'USER_LOGIN', 'USER_LOGOUT', 'VAULT_UNLOCKED', 'VAULT_ITEM_CREATED', 'VAULT_ITEM_ACCESSED', 'VAULT_ITEM_UPDATED', 'VAULT_ITEM_DELETED', 'VAULT_ITEM_FAVORITED', 'VAULT_ITEM_UNFAVORITED', 'FOLDER_CREATED', 'FOLDER_UPDATED', 'FOLDER_DELETED', 'PASSWORD_GENERATED', 'SHARE_CREATED', 'SHARE_REVOKED', 'PROFILE_UPDATED');

-- DropIndex
DROP INDEX "vault_items_user_id_favorite_idx";

-- DropIndex
DROP INDEX "vault_items_user_id_folder_id_idx";

-- DropIndex
DROP INDEX "vault_items_user_id_type_idx";

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "encrypted_private_key" TEXT,
ADD COLUMN     "public_key" TEXT,
ALTER COLUMN "vault_salt" SET DEFAULT '';

-- DropTable
DROP TABLE "_system_health";

-- CreateTable
CREATE TABLE "shares" (
    "id" TEXT NOT NULL,
    "vault_item_id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "recipient_id" TEXT NOT NULL,
    "permission" "SharePermission" NOT NULL DEFAULT 'VIEW',
    "encrypted_data" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shares_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "action" "AuditAction" NOT NULL,
    "resource_type" TEXT,
    "resource_id" TEXT,
    "metadata" JSONB,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "shares_recipient_id_idx" ON "shares"("recipient_id");

-- CreateIndex
CREATE INDEX "shares_owner_id_idx" ON "shares"("owner_id");

-- CreateIndex
CREATE UNIQUE INDEX "shares_vault_item_id_recipient_id_key" ON "shares"("vault_item_id", "recipient_id");

-- CreateIndex
CREATE INDEX "audit_logs_user_id_created_at_idx" ON "audit_logs"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "vault_items_folder_id_idx" ON "vault_items"("folder_id");

-- CreateIndex
CREATE INDEX "vault_items_favorite_idx" ON "vault_items"("favorite");

-- AddForeignKey
ALTER TABLE "shares" ADD CONSTRAINT "shares_vault_item_id_fkey" FOREIGN KEY ("vault_item_id") REFERENCES "vault_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shares" ADD CONSTRAINT "shares_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shares" ADD CONSTRAINT "shares_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
