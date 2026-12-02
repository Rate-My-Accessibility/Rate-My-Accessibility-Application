import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // adjust to your existing client import

// Prevents Next from running this at build time or caching the result
export const dynamic = 'force-dynamic';

const EMAIL = 'mmori6@hawaii.com'; // the account you want to promote

export async function GET() {
  try {
    const user = await prisma.user.update({
      where: { email: EMAIL },
      data: { role: 'ADMIN' },
      select: { email: true, role: true },
    });
    return NextResponse.json(user);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}