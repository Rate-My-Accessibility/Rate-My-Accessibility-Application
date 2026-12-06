/*
  Warnings:

  - Added the required column `userId` to the `FeatureSuggestion` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "FeatureSuggestion" ADD COLUMN     "userId" INTEGER NOT NULL;
