import { expect, type Page } from '@playwright/test';
export class AvailabilityPage {
  constructor(private readonly page: Page) {}
  async checkPage(route: string, heading: string) {
    const response = await this.page.goto(route);
    expect(response?.ok()).toBe(true);
    await expect(this.page).toHaveURL(url => url.pathname === route);
    await expect(this.page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
  }
}
