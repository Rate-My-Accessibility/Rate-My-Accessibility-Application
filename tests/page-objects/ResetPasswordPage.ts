import { expect, type Page } from '@playwright/test';
export class ResetPasswordPage {
  constructor(private readonly page: Page) {}
  async goto(link: string) { await this.page.goto(link); }
  async resetPassword(password: string) {
    await this.page.locator('#new-password').fill(password);
    await this.page.locator('#confirm-new-password').fill(password);
    await this.page.getByRole('button', { name: 'Set new password' }).click();
  }
  async expectSuccessfulReset() {
    await expect(this.page.getByRole('status')).toContainText('Your password has been changed.');
  }
  async expectMissingLink() {
    await expect(this.page.getByText('Open the complete link from your reset email.', { exact: false })).toBeVisible();
  }
}
