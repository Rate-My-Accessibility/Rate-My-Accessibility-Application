import { expect, type Page } from '@playwright/test';
export class AdminPage {
  constructor(private readonly page: Page) {}
  async goto() { await this.page.goto('/admin'); }
  async expectUserListed(email: string) {
    await expect(this.page.getByRole('heading', { name: 'List Users Admin' })).toBeVisible();
    await expect(this.page.getByRole('cell', { name: email, exact: true })).toBeVisible();
  }
}
