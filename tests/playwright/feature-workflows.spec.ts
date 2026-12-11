import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { SignInPage } from '../page-objects/SignInPage';
import { AvailabilityPage } from '../page-objects/AvailabilityPage';
import { FeatureWorkflowPage } from '../page-objects/FeatureWorkflowPage';
import { adminEmail, userEmail, testPassword } from '../fixtures/accounts';
import { featureName, featureBuilding } from '../fixtures/content';
import { createVerifiedTestUser } from '../helpers/testUsers';

// CI exercises local UI and DB state only, not third-party tile or image hosting.
test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/([a-z]\.)?tile\.openstreetmap\.org\//, route => route.abort());
  await page.route('https://unpkg.com/**', route => route.abort());
});

test('Browse Features filters by building and clears the filter', async ({ page }) => {
  await new AvailabilityPage(page).checkPage('/listFeature', 'Access Features');
  await page.locator('#building-filter').click();
  await page.getByText(featureBuilding, { exact: true }).and(page.locator('.dropdown-item')).click();
  await expect(page.getByRole('link', { name: featureName, exact: true }), '[filter] Test Building filter did not return the seeded feature.').toBeVisible();
  await expect(page.locator('#building-filter'), '[filter] Building selection was not applied.').toHaveText(featureBuilding);
  await page.getByRole('button', { name: 'Clear Filters', exact: true }).click();
  await expect(page.locator('#building-filter'), '[filter] Clear Filters did not restore all buildings.').toHaveText('All Buildings');
});

test('Campus map search and reset filters work', async ({ page }) => {
  await new AvailabilityPage(page).checkPage('/map', 'Campus Map');
  const search = page.getByRole('searchbox', { name: 'Search campus' });
  const status = page.locator('.map-filter-empty');
  await search.fill(featureName);
  await expect(status, '[map] Search should return one seeded feature.').toHaveText(/^1 of \d+ feature matches your filters$/);
  await search.fill(`no-match-${randomUUID()}`);
  await expect(status, '[map] Unmatched search should display the empty state.').toHaveText('No features match your filters');
  await page.getByRole('button', { name: 'Reset filters', exact: true }).click();
  await expect(search, '[map] Reset filters should clear search.').toHaveValue('');
  await expect(status, '[map] Reset filters should restore all features.').toHaveText(/^\d+ of \d+ features? match(?:es)? your filters$/);
});

test('User submits a suggestion and administrator can retrieve it', async ({ page, browser, baseURL }) => {
  const name = `Playwright suggestion ${randomUUID()}`;
  const signin = new SignInPage(page);
  await signin.goto();
  await signin.signIn(userEmail, testPassword);
  await signin.expectSuccessfulSignIn();
  await new FeatureWorkflowPage(page).submitSuggestion(name, 'Playwright suggestion: verify accessibility at this location.');
  const context = await browser.newContext({ baseURL });
  try {
    const adminPage = await context.newPage();
    const admin = new SignInPage(adminPage);
    await admin.goto();
    await admin.signIn(adminEmail, testPassword);
    await admin.expectSuccessfulSignIn();
    await new AvailabilityPage(adminPage).checkPage('/viewSuggest', 'List Stuff Admin');
    const row = adminPage.getByRole('row').filter({ has: adminPage.getByRole('cell', { name, exact: true }) });
    await expect(row, '[suggestion] Newly submitted suggestion is missing or duplicated in the admin table.').toHaveCount(1);
    await expect(row.getByRole('cell', { name: userEmail, exact: true }), '[suggestion] Suggestion is not attributed to the submitting user.').toBeVisible();
    await expect(row.getByRole('cell', { name: 'RAMP', exact: true }), '[suggestion] Feature type did not persist.').toBeVisible();
    await adminPage.route(/https:\/\/([a-z]\.)?tile\.openstreetmap\.org\//, route => route.abort());
    await adminPage.route('https://unpkg.com/**', route => route.abort());
    await row.getByRole('button', { name: 'View on map', exact: true }).click();
    await expect(adminPage.getByRole('dialog').locator('.leaflet-container'), '[suggestion] Admin location modal did not initialize the map.').toBeVisible();
  } finally { await context.close(); }
});

test('User adds a text review from the map and edits it on Your Reviews', async ({ page }) => {
  const email = await createVerifiedTestUser();
  const original = `Playwright original review ${randomUUID()}`;
  const edited = `Playwright edited review ${randomUUID()}`;
  const signin = new SignInPage(page);
  await signin.goto();
  await signin.signIn(email, testPassword);
  await signin.expectSuccessfulSignIn();
  const workflow = new FeatureWorkflowPage(page);
  await workflow.openSeededFeatureOnMap();
  await workflow.submitReview(original);
  await workflow.editReview(original, edited);
});
