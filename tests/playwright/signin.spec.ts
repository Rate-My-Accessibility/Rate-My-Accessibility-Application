import { test, expect } from '@playwright/test';
import { SignInPage } from '../page-objects/SignInPage';
import { SignOutPage } from '../page-objects/SignOutPage';
import { HomePage } from '../page-objects/HomePage';
import { userEmail, testPassword } from '../fixtures/accounts';

test('Home page sign-in link works and valid credentials sign in', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.expectDisplayed();
  await home.openSignIn();
  const signin = new SignInPage(page);
  await signin.isDisplayed();
  await signin.signIn(userEmail, testPassword);
  await signin.expectSuccessfulSignIn();
});
test('Invalid password is rejected', async ({ page }) => {
  const signin = new SignInPage(page);
  await signin.goto();
  await signin.signIn(userEmail, 'IncorrectPassword123!');
  await signin.expectFailedSignIn();
});
test('User can sign out', async ({ page }) => {
  const signin = new SignInPage(page);
  await signin.goto();
  await signin.signIn(userEmail, testPassword);
  await signin.expectSuccessfulSignIn();
  const signout = new SignOutPage(page);
  await expect(page.locator('#login-dropdown'), '[sign-out] Authenticated account menu did not render.').toBeVisible();
  await page.locator('#login-dropdown').click();
  await page.getByRole('link', { name: 'Sign Out', exact: true }).click();
  await expect(page, '[sign-out] Navbar sign-out link should reach the custom confirmation page.').toHaveURL(url => url.pathname === '/auth/signout');
  await signout.signOut();
  await signout.expectSignedOut();
});

test('Sign-in honors the protected suggestion page callback', async ({ page }) => {
  await page.goto('/suggest');
  await expect(page, '[callback] Guest suggestion route must preserve callbackUrl.').toHaveURL(url => url.pathname === '/auth/signin' && url.searchParams.get('callbackUrl') === '/suggest');
  const signin = new SignInPage(page);
  await signin.signIn(userEmail, testPassword);
  await signin.expectSuccessfulSignIn('/suggest');
  await expect(page.getByRole('heading', { name: 'Suggest a Feature', exact: true }), '[callback] Signed-in user did not reach the suggestion form.').toBeVisible();
});
