/**
 * Cloudflare Turnstile verification
 * Server-side token validation
 *
 * Setup:
 * 1. Create site at https://dash.cloudflare.com → Turnstile
 * 2. Add TURNSTILE_SECRET_KEY to env
 * 3. Add NEXT_PUBLIC_TURNSTILE_SITE_KEY to env
 * 4. Widget renders client-side via <TurnstileWidget /> component
 */

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function verifyTurnstile(token: string, ip?: string): Promise<{
  success: boolean;
  error?: string;
}> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;

  // If no secret key configured, skip verification (dev mode)
  if (!secretKey) {
    console.warn('[Turnstile] No secret key configured — skipping verification');
    return { success: true };
  }

  try {
    const body: Record<string, string> = {
      secret: secretKey,
      response: token,
    };
    if (ip) body.remoteip = ip;

    const res = await fetch(VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (data.success) {
      return { success: true };
    }

    return {
      success: false,
      error: data['error-codes']?.join(', ') || 'Verification failed',
    };
  } catch (err) {
    console.error('[Turnstile] Verification error:', err);
    // Fail open in case of network issues — rate limit is backup
    return { success: true };
  }
}
