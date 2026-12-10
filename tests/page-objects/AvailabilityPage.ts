import { expect, type Locator, type Page } from '@playwright/test';

export class AvailabilityPage {
  constructor(private readonly page: Page) {}

  async checkPage(route: string, heading: string) {
    const path = new URL(route, 'http://localhost:3000').pathname;
    const response = await this.page.goto(route, { waitUntil: 'domcontentloaded' }).catch((error: unknown) => {
      throw new Error(`[availability ${path}] Navigation failed: ${String(error)}. Check the local Next.js server.`, { cause: error });
    });
    expect(response?.status(), `[availability ${path}] Expected HTTP 200, received ${response?.status() ?? 'no response'}. Check server logs, migrations and route existence.`).toBe(200);
    await expect(this.page, `[availability ${path}] Expected final pathname ${path}; check redirects and session permissions.`).toHaveURL(url => url.pathname === path);
    await this.visible(this.page.getByRole('heading', { name: heading, exact: true }), `heading "${heading}"`);
  }

  async visible(locator: Locator, description: string) {
    await expect(locator, `[availability ${new URL(this.page.url()).pathname}] Missing visible ${description}. Check rendering, selectors and seed data.`).toBeVisible();
  }
}
