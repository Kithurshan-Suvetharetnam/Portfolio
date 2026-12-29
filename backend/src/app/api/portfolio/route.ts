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
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load portfolio' },
      { status: 500 }
    );
  }
}
