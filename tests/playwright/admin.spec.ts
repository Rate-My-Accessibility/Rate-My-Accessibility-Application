import { test } from '@playwright/test';
import { SignInPage } from '../page-objects/SignInPage';
import { AdminPage } from '../page-objects/AdminPage';
import { adminEmail, userEmail, testPassword } from '../fixtures/accounts';

test('Admin can retrieve the seeded review and its author', async ({ page }) => {
  const signin = new SignInPage(page);
  await signin.goto();
  await signin.signIn(adminEmail, testPassword);
  await signin.expectSuccessfulSignIn();
  const admin = new AdminPage(page);
  await admin.goto();
  await admin.expectSeededReview(userEmail);
});
