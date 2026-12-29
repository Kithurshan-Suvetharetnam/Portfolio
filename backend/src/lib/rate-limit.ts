import { createHash, createHmac } from 'node:crypto';
import { query } from './db';

export function getClientIp(request: Request): string {
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  const forwarded = request.headers.get('x-forwarded-for') ?? '';
  const first = forwarded.split(',')[0]?.trim();
  return first || 'unknown';
}

export function hashIp(scope: string, ip: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const digest = secret
    ? createHmac('sha256', secret).update(`${scope}:${ip}`).digest('hex')
    : createHash('sha256').update(`${scope}:${ip}`).digest('hex');
  return `${scope}:${digest}`;
}

export async function checkRateLimit(
  request: Request,
  scope: string,
  maxRequests: number,
  windowMs: number
): Promise<{ limited: boolean; retryAfterSeconds: number }> {
  const ip = getClientIp(request);
  const key = hashIp(scope, ip);

  const res = await query<{ count: number; reset_at: Date }>(
    `INSERT INTO rate_limits (key, count, reset_at)
     VALUES ($1, 1, NOW() + ($2 * INTERVAL '1 millisecond'))
     ON CONFLICT (key) DO UPDATE SET
       count = CASE
         WHEN rate_limits.reset_at <= NOW() THEN 1
         ELSE rate_limits.count + 1
       END,
       reset_at = CASE
         WHEN rate_limits.reset_at <= NOW() THEN NOW() + ($2 * INTERVAL '1 millisecond')
         ELSE rate_limits.reset_at
       END
     RETURNING count, reset_at`,
    [key, windowMs]
  );

  // Periodically prune expired rows so the table stays small
  if (Math.random() < 0.05) {
    query('DELETE FROM rate_limits WHERE reset_at <= NOW()').catch(() => undefined);
  }

  const row = res.rows[0];
  const count = Number(row?.count ?? 1);
  const resetAtMs = row?.reset_at ? new Date(row.reset_at).getTime() : Date.now() + windowMs;
  const retryAfterSeconds = Math.max(1, Math.ceil((resetAtMs - Date.now()) / 1000));

  return {
    limited: count > maxRequests,
    retryAfterSeconds,
  };
}
