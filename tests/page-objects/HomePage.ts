import { expect, type Page } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/');
  }

  async openSignIn() {
    await Promise.all([
      this.page.waitForURL('**/auth/signin', {
        waitUntil: 'load',
      }),
      this.page.locator('#sign-in-button').click(),
    ]);
  }

  async openSignUp() {
    await Promise.all([
      this.page.waitForURL('**/auth/signup', {
        waitUntil: 'load',
      }),
      this.page.locator('#sign-up-button').click(),
    ]);
  }

  async expectDisplayed() {
    await expect(
      this.page.getByRole('heading', {
        name: 'Rate My Accessibility',
        exact: true,
      }),
    ).toBeVisible();
  }
}