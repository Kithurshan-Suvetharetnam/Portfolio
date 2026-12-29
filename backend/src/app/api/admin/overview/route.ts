import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { getContactMessages, getPortfolioSnapshot } from '@/lib/portfolio-repo';

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const [portfolio, messages] = await Promise.all([
      getPortfolioSnapshot(true),
      getContactMessages(),
    ]);

    return NextResponse.json({
      user: auth.session,
      ...portfolio,
      messages,
    });
  } catch (error) {
    console.error('Admin overview failed:', error);
    return NextResponse.json(
      { error: 'Failed to load admin overview.' },
      { status: 500 }
    );
  }
}
