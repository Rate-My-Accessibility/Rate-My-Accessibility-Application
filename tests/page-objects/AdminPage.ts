import { expect, type Page } from '@playwright/test';
import { seededReviewText, featureName } from '../fixtures/content';
import { AvailabilityPage } from './AvailabilityPage';

export class AdminPage {
  constructor(private readonly page: Page) {}
  async goto() { await new AvailabilityPage(this.page).checkPage('/admin', 'All Reviews'); }
  async expectSeededReview(email: string) {
    const card = this.page.locator('.rma-card').filter({ hasText: seededReviewText });
    await expect(card, '[admin] Seeded review missing or duplicated; check review fixture, database query and filters.').toHaveCount(1);
    await expect(card.getByText(email, { exact: true }), '[admin] Seeded review has no correct author email.').toBeVisible();
    await expect(card.getByRole('link', { name: featureName, exact: true }), '[admin] Seeded review has no feature detail link.').toBeVisible();
  }
}
