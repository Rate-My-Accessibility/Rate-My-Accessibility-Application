import { test } from '@playwright/test';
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
  await signout.goto();
  await signout.signOut();
  await signout.expectSignedOut();
});
