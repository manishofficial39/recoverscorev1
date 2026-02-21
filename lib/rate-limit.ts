/**
 * IP-based rate limiting
 * Uses rate_limits table in Supabase
 * 5 requests per IP per hour for executive assessment starts
 */

import { createServiceRoleClient } from './supabase';

const LIMITS: Record<string, { max: number; windowMinutes: number }> = {
  executive_start: { max: 5, windowMinutes: 60 },
  code_validate: { max: 20, windowMinutes: 60 },
};

export async function checkRateLimit(
  ip: string,
  action: string
): Promise<{ allowed: boolean; remaining: number }> {
  const limit = LIMITS[action];
  if (!limit) return { allowed: true, remaining: 999 };

  try {
    const supabase = await createServiceRoleClient();
    const windowStart = new Date(Date.now() - limit.windowMinutes * 60 * 1000).toISOString();

    // Count recent requests
    const { count } = await supabase
      .from('rate_limits')
      .select('*', { count: 'exact', head: true })
      .eq('ip_address', ip)
      .eq('action', action)
      .gte('created_at', windowStart);

    const current = count || 0;
    const remaining = Math.max(0, limit.max - current);

    if (current >= limit.max) {
      return { allowed: false, remaining: 0 };
    }

    // Record this request
    await supabase.from('rate_limits').insert({
      ip_address: ip,
      action,
    });

    return { allowed: true, remaining: remaining - 1 };
  } catch (err) {
    console.error('[RateLimit] Error:', err);
    // Fail open
    return { allowed: true, remaining: 999 };
  }
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}
