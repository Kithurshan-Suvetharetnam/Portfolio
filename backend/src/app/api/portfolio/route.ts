import { NextResponse } from 'next/server';
import { getPortfolioSnapshot } from '@/lib/portfolio-repo';

export async function GET() {
  try {
    const data = await getPortfolioSnapshot(false);
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Portfolio load failed:', error);
    return NextResponse.json(
      { error: 'Failed to load portfolio' },
      { status: 500 }
    );
  }
}
