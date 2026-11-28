import { test, expect } from '@playwright/test';
import { SignInPage } from '../page-objects/SignInPage';
import { ChangePasswordPage } from '../page-objects/ChangePasswordPage';
import { ForgotPasswordPage } from '../page-objects/ForgotPasswordPage';
import { ResetPasswordPage } from '../page-objects/ResetPasswordPage';
import { createVerifiedTestUser } from '../helpers/testUsers';
import { getPasswordResetLink, clearTestEmail } from '../helpers/emailHelper';
import { testPassword, newPassword } from '../fixtures/accounts';

test('User can change password and sign in again', async ({ page, browser, baseURL }) => {
  const email = await createVerifiedTestUser();
  const signin = new SignInPage(page);
  await signin.goto();
  await signin.signIn(email, testPassword);
  await signin.expectSuccessfulSignIn();
  const change = new ChangePasswordPage(page);
  await change.goto();
  await change.isDisplayed();
  await change.changePassword(testPassword, newPassword);
  await change.expectSuccessfulChange();
  const context = await browser.newContext({ baseURL });
  try {
    const fresh = new SignInPage(await context.newPage());
    await fresh.goto();
    await fresh.signIn(email, newPassword);
    await fresh.expectSuccessfulSignIn();
  } finally { await context.close(); }
});
test('User can request a reset link and reset forgotten password', async ({ page }) => {
  const email = await createVerifiedTestUser();
  try {
    const forgot = new ForgotPasswordPage(page);
    await forgot.goto();
    await forgot.requestReset(email);
    const link = await getPasswordResetLink(email);
    const reset = new ResetPasswordPage(page);
    await reset.goto(link);
    await reset.resetPassword(newPassword);
    await reset.expectSuccessfulReset();
    const signin = new SignInPage(page);
    await signin.goto();
    await signin.signIn(email, newPassword);
    await signin.expectSuccessfulSignIn();
  } finally {
    await clearTestEmail(email, 'password-reset');
    await clearTestEmail(email, 'password-changed');
  }
});

// issue-15-JWT: a reset must invalidate an already-authenticated browser.
test('Password reset invalidates an existing JWT session', async ({ page, browser, baseURL }) => {
  const email = await createVerifiedTestUser();
  const oldSession = new SignInPage(page);
  await oldSession.goto();
  await oldSession.signIn(email, testPassword);
  await oldSession.expectSuccessfulSignIn();
  const context = await browser.newContext({ baseURL });
  try {
    const resetBrowser = await context.newPage();
    const forgot = new ForgotPasswordPage(resetBrowser);
    await forgot.goto();
    await forgot.requestReset(email);
    const reset = new ResetPasswordPage(resetBrowser);
    await reset.goto(await getPasswordResetLink(email));
    await reset.resetPassword(newPassword);
    await reset.expectSuccessfulReset();
    await expect.poll(async () => {
      const response = await page.request.get('/api/auth/session');
      expect(response.ok()).toBe(true);
      const session = await response.json();
      return Boolean(session?.user);
    }).toBe(false);
    const signin = new SignInPage(resetBrowser);
    await signin.goto();
    await signin.signIn(email, newPassword);
    await signin.expectSuccessfulSignIn();
  } finally {
    await context.close();
    await clearTestEmail(email, 'password-reset');
    await clearTestEmail(email, 'password-changed');
  }
});
