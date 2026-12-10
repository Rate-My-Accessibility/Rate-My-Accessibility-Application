import { expect, type Page } from '@playwright/test';
export class ChangePasswordPage {
  constructor(private readonly page: Page) {}
  async goto() { await this.page.goto('/auth/change-password'); }
  async isDisplayed() {
    await expect(this.page.getByRole('heading', { name: 'Change Password', exact: true })).toBeVisible();
  }
  async changePassword(oldPassword: string, newPassword: string) {
    await this.page.locator('input[name="oldpassword"]').fill(oldPassword);
    await this.page.locator('input[name="password"]').fill(newPassword);
    await this.page.locator('input[name="confirmPassword"]').fill(newPassword);
    await this.page.getByRole('button', { name: 'Change Password', exact: true }).click();
  }
  async expectSuccessfulChange() {
    await expect(this.page.getByText('Password Changed', { exact: true }), '[change password] Success dialog missing; check old password, validation and database update.').toBeVisible();
  }
}
