'use server';

import { compare, hash } from 'bcrypt';
import { auth } from './auth';
import { prisma } from './prisma';
import { createReviewSchema, HawaiiEmailSchema, PasswordSchema, SuggestFeatureSchema } from './validationSchemas';
import type { FeatureType, Prisma } from '@prisma/client';
import updateFeatureScore from './updateScore';
import { supabase } from '@/lib/supabase';
import { redirect } from 'next/navigation';

export async function suggestFeature(feature : { name: string; comments?: string; longitude: number; latitude: number; type: string; }) {
  const session = await auth();

  if (!session?.user?.email) {
    throw new Error('You must be signed in to suggest a feature.');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });

  if (!user) {
    throw new Error('User not found.');
  }

  const valid = await SuggestFeatureSchema.validate(feature);

  await prisma.featureSuggestion.create({
    data: {
      name: valid.name,
      comments: valid.comments,
      longitude: valid.longitude,
      latitude: valid.latitude,
      userId: user.id,
      type: valid.type as FeatureType,
    },
  });
  // After adding, redirect to the list page
  redirect('/listFeature');
}

export async function getCurrentUserReview(featureId: number) {
  if (!Number.isSafeInteger(featureId) || featureId <= 0) {
    throw new Error('Invalid feature.');
  }

  const session = await auth();
  if (!session?.user?.email) {
    throw new Error('You must be signed in to check for a review.');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });
  if (!user) {
    throw new Error('User not found.');
  }

  return prisma.review.findUnique({
    where: {
      featureId_userId: {
        featureId,
        userId: user.id,
      },
    },
  });
}

export async function addReviewPhoto(reviewPhoto : { source: string[]; reviewId: number; featureId: number;}) { 
  const session = await auth();

  if (!session?.user?.email) {
    throw new Error('You must be signed in to upload images.');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });

  if (!user) {
    throw new Error('User not found.');
  }

  const result = await prisma.review.updateMany({
    where: {
      id: reviewPhoto.reviewId,
      featureId: reviewPhoto.featureId,
      userId: user.id,
    },
    data: {
      photos: {
        set: reviewPhoto.source,
      },
    },
  });

  if (result.count === 0) {
    throw new Error('Review not found or you are not authorized to add images');
  }
}

export async function addReview(review : { featureId: number; scores: Prisma.InputJsonValue; text: string;}) { 
  const session = await auth();

  if (!session?.user?.email) {
    throw new Error('You must be signed in to submit a review.');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });

  if (!user) {
    throw new Error('User not found.');
  }

  const feature = await prisma.feature.findUnique({
    where: { id: review.featureId },
    select: { type: true },
  });
  if (!feature) {
    throw new Error('Feature not found.');
  }
  const aspects = await prisma.featureAspect.findMany({
    where: { type: feature.type },
    select: { aspectKey: true },
  });
  const validReview = await createReviewSchema(aspects.map((aspect) => aspect.aspectKey)).validate(review, {
    abortEarly: false,
  });

  const existingReview = await prisma.review.findUnique({
    where: {
      featureId_userId: {
        featureId: review.featureId,
        userId: user.id,
      },
    },
  });

  if (existingReview) {
    throw new Error('You have already submitted a review for this location.');
  }

  const newReview = await prisma.review.create({
    data: {
      featureId: review.featureId,
      userId: user.id,
      scores: review.scores,
      text: validReview.text || null,
    },
  });

  await updateFeatureScore(review.featureId);
  return newReview
}

export async function editReview(review: { id: number; featureId: number;scores: Prisma.InputJsonValue; text: string;}) {
  const session = await auth();

  if (!session?.user?.email) {
    throw new Error('You must be signed in to edit a review.');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, role: true },
  });

  if (!user) {
    throw new Error('User not found.');
  }

  const isAdmin = user.role === 'ADMIN';

  const current = await prisma.review.findFirst({
    where: {
      id: review.id,
      ...(isAdmin ? {} : { userId: user.id }),
    },
    select: {
      featureId: true,
      feature: { select: { type: true } },
    },
  });
  if (!current || current.featureId !== review.featureId) {
    throw new Error('Review not found or you are not authorized to edit it.');
  }
  const aspects = await prisma.featureAspect.findMany({
    where: { type: current.feature.type },
    select: { aspectKey: true },
  });
  const validReview = await createReviewSchema(aspects.map((aspect) => aspect.aspectKey)).validate(review, {
    abortEarly: false,
  });

  const updated = await prisma.review.update({
    where: { 
      id: review.id, 
      ...(isAdmin ? {} : { userId: user.id }),
    },
    data: { 
      scores: review.scores,
      text: validReview.text || null,
    },
    select: { featureId: true },
  });

  await updateFeatureScore(updated.featureId);
}

export async function editReviewPhoto(reviewPhoto : { source: string[]; reviewId: number; featureId: number;}) { 
  const session = await auth();

  if (!session?.user?.email) {
    throw new Error('You must be signed in to edit images.');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, role: true },
  });

  if (!user) {
    throw new Error('User not found.');
  }

  const isAdmin = user.role === 'ADMIN';

  // Get the current photos (this also checks ownership)
  const current = await prisma.review.findFirst({
    where: {
      id: reviewPhoto.reviewId,
      featureId: reviewPhoto.featureId,
      ...(isAdmin ? {} : { userId: user.id}),
    },
    select: { photos: true },
  });

  if (!current) {
    throw new Error('Review not found or you are not authorized to edit images');
  }

  // Every URL must already be on the review or come from your bucket
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/+$/, '');
  const bucketPrefix = `${base}/storage/v1/object/public/review-images/`;
  const valid = reviewPhoto.source.every(
    (url) => current.photos.includes(url) || url.startsWith(bucketPrefix),
  );
  if (!valid) {
    throw new Error('Invalid photo URL.');
  }

  // Photos that were on the review but aren't in the new list
  const removed = current.photos.filter((url) => !reviewPhoto.source.includes(url));

  await prisma.review.update({
    where: { id: reviewPhoto.reviewId },
    data: { photos: { set: reviewPhoto.source } },
  });

  // Delete dropped files from storage after the DB update succeeds
  if (removed.length > 0) {
    const filenames = removed.map((url) => url.split('/').pop()!);
    const { error } = await supabase.storage.from('review-images').remove(filenames);
    if (error) console.error('Storage cleanup failed:', error.message);
  }
}

export async function deleteReview(id: number) {
  const session = await auth();

  if (!session?.user?.email) {
    throw new Error('You must be signed in to delete a review.');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, role: true },
  });

  if (!user) {
    throw new Error('User not found.');
  }

  const isAdmin = user.role === 'ADMIN';

  // Look up review to get its feature and photos
  const review = await prisma.review.findFirst({
    where: { id, ...(isAdmin ? {} : { userId: user.id }) },
    select: { featureId: true, photos: true },
  });

  if (!review) {
    throw new Error('Review not found or you are not authorized to delete it.');
  }

  await prisma.review.delete({
    where: { id },
  });

  // update feature scores
  await updateFeatureScore(review.featureId);

  // remove the photos from supabase
  if (review.photos.length > 0) {
    const filenames = review.photos.map((url) => url.split('/').pop()!);
    await supabase.storage.from('review-images').remove(filenames);
  }
}

/** Authenticated password change, not a forgot-password/reset endpoint. */
export async function changePassword(credentials: {
  email: string;
  password: string;
  currentPassword?: string;
}) {
  const session = await auth();
  if (!session?.user?.email) throw new Error('Please sign in first.');

  const email = await HawaiiEmailSchema.validate(credentials.email);
  if (email !== session.user.email.trim().toLowerCase()) {
    throw new Error('You can only change your own password.');
  }
  if (
    typeof credentials.currentPassword !== 'string' ||
    !credentials.currentPassword ||
    credentials.currentPassword.length > 1024
  ) throw new Error('Enter your current password.');

  const newPassword = await PasswordSchema.validate(credentials.password);
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.emailVerified || !(await compare(credentials.currentPassword, user.password))) {
    throw new Error('Could not change password. Check your current password.');
  }

  const changed = await prisma.user.updateMany({
    where: { id: user.id, password: user.password },
    data: { password: await hash(newPassword, 10) },
  });
  if (changed.count !== 1) throw new Error('Your password changed during this request. Please try again.');
}
