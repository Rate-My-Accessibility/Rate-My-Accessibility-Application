'use server';

import { compare, hash } from 'bcrypt';
import { auth } from './auth';
import { prisma } from './prisma';
import { HawaiiEmailSchema, PasswordSchema } from './validationSchemas';
import type { Prisma } from '@prisma/client';
import updateFeatureScore from './updateScore';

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
      text: review.text,
    },
  });

  await updateFeatureScore(review.featureId);
  return newReview
}

export async function editReview(review: { id: number; featureId: number;scores: Prisma.InputJsonValue; text: string;}) {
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

  // console.log(`editStuff data: ${JSON.stringify(stuff, null, 2)}`);
  await prisma.review.update({
    where: { id: review.id, userId: user.id },
    data: { 
      scores: review.scores,
      text: review.text,
    },
  });

  await updateFeatureScore(review.featureId);
}

export async function editReviewPhoto(reviewPhoto : { source: string[]; reviewId: number; featureId: number;}) { 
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
