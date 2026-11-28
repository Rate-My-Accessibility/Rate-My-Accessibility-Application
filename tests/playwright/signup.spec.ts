import { test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { SignUpPage } from '../page-objects/SignUpPage';
import { HomePage } from '../page-objects/HomePage';
import { getEmailCode, clearTestEmail } from '../helpers/emailHelper';
import { testPassword } from '../fixtures/accounts';

test('User can register with a verified UH email', async ({ page }) => {
  const email = `playwright-${randomUUID()}@hawaii.edu`;
  const signup = new SignUpPage(page);
  try {
    await signup.goto();
    await signup.fillForm(email, testPassword);
    await signup.requestCode();
    const code = await getEmailCode(email);
    await signup.verifyCode(code === '000000' ? '000001' : '000000');
    await signup.expectIncorrectCode();
    await signup.verifyCode(code);
    await signup.expectSuccessfulSignup();
  } finally { await clearTestEmail(email); }
});
test('Home sign-up link works and Reset clears the form', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.openSignUp();
  const signup = new SignUpPage(page);
  await signup.isDisplayed();
  await signup.fillForm('playwright-form@hawaii.edu', testPassword);
  await signup.resetForm();
  await signup.expectEmptyForm();
});
