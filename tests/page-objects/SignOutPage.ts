import { expect, type Page } from '@playwright/test';

export class SignOutPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/auth/signout');
  }

  async signOut() {
    await expect(this.page, '[sign-out] Custom confirmation page was not reached.')
      .toHaveURL(url => url.pathname === '/auth/signout');

    // Wait for SessionProvider to finish loading on the confirmation page.
    const menu = this.page.locator('#login-dropdown');
    await expect(menu, '[sign-out] Account menu did not render on the confirmation page.')
      .toBeVisible();
    await expect(menu, '[sign-out] Confirmation page does not show an authenticated account.')
      .not.toHaveText(/^\s*Login\s*$/);

    const button = this.page.locator('#signout-page').getByRole('button', {
      name: 'Sign Out', exact: true,
    });
    await expect(button, '[sign-out] Confirmation button is missing or disabled.').toBeEnabled();

    const [response] = await Promise.all([
      this.page.waitForResponse(res => (
        new URL(res.url()).pathname === '/api/auth/signout' &&
        res.request().method() === 'POST'
      ), { timeout: 10000 }),
      button.click(),
    ]).catch((error: unknown) => {
      throw new Error('[sign-out] Could not click confirmation and observe POST /api/auth/signout. Check the button handler and Auth.js request.', { cause: error });
    });

    expect(response.ok(), `[sign-out] POST /api/auth/signout returned HTTP ${response.status()}. Check Auth.js configuration and CSRF handling.`).toBe(true);
  }

  async expectSignedOut() {
    await expect(this.page, '[sign-out] Expected return to the public landing page.')
      .toHaveURL(url => url.pathname === '/');

    try {
      // Allow the newly loaded page's SessionProvider to settle before polling.
      await expect(this.page.locator('#login-dropdown'), '[sign-out] Public Login menu did not return. The browser may still have an authenticated session.')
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
      // Never log cookie values, session tokens, CSRF tokens or credentials.
      const cookies = await this.page.context().cookies(this.page.url());
      const sessionCookieNames = cookies
        .filter(cookie => /(?:authjs|next-auth)\.session-token(?:\.\d+)?$/.test(cookie.name))
        .map(cookie => cookie.name);
      console.error('[sign-out] Diagnostics:', {
        currentPath: new URL(this.page.url()).pathname,
        sessionCookieNames,
      });
      throw error;
    }
  }
}
