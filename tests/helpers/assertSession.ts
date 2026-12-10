import { expect, type Page } from '@playwright/test';

export async function expectSession(page: Page, email: string, role?: 'USER' | 'ADMIN') {
  await expect.poll(async () => {
    const response = await page.request.get('/api/auth/session');
    if (!response.ok()) return `HTTP ${response.status()}`;
    const session = await response.json();
    return role ? `${session?.user?.email ?? 'no user'}:${session?.user?.role ?? 'no role'}` : session?.user?.email ?? 'no user';
  }, { message: `[authentication] Expected verified session for ${email}${role ? ` (${role})` : ''}. Check test account seed, credentials, JWT and Auth.js configuration.` }).toBe(role ? `${email}:${role}` : email);
}
