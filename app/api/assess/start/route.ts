import { NextRequest, NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase';
import { generateAssessmentId } from '@/lib/assessment-id';
import { verifyTurnstile } from '@/lib/turnstile';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

interface StartPayload {
  assessment_type: 'executive' | 'workshop_60' | 'full_115';
  full_name: string;
  email: string;
  company_name: string;
  industry?: string;
  employee_count?: string;
  partner_name?: string;
  access_code_id?: string; // Required for workshop/full
  turnstile_token?: string; // Required for executive
  honeypot?: string; // Should be empty
}

/**
 * POST /api/assess/start
 * Creates a participant record + assessment, returns assessment ID
 */
export async function POST(request: NextRequest) {
  try {
    const body: StartPayload = await request.json();
    const ip = getClientIp(request);

    // Honeypot check
    if (body.honeypot) {
      // Bot detected — return fake success
      return NextResponse.json({
        assessment_id: 'RS-X-00000000-FAKE',
        participant_id: '00000000-0000-0000-0000-000000000000',
      });
    }

    // Validate required fields
    if (!body.full_name || !body.email || !body.company_name || !body.assessment_type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const validTypes = ['executive', 'workshop_60', 'full_115'];
    if (!validTypes.includes(body.assessment_type)) {
      return NextResponse.json({ error: 'Invalid assessment type' }, { status: 400 });
    }

    // Type-specific validation
    if (body.assessment_type === 'executive') {
      // Turnstile verification
      if (body.turnstile_token) {
        const turnstile = await verifyTurnstile(body.turnstile_token, ip);
        if (!turnstile.success) {
          return NextResponse.json({ error: 'Security verification failed' }, { status: 403 });
        }
      }

      // Rate limit for executive
      const { allowed } = await checkRateLimit(ip, 'executive_start');
      if (!allowed) {
        return NextResponse.json({
          error: 'Too many assessments started. Please try again later.',
        }, { status: 429 });
      }
    } else {
      // Workshop/Full require access code
      if (!body.access_code_id) {
        return NextResponse.json({ error: 'Access code required' }, { status: 400 });
      }
    }

    const supabase = await createServiceRoleClient();

    // For coded assessments, validate and increment usage
    let codeExpiresAt: string | null = null;
    if (body.access_code_id) {
      // Re-validate code (in case it expired between validate and start)
      const { data: codeData } = await supabase
        .from('access_codes')
        .select('*')
        .eq('id', body.access_code_id)
        .single();

      if (!codeData) {
        return NextResponse.json({ error: 'Invalid access code' }, { status: 400 });
      }

      if (codeData.revoked_at) {
        return NextResponse.json({ error: 'Access code has been revoked' }, { status: 400 });
      }

      if (new Date() >= new Date(codeData.expires_at)) {
        return NextResponse.json({ error: 'Access code has expired' }, { status: 400 });
      }

      if (codeData.activated_count >= codeData.max_participants) {
        return NextResponse.json({ error: 'Access code has reached participant limit' }, { status: 400 });
      }

      // Increment activated_count
      await supabase
        .from('access_codes')
        .update({ activated_count: codeData.activated_count + 1 })
        .eq('id', codeData.id);

      codeExpiresAt = codeData.expires_at;
    }

    // Create participant
    const { data: participant, error: pErr } = await supabase
      .from('participants')
      .insert({
        email: body.email.toLowerCase().trim(),
        full_name: body.full_name.trim(),
        company_name: body.company_name.trim(),
        industry: body.industry || null,
        employee_count: body.employee_count || null,
        partner_name: body.partner_name?.trim() || null,
        access_code_id: body.access_code_id || null,
        ip_address: ip,
      })
      .select('id')
      .single();

    if (pErr || !participant) {
      console.error('[StartAssess] Participant insert error:', pErr);
      return NextResponse.json({ error: 'Failed to create participant' }, { status: 500 });
    }

    // Generate display ID
    const displayId = generateAssessmentId(body.assessment_type);

    // Create assessment
    const { data: assessment, error: aErr } = await supabase
      .from('assessments')
      .insert({
        assessment_type: body.assessment_type,
        participant_id: participant.id,
        access_code_id: body.access_code_id || null,
        assessment_display_id: displayId,
        status: 'in_progress',
        expires_at: codeExpiresAt, // NULL for executive (no expiry)
      })
      .select('id, assessment_display_id, expires_at')
      .single();

    if (aErr || !assessment) {
      console.error('[StartAssess] Assessment insert error:', aErr);
      return NextResponse.json({ error: 'Failed to create assessment' }, { status: 500 });
    }

    return NextResponse.json({
      assessment_id: assessment.id,
      display_id: assessment.assessment_display_id,
      participant_id: participant.id,
      expires_at: assessment.expires_at,
    });
  } catch (err) {
    console.error('[StartAssess] Error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
