import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient, createServiceRoleClient } from '@/lib/supabase';
import { generateAccessCode } from '@/lib/assessment-id';

const EXPIRY_HOURS: Record<string, number> = {
  workshop_60: 48,
  full_115: 72,
};

/**
 * GET /api/admin/codes — List all access codes
 */
export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Verify admin role
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'company_admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const serviceClient = await createServiceRoleClient();
    const { data: codes } = await serviceClient
      .from('access_codes')
      .select('*')
      .order('created_at', { ascending: false });

    // Compute status for each code
    const enriched = (codes || []).map((c) => ({
      ...c,
      status: computeStatus(c),
    }));

    return NextResponse.json({ codes: enriched });
  } catch (err) {
    console.error('[AdminCodes] GET error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

/**
 * POST /api/admin/codes — Generate a new access code
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'company_admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const { assessment_type, company_label, partner_name, max_participants, notes } = body;

    if (!assessment_type || !company_label) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!EXPIRY_HOURS[assessment_type]) {
      return NextResponse.json({ error: 'Invalid assessment type' }, { status: 400 });
    }

    const code = generateAccessCode();
    const expiresAt = new Date(
      Date.now() + EXPIRY_HOURS[assessment_type] * 60 * 60 * 1000
    ).toISOString();

    const serviceClient = await createServiceRoleClient();
    const { data, error } = await serviceClient
      .from('access_codes')
      .insert({
        code,
        assessment_type,
        company_label: company_label.trim(),
        partner_name: partner_name?.trim() || null,
        max_participants: max_participants || (assessment_type === 'workshop_60' ? 30 : 5),
        expires_at: expiresAt,
        created_by: user.id,
        notes: notes?.trim() || null,
      })
      .select('*')
      .single();

    if (error) {
      // Code collision (extremely rare) — retry once
      if (error.code === '23505') {
        const retryCode = generateAccessCode();
        const { data: retryData, error: retryErr } = await serviceClient
          .from('access_codes')
          .insert({
            code: retryCode,
            assessment_type,
            company_label: company_label.trim(),
            partner_name: partner_name?.trim() || null,
            max_participants: max_participants || (assessment_type === 'workshop_60' ? 30 : 5),
            expires_at: expiresAt,
            created_by: user.id,
            notes: notes?.trim() || null,
          })
          .select('*')
          .single();

        if (retryErr) throw retryErr;
        return NextResponse.json({ code: { ...retryData, status: 'active' } });
      }
      throw error;
    }

    return NextResponse.json({ code: { ...data, status: 'active' } });
  } catch (err) {
    console.error('[AdminCodes] POST error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/codes — Revoke a code
 */
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'company_admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const { code_id, action } = body;

    if (!code_id || action !== 'revoke') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const serviceClient = await createServiceRoleClient();
    const { error } = await serviceClient
      .from('access_codes')
      .update({ revoked_at: new Date().toISOString() })
      .eq('id', code_id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[AdminCodes] PATCH error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

function computeStatus(code: any): string {
  if (code.revoked_at) return 'revoked';
  if (new Date() >= new Date(code.expires_at)) return 'expired';
  if (code.activated_count >= code.max_participants) return 'exhausted';
  return 'active';
}
