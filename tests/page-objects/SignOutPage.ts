import { expect, type Page } from '@playwright/test';
export class SignOutPage {
  constructor(private readonly page: Page) {}
  async goto() { await this.page.goto('/auth/signout'); }
  async signOut() { await this.page.getByRole('button', { name: 'Sign Out', exact: true }).click(); }
  async expectSignedOut() {
    await expect(this.page, '[sign-out] Expected return to the public landing page.').toHaveURL(url => url.pathname === '/');
    await expect.poll(async () => {
      const response = await this.page.request.get('/api/auth/session');
      const session = await response.json();
      return Boolean(session?.user);
    }, { message: '[sign-out] Auth.js session still contains a user after confirmation.' }).toBe(false);
  }
}
