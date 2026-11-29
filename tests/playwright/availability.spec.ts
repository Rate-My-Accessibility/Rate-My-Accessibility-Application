import { test, expect } from '@playwright/test';
import { AvailabilityPage } from '../page-objects/AvailabilityPage';
import { SignInPage } from '../page-objects/SignInPage';
import { ResetPasswordPage } from '../page-objects/ResetPasswordPage';
import { adminEmail, userEmail, testPassword } from '../fixtures/accounts';

const publicPages = [
  ['/', 'Rate My Accessibility'],
  ['/auth/signin', 'Sign In'],
  ['/auth/signup', 'Sign Up'],
  ['/auth/forgot-password', 'Forgot password?'],
  ['/auth/reset-password', 'Reset password'],
] as const;
for (const [route, heading] of publicPages) {
  test(`Public page ${route} loads`, async ({ page }) => {
    await new AvailabilityPage(page).checkPage(route, heading);
    if (route === '/auth/reset-password') await new ResetPasswordPage(page).expectMissingLink();
  });
}
for (const [route, heading] of [
  ['/list', 'Access Features'],
  ['/auth/change-password', 'Change Password'],
  ['/auth/signout', 'Do you want to sign out?'],
] as const) {
  test(`User page ${route} loads`, async ({ page }) => {
    const signin = new SignInPage(page);
    await signin.goto();
    await signin.signIn(userEmail, testPassword);
    await signin.expectSuccessfulSignIn();
    await new AvailabilityPage(page).checkPage(route, heading);
    if (route === '/list') await expect(page.getByText('Playwright Test Elevator', { exact: true })).toBeVisible();
  });
}
test('Administrator page loads', async ({ page }) => {
  const signin = new SignInPage(page);
  await signin.goto();
  await signin.signIn(adminEmail, testPassword);
  await signin.expectSuccessfulSignIn();
  await new AvailabilityPage(page).checkPage('/admin', 'List Users Admin');
});
