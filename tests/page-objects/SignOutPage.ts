import { expect, type Page, type Response } from '@playwright/test';

export class SignOutPage {
  private signOutStatuses: number[] = [];

  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/auth/signout');
  }

  async signOut() {
    await expect(this.page, '[sign-out] Custom confirmation page was not reached.')
      .toHaveURL(url => url.pathname === '/auth/signout');
    const menu = this.page.locator('#login-dropdown');
    await expect(menu, '[sign-out] Account menu did not render on the confirmation page.').toBeVisible();
    await expect(menu, '[sign-out] Confirmation page does not show an authenticated account.')
      .not.toHaveText(/^\s*Login\s*$/);
    await expect(this.page.getByRole('heading', { name: 'Do you want to sign out?', exact: true }),
      '[sign-out] Sign-out confirmation heading is missing.').toBeVisible();

    // Use the same accessible button selector as the passing availability test.
    // Do not depend on a CSS ID that may have been removed from the page.
    const button = this.page.getByRole('button', { name: 'Sign Out', exact: true });
    await expect(button, '[sign-out] Expected exactly one Sign Out confirmation button.').toHaveCount(1);
    await expect(button, '[sign-out] Confirmation button is not visible.').toBeVisible();
    await expect(button, '[sign-out] Confirmation button is disabled.').toBeEnabled();

    this.signOutStatuses = [];
    const observeResponse = (response: Response) => {
      if (new URL(response.url()).pathname === '/api/auth/signout' &&
          response.request().method() === 'POST') {
        this.signOutStatuses.push(response.status());
      }
    };
    this.page.on('response', observeResponse);
    try {
      await button.click();
      // The user-visible outcome is required; an implementation-specific POST
      // is recorded for diagnostics rather than imposed as a separate contract.
      await expect(this.page, '[sign-out] Confirmation did not return to the public landing page.')
        .toHaveURL(url => url.pathname === '/');
    } catch (error) {
      console.error('[sign-out] Confirmation diagnostics:', {
        currentPath: new URL(this.page.url()).pathname,
        signOutPostStatuses: this.signOutStatuses,
      });
      throw error;
    } finally {
      this.page.off('response', observeResponse);
    }
  }

  async expectSignedOut() {
    await expect(this.page, '[sign-out] Expected return to the public landing page.')
      .toHaveURL(url => url.pathname === '/');
    try {
      await expect(this.page.locator('#login-dropdown'),
        '[sign-out] Public Login menu did not return. The browser may still have an authenticated session.')
        .toHaveText(/^\s*Login\s*$/);
      await expect.poll(async () => {
        const response = await this.page.request.get('/api/auth/session', {
          headers: { 'Cache-Control': 'no-cache' },
          maxRedirects: 0,
        });
        try {
          if (!response.ok()) return `HTTP ${response.status()}`;
          const session = await response.json();
          if (session === null) return 'signed out';
          if (typeof session !== 'object' || Array.isArray(session)) return 'unexpected session response';
          if (session.user) return 'authenticated user still present';
          return Object.keys(session).length === 0 ? 'signed out' : 'unexpected session response';
        } catch {
          return 'invalid session JSON';
        } finally {
          await response.dispose();
        }
      }, { message: '[sign-out] Session endpoint should return no authenticated user after confirmation.' }).toBe('signed out');
    } catch (error) {
      const cookies = await this.page.context().cookies(this.page.url());
      console.error('[sign-out] Diagnostics:', {
        currentPath: new URL(this.page.url()).pathname,
        signOutPostStatuses: this.signOutStatuses,
        sessionCookieNames: cookies
          .filter(cookie => /(?:authjs|next-auth)\.session-token(?:\.\d+)?$/.test(cookie.name))
          .map(cookie => cookie.name),
      });
      throw error;
    }
  }
}
