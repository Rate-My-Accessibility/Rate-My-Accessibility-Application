import { expect, type Page } from '@playwright/test';
export class SignInPage {
  constructor(private readonly page: Page) {}
  async goto() { await this.page.goto('/auth/signin'); }
  async isDisplayed() {
    await expect(this.page).toHaveURL(/\/auth\/signin$/);
    await expect(this.page.getByRole('heading', { name: 'Sign In', exact: true })).toBeVisible();
    await expect(this.page.locator('#signin-email')).toBeVisible();
    await expect(this.page.locator('#signin-password')).toBeVisible();
  }
async signIn(email: string, password: string) {
  const emailInput = this.page.locator('#signin-email');
  const passwordInput = this.page.locator('#signin-password');

  const submitButton = this.page.getByRole('button', {
    name: 'Sign in',
    exact: true,
  });

    await expect(emailInput).toBeEditable();
    await expect(passwordInput).toBeEditable();

    await emailInput.fill(email);
    await passwordInput.fill(password);

    await expect(emailInput).toHaveValue(email);
    await expect(passwordInput).toHaveValue(password);

    await expect(submitButton).toBeEnabled();
    await submitButton.click();
  }
async expectSuccessfulSignIn() {
  await expect(this.page).toHaveURL(/\/list$/);
  await expect(this.page.getByRole('heading', {
    name: 'Access Features',
    exact: true,
  })).toBeVisible();
}
async expectFailedSignIn() {
  await expect(
    this.page.getByRole('alert').filter({
      hasText: 'Sign-in failed',
    }),
  ).toBeVisible();

  await expect(this.page).toHaveURL(/\/auth\/signin$/);
}
}
