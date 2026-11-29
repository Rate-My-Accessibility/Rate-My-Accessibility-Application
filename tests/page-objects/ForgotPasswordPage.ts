import { expect, type Page } from '@playwright/test';
export class ForgotPasswordPage {
  constructor(private readonly page: Page) {}
  async goto() { await this.page.goto('/auth/forgot-password'); }
  async requestReset(email: string) {
    await this.page.locator('#reset-email').fill(email);
    await this.page.getByRole('button', { name: 'Send reset link' }).click();
    await expect(this.page.locator('main').getByRole('status')).toBeVisible({ timeout: 15000 });
  }
}
