import { expect, type Page } from '@playwright/test';
import { expectSession } from '../helpers/assertSession';
export class SignUpPage {
  private email = '';
  constructor(private readonly page: Page) {}
  async goto() { await this.page.goto('/auth/signup'); }
  async isDisplayed() {
    await expect(this.page.getByRole('heading', { name: 'Sign Up', exact: true })).toBeVisible();
    await expect(this.page.locator('#signup-email')).toBeVisible();
  }
  async fillForm(email: string, password: string) {
    this.email = email;
    const emailInput = this.page.locator('#signup-email');
    const passwordInput = this.page.locator('#signup-password');
    const confirmInput = this.page.locator('#signup-confirm-password');

    await emailInput.fill(email);
    await passwordInput.fill(password);
    await confirmInput.fill(password);

    await expect(emailInput).toHaveValue(email);
  }
  async requestCode() {
    await this.page.getByRole('button', { name: 'Send verification code' }).click();
    await expect(this.page.locator('#signup-code'), '[sign-up] Verification code field did not appear; check mock email delivery and request validation.').toBeVisible({ timeout: 15000 });
  }
  async verifyCode(code: string) {
    await this.page.locator('#signup-code').fill(code);
    await this.page.getByRole('button', { name: 'Verify and continue' }).click();
  }
async expectIncorrectCode() {
  await expect(
    this.page.getByRole('alert').filter({
      hasText: 'Incorrect verification code.',
    }),
  ).toBeVisible();
}
async expectSuccessfulSignup() {
  await expect(this.page, '[sign-up] Verification should sign in the new account and return to the landing page.').toHaveURL(url => url.pathname === '/');
  await expectSession(this.page, this.email);
  await expect(this.page.getByRole('heading', { name: 'Rate My Accessibility', exact: true }), '[sign-up] Landing page did not render after verification.').toBeVisible();
}
async resetForm() {
  await this.page.getByRole('button', {
    name: 'Reset',
    exact: true,
  }).click();
}
  async expectEmptyForm() {
    for (const id of [
      'signup-email',
      'signup-password',
      'signup-confirm-password',
    ]) {
      await expect(this.page.locator(`#${id}`)).toHaveValue('');
    }
  }
}
