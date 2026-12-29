import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const res = await query<{ now: string }>('SELECT NOW()::text AS now');
    return NextResponse.json({ ok: true, database: 'postgresql', time: res.rows[0]?.now });
  } catch (error) {
    console.error('Health check failed:', error);
    return NextResponse.json(
      { ok: false, error: 'Database unreachable' },
      { status: 500 }
    );
  }
}
