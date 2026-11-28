function isLocalTestDatabase(value: string | undefined): boolean {
  try {
    const db = new URL(value ?? '');
    return ['postgresql:', 'postgres:'].includes(db.protocol) &&
      ['localhost', '127.0.0.1'].includes(db.hostname) &&
      db.pathname === '/playwright_test' && !db.search && !db.hash;
  } catch { return false; }
}
export function isIsolatedTestEnvironment(): boolean {
  const direct = process.env.DATABASE_URL;
  return process.env.EMAIL_DELIVERY_MODE === 'mock' &&
    process.env.PLAYWRIGHT_E2E === '1' && !process.env.VERCEL && !process.env.VERCEL_ENV &&
    isLocalTestDatabase(direct) && process.env.DATABASE_URL_POOLED === direct &&
    (process.env.EMAIL_TEST_OUTBOX ?? '.test-emails') === '.test-emails';
}
export function requireIsolatedTestEnvironment(): void {
  if (!isIsolatedTestEnvironment()) {
    throw new Error('E2E requires mock mode and identical local playwright_test DATABASE_URL and DATABASE_URL_POOLED. Refusing to proceed.');
  }
}
