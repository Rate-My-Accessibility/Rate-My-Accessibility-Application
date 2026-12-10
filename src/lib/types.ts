import type { FeatureType, Prisma } from '@prisma/client';

export type MapFeature = {
  id: number;
  name: string;
  type: FeatureType;
  building: string;
  latitude: number;
  longitude: number;
  accessScore: number | null;
  reviewCount: number;
  photo: { file: string; altText: string } | null;
};

export type MapReview = {
  id: number;
  featureId: number;
  authorName: string;
  scores: Prisma.JsonValue;
  text: string | null;
  photos: string[];
  createdAt: Date;
};

export type MyReview = {
  id: number;
  text: string | null;
  photos: string[];
  createdAt: Date;
  updatedAt: Date;
  feature: { id: number; name: string; type: FeatureType; building: string };
  ratings: { label: string; value: number }[];
};