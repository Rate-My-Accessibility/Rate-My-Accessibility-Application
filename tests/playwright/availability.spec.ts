import { test, expect, type Page } from '@playwright/test';
import { AvailabilityPage } from '../page-objects/AvailabilityPage';
import { SignInPage } from '../page-objects/SignInPage';
import { ResetPasswordPage } from '../page-objects/ResetPasswordPage';
import { adminEmail, userEmail, testPassword } from '../fixtures/accounts';
import { featureName, seededReviewText, seededSuggestionName } from '../fixtures/content';
import { discoverAppPages } from '../helpers/discoverAppPages';
import { expectSession } from '../helpers/assertSession';

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/([a-z]\.)?tile\.openstreetmap\.org\//, route => route.abort());
  await page.route('https://unpkg.com/**', route => route.abort());
});

const publicPages = [
  ['/', 'Rate My Accessibility'],
  ['/about', 'About Us'],
  ['/contact', 'Contact Us'],
  ['/home', 'Rate My Accessibility'],
  ['/list', 'Access Features'],
  ['/listFeature', 'Access Features'],
  ['/map', 'Campus Map'],
  ['/not-authorized', 'Not Authorized'],
  ['/auth/signin', 'Sign In'],
  ['/auth/signup', 'Sign Up'],
  ['/auth/forgot-password', 'Forgot Password?'],
  ['/auth/reset-password', 'Reset Password'],
  ['/auth/signout', 'Do you want to sign out?'],
] as const;
const userPages = [
  ['/listUserReview', 'Your Reviews'],
  ['/suggest', 'Suggest a Feature'],
  ['/auth/change-password', 'Change Password'],
] as const;
const adminPages = [
  ['/admin', 'All Reviews'],
  ['/viewSuggest', 'List Stuff Admin'],
] as const;

async function login(page: Page, role: 'USER' | 'ADMIN') {
  const email = role === 'ADMIN' ? adminEmail : userEmail;
  const signin = new SignInPage(page);
  await signin.goto();
  await signin.signIn(email, testPassword);
  await signin.expectSuccessfulSignIn();
  await expectSession(page, email, role);
}

for (const [route, heading] of publicPages) {
  test(`Public page ${route} loads`, async ({ page }) => {
    const availability = new AvailabilityPage(page);
    await availability.checkPage(route, heading);
    if (route === '/list' || route === '/listFeature') {
      await availability.visible(page.getByRole('link', { name: featureName, exact: true }), 'seeded feature link');
    }
    if (route === '/listFeature') await availability.visible(page.locator('#building-filter'), 'building filter');
    if (route === '/map') {
      await availability.visible(page.locator('.leaflet-container'), 'initialized Leaflet map (not external map tiles)');
      await availability.visible(page.getByRole('searchbox', { name: 'Search campus' }), 'campus search');
    }
    if (route === '/') await availability.visible(page.locator('#sign-in-button'), 'sign-in link');
    if (route === '/home') await availability.visible(page.getByText('Welcome to the Rating Page', { exact: true }), 'legacy home content');
    if (route === '/contact') await availability.visible(page.getByRole('link', { name: 'here', exact: true }), 'feedback link');
    if (route === '/auth/signin') await availability.visible(page.locator('#signin-email'), 'sign-in email field');
    if (route === '/auth/signup') await availability.visible(page.locator('#signup-email'), 'sign-up email field');
    if (route === '/auth/forgot-password') await availability.visible(page.locator('#reset-email'), 'reset email field');
    if (route === '/auth/reset-password') await new ResetPasswordPage(page).expectMissingLink();
    if (route === '/auth/signout') await availability.visible(page.getByRole('button', { name: 'Sign Out', exact: true }), 'sign-out confirmation button');
  });
}

for (const [route, heading] of userPages) {
  test(`User page ${route} loads`, async ({ page }) => {
    await test.step(`Authenticate as regular user before visiting ${route}`, () => login(page, 'USER'));
    const availability = new AvailabilityPage(page);
    await availability.checkPage(route, heading);
    if (route === '/listUserReview') await availability.visible(page.getByText(seededReviewText, { exact: true }), 'seeded user review');
    if (route === '/suggest') {
      await availability.visible(page.locator('input[name="name"]'), 'suggestion name field');
      await availability.visible(page.locator('.leaflet-container'), 'suggestion location picker');
    }
    if (route === '/auth/change-password') await availability.visible(page.locator('#change-old-password'), 'current password field');
  });
}

for (const [route, heading] of adminPages) {
  test(`Administrator page ${route} loads`, async ({ page }) => {
    await test.step(`Authenticate as administrator before visiting ${route}`, () => login(page, 'ADMIN'));
    const availability = new AvailabilityPage(page);
    await availability.checkPage(route, heading);
    if (route === '/admin') await availability.visible(page.getByText(seededReviewText, { exact: true }), 'seeded review');
    if (route === '/viewSuggest') await availability.visible(page.getByRole('cell', { name: seededSuggestionName, exact: true }), 'seeded suggestion row');
  });
}

test('Public feature detail /feature/[id] loads from Browse Features', async ({ page }) => {
  const availability = new AvailabilityPage(page);
  await availability.checkPage('/listFeature', 'Access Features');
  const link = page.getByRole('link', { name: featureName, exact: true });
  await availability.visible(link, 'seeded feature detail link');
  await expect(link, '[feature detail] Seeded feature must link to a numeric feature ID.').toHaveAttribute('href', /^\/feature\/\d+$/);
  const href = await link.getAttribute('href');
  if (!href) throw new Error('[feature detail] Missing href on seeded feature link.');
  await availability.checkPage(href, featureName);
  await availability.visible(page.getByRole('heading', { name: /^Reviews \(\d+\)$/ }), 'review section');
  await availability.visible(page.getByText(seededReviewText, { exact: true }), 'seeded review content');
});

test('Every App Router page has an availability test', () => {
  const covered = [...publicPages, ...userPages, ...adminPages].map(([route]) => route as string).concat('/feature/[id]').sort();
  const actual = discoverAppPages();
  const missing = actual.filter(route => !covered.includes(route));
  const stale = covered.filter(route => !actual.includes(route));
  expect({ missing, stale }, '[route audit] Update availability.spec.ts when adding, moving or deleting pages. Dynamic routes require a real seeded URL.').toEqual({ missing: [], stale: [] });
});

for (const route of ['/suggest', '/listUserReview', '/admin', '/viewSuggest']) {
  test(`Guest visiting ${route} is redirected to sign-in with callback`, async ({ page }) => {
    await page.goto(route);
    await expect(page, `[access ${route}] Guest should be redirected to /auth/signin with the original route as callbackUrl.`).toHaveURL(url => url.pathname === '/auth/signin' && url.searchParams.get('callbackUrl') === route);
  });
}
for (const route of ['/admin', '/viewSuggest']) {
  test(`Regular user cannot access ${route}`, async ({ page }) => {
    await login(page, 'USER');
    await page.goto(route);
    await expect(page, `[access ${route}] Regular users must be redirected to /not-authorized.`).toHaveURL(url => url.pathname === '/not-authorized');
    await expect(page.getByRole('heading', { name: 'Not Authorized', exact: true }), `[access ${route}] Denial page did not render.`).toBeVisible();
  });
}
