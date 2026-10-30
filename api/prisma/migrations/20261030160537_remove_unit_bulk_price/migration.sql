/*
  Warnings:

  - You are about to drop the column `bulkPrice` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `unitPrice` on the `Product` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Product" DROP COLUMN "bulkPrice",
DROP COLUMN "unitPrice";
