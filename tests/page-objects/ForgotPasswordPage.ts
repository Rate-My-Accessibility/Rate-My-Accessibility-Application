import { expect, type Page } from '@playwright/test';
export class ForgotPasswordPage {
  constructor(private readonly page: Page) {}
  async goto() { await this.page.goto('/auth/forgot-password'); }
  async requestReset(email: string) {
    await this.page.locator('#reset-email').fill(email);
    await this.page.getByRole('button', { name: 'Send Reset Link', exact: true }).click();
    await expect(this.page.locator('main').getByRole('status'), '[forgot password] No confirmation after reset request; check validation and mock email delivery.').toBeVisible({ timeout: 15000 });
  }
}
