import { NextResponse } from 'next/server';
import { ensureSchema, query } from '@/lib/db';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

const ipSubmissions = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipSubmissions.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (recent.length >= RATE_LIMIT_MAX) {
    ipSubmissions.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipSubmissions.set(ip, recent);
  return false;
}

async function sendNotificationEmail(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const resendKey = process.env.RESEND_API_KEY;
  const toEmail =
    process.env.CONTACT_NOTIFY_EMAIL || process.env.ADMIN_EMAIL;
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>';

  if (!resendKey || !toEmail) {
    return;
  }

  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: payload.email,
        subject: `[Portfolio] ${payload.subject}`,
        text: `New message from ${payload.name} (${payload.email}):\n\n${payload.message}`,
      }),
    });
  } catch (err) {
    console.error('Contact email notification failed:', err);
  }
}

export async function POST(request: Request) {
  try {
    const forwardedFor = request.headers.get('x-forwarded-for') ?? '';
    const clientIp = forwardedFor.split(',')[0]?.trim() || 'unknown';

    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: 'Too many messages sent recently. Please try again in a few minutes.' },
        { status: 429 }
      );
    }

    const body = (await request.json()) as {
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
      website?: string;
    };

    // Honeypot check: silently succeed for bots without storing or notifying
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const name = body.name?.trim() ?? '';
    const email = body.email?.trim() ?? '';
    const subject = (body.subject?.trim() || 'Portfolio Inquiry').slice(0, 200);
    const message = body.message?.trim() ?? '';

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json(
        { error: 'Name must be between 2 and 120 characters.' },
        { status: 400 }
      );
    }

    if (!EMAIL_RE.test(email) || email.length > 255) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    if (message.length < 10 || message.length > 4000) {
      return NextResponse.json(
        { error: 'Message must be between 10 and 4000 characters.' },
        { status: 400 }
      );
    }

    await ensureSchema();

    const res = await query<{ id: number; created_at: Date }>(
      `INSERT INTO contact_messages (sender_name, sender_email, subject, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id, created_at`,
      [name, email, subject, message]
    );

    await sendNotificationEmail({ name, email, subject, message });

    return NextResponse.json(
      {
        ok: true,
        id: Number(res.rows[0]?.id),
        createdAt: res.rows[0]?.created_at.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to send message.' },
      { status: 500 }
    );
  }
}
