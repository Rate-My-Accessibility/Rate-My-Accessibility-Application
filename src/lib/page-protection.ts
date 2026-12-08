import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';

/**
 * Redirects to the login page if the user is not logged in.
 */
export const loggedInProtectedPage = (session: { user: { email: string; id: string; name: string } } | null, path: string) => {
  if (!session) {
    redirect(`/auth/signin?callbackUrl=${encodeURIComponent(path)}`);
  }
};

/**
 * Redirects to the login page if the user is not logged in.
 * Redirects to the not-authorized page if the user is not an admin.
 */
export const adminProtectedPage = (session: { user: { email: string; id: string; name: string; role?: string } } | null, path: string) => {
  loggedInProtectedPage(session, path);
  if (session && session.user.role !== Role.ADMIN) {
    redirect('/not-authorized');
  }
};
