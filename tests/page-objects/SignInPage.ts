import { expect, type Page } from '@playwright/test';
import { expectSession } from '../helpers/assertSession';
export class SignInPage {
  private email = '';
  constructor(private readonly page: Page) {}
  async goto(callback?: string) { await this.page.goto(callback ? `/auth/signin?callbackUrl=${encodeURIComponent(callback)}` : '/auth/signin'); }
  async isDisplayed() {
    await expect(this.page).toHaveURL(/\/auth\/signin$/);
    await expect(this.page.getByRole('heading', { name: 'Sign In', exact: true })).toBeVisible();
    await expect(this.page.locator('#signin-email')).toBeVisible();
    await expect(this.page.locator('#signin-password')).toBeVisible();
  }
async signIn(email: string, password: string) {
  this.email = email;
  const emailInput = this.page.locator('#signin-email');
  const passwordInput = this.page.locator('#signin-password');

  const submitButton = this.page.getByRole('button', {
    name: 'Sign in',
    exact: true,
  });

    await expect(emailInput, '[sign-in] Email field is not editable.').toBeEditable();
    await expect(passwordInput, '[sign-in] Password field is not editable.').toBeEditable();

    await emailInput.fill(email);
    await passwordInput.fill(password);

    await expect(emailInput).toHaveValue(email);

    await expect(submitButton, '[sign-in] Submit button is disabled.').toBeEnabled();
    await submitButton.click();
  }
async expectSuccessfulSignIn(destination = '/') {
  await expect(this.page, `[sign-in] Expected navigation to ${destination}. Check credentials, callbackUrl and router navigation.`).toHaveURL(url => url.pathname === destination);
  await expectSession(this.page, this.email);
  if (destination === '/') {
    await expect(this.page.getByRole('heading', { name: 'Rate My Accessibility', exact: true }), '[sign-in] Session exists but landing page did not render.').toBeVisible();
  }
}
async expectFailedSignIn() {
  await expect(
    this.page.getByRole('alert').filter({
      hasText: 'Sign-in failed',
    }), '[sign-in] Invalid credentials should display the failure alert.',
  ).toBeVisible();

  await expect(this.page).toHaveURL(/\/auth\/signin$/);
}
}
