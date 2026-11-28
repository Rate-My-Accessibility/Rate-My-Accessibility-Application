import { createHash } from 'node:crypto';
import { readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { expect } from '@playwright/test';
import { requireIsolatedTestEnvironment } from '../../src/lib/testEnvironment';

type Purpose = 'verification' | 'password-reset' | 'password-changed';
function emailPath(email: string, purpose: Purpose): string {
  requireIsolatedTestEnvironment();
  const key = createHash('sha256').update(`${email.trim().toLowerCase()}:${purpose}`).digest('hex');
  return path.resolve(process.env.EMAIL_TEST_OUTBOX ?? '.test-emails', `${key}.json`);
}
async function readValue(email: string, purpose: Purpose): Promise<string> {
  try {
    const data = JSON.parse(await readFile(emailPath(email, purpose), 'utf8'));
    return data.to.toLowerCase() === email.toLowerCase() && data.purpose === purpose &&
      typeof data.value === 'string' ? data.value : '';
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return '';
    throw error;
  }
}
export async function getEmailCode(email: string): Promise<string> {
  let code = '';
  await expect.poll(async () => {
    code = await readValue(email, 'verification');
    return /^\d{6}$/.test(code);
  }, { timeout: 15000, message: 'Expected a verification email in the test outbox' }).toBe(true);
  return code;
}
export async function getPasswordResetLink(email: string): Promise<string> {
  let link = '';
  await expect.poll(async () => {
    link = await readValue(email, 'password-reset');
    return Boolean(link);
  }, { timeout: 15000, message: 'Expected a password reset email in the test outbox' }).toBe(true);
  const url = new URL(link);
  if (url.origin !== new URL(process.env.APP_URL ?? 'http://localhost:3000').origin ||
      url.pathname !== '/auth/reset-password' ||
      !/^[a-f0-9]{64}$/.test(new URLSearchParams(url.hash.slice(1)).get('token') ?? '')) {
    throw new Error('Unexpected reset URL in test outbox.');
  }
  return link;
}
export async function clearTestEmail(email: string, purpose: Purpose = 'verification'): Promise<void> {
  await rm(emailPath(email, purpose), { force: true });
}
