
'use server';

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { supabase } from '@/lib/supabase';


export async function uploadImage(formData: FormData) {
  const session = await auth();
  if (!session?.user?.email) {
    return { error: 'You must be signed in to upload images.' };
  }

  const reviewId = Number(formData.get('reviewId'));
  const featureId = Number(formData.get('featureId'));
  if (
    !Number.isSafeInteger(reviewId) || reviewId <= 0 ||
    !Number.isSafeInteger(featureId) || featureId <= 0
  ) {
    return { error: 'A valid review is required to upload images.' };
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, role: true },
  });
  if (!user) {
    return { error: 'User not found.' };
  }

  const review = await prisma.review.findFirst({
    where: {
      id: reviewId,
      featureId,
      ...(user.role === 'ADMIN' ? {} : { userId: user.id }),
    },
    select: { id: true },
  });
  if (!review) {
    return { error: 'Review not found or you are not authorized to upload images.' };
  }

  // Retrieve the uploaded file
  const file = formData.get('image');
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'No file selected.' };
  }

  // Validate the image
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heif','image/heic', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    return { error: 'Invalid image format.' };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { error: 'Image must be smaller than 5 MB.' };
  }

  // Store orignal filename
  const ext = file.type.split('/')[1];
  const baseName = file.name
    .replace(/\.[^/.]+$/, '')            // drop extension
    .replace(/[^a-zA-Z0-9_-]/g, '_')     // storage-safe characters only
    .slice(0, 50);

  // Generate a unique filename
  const filename = `${crypto.randomUUID()}-${baseName}.${ext}`;
  // Upload the image to Supabase
  const { data, error } = await supabase.storage
    .from('review-images')
    .upload(filename, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { error: error.message };
  }

  // Retrieve the public URL
  const { data: urlData } = supabase.storage
    .from('review-images')
    .getPublicUrl(data.path);

  return { url: urlData.publicUrl };
}
