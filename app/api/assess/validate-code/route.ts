import { NextRequest, NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

/**
 * POST /api/assess/validate-code
 * Validates an access code and returns assessment type + metadata
 */
export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code || typeof code !== 'string' || code.length !== 6) {
      return NextResponse.json({ error: 'Invalid code format' }, { status: 400 });
    }

    // Rate limit
    const ip = getClientIp(request);
    const { allowed } = await checkRateLimit(ip, 'code_validate');
    if (!allowed) {
      return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
    }

    const supabase = await createServiceRoleClient();

    // Use the validation function
    const { data, error } = await supabase.rpc('validate_access_code', {
      input_code: code.toUpperCase(),
    });

    if (error) {
      console.error('[ValidateCode] RPC error:', error);
      return NextResponse.json({ error: 'Validation failed' }, { status: 500 });
    }

    const result = data?.[0];
    if (!result) {
      return NextResponse.json({ valid: false, reason: 'Invalid access code' });
    }

    if (!result.is_valid) {
      return NextResponse.json({ valid: false, reason: result.rejection_reason });
    }

    return NextResponse.json({
      valid: true,
      code_id: result.code_id,
      assessment_type: result.assessment_type,
      company_label: result.company_label,
      partner_name: result.partner_name,
      expires_at: result.expires_at,
    });
  } catch (err) {
    console.error('[ValidateCode] Error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
