ALTER TABLE "FeatureSuggestion" RENAME COLUMN "building" TO "comments";
ALTER TABLE "FeatureSuggestion" ALTER COLUMN "comments" DROP NOT NULL;
