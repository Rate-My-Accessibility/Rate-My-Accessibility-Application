import 'server-only';
import { Resend } from 'resend';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { ReactNode } from 'react';
import { requireIsolatedTestEnvironment } from './testEnvironment';

type EmailPurpose = 'verification' | 'password-reset' | 'password-changed';
interface AppEmail {
  to: string;
  subject: string;
  text: string;
  react?: ReactNode;
}
interface TestCapture {
  purpose: EmailPurpose;
  value?: string;
}

export async function sendAppEmail(email: AppEmail, capture: TestCapture): Promise<void> {
  if (process.env.EMAIL_DELIVERY_MODE === 'mock') {
    requireIsolatedTestEnvironment();
    if (!/^playwright-[a-z0-9-]+@hawaii\.edu$/i.test(email.to)) {
      throw new Error('Mock delivery requires a synthetic Playwright address.');
    }
    const directory = path.resolve(process.env.EMAIL_TEST_OUTBOX ?? '.test-emails');
    await mkdir(directory, { recursive: true, mode: 0o700 });
    const key = createHash('sha256')
      .update(`${email.to.trim().toLowerCase()}:${capture.purpose}`).digest('hex');
    const target = path.join(directory, `${key}.json`);
    const temporary = `${target}.${randomUUID()}.tmp`;
    await writeFile(temporary, JSON.stringify({
      to: email.to, purpose: capture.purpose, value: capture.value,
      createdAt: new Date().toISOString(),
    }), { mode: 0o600 });
    await rename(temporary, target);
    return;
  }
  if (process.env.EMAIL_DELIVERY_MODE && process.env.EMAIL_DELIVERY_MODE !== 'resend') {
    throw new Error('Unknown email delivery mode.');
  }
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!apiKey || !from) throw new Error('Resend is not configured.');
  const { error } = await new Resend(apiKey).emails.send({ from, ...email });
  if (error) throw new Error('Email delivery failed.');
}
