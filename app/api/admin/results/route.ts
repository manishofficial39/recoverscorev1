import { NextResponse } from 'next/server';
import { createServerSupabaseClient, createServiceRoleClient } from '@/lib/supabase';

/**
 * GET /api/admin/results — List all assessment results
 */
export async function GET() {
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

    const serviceClient = await createServiceRoleClient();

    // Fetch assessments with participant info and latest score
    const { data: assessments } = await serviceClient
      .from('assessments')
      .select(`
        id,
        assessment_type,
        assessment_display_id,
        status,
        expires_at,
        locked_at,
        created_at,
        completed_at,
        participant_id,
        access_code_id
      `)
      .not('participant_id', 'is', null)
      .order('created_at', { ascending: false })
      .limit(200);

    if (!assessments || assessments.length === 0) {
      return NextResponse.json({ results: [] });
    }

    // Fetch participants
    const participantIds = [...new Set(assessments.map(a => a.participant_id).filter(Boolean))];
    const { data: participants } = await serviceClient
      .from('participants')
      .select('id, full_name, email, company_name, partner_name')
      .in('id', participantIds);

    const pMap = new Map((participants || []).map(p => [p.id, p]));

    // Fetch scores for completed assessments
    const assessmentIds = assessments.map(a => a.id);
    const { data: scores } = await serviceClient
      .from('scores')
      .select('assessment_id, overall_rating, overall_maturity')
      .in('assessment_id', assessmentIds);

    const sMap = new Map((scores || []).map(s => [s.assessment_id, s]));

    // Fetch code labels
    const codeIds = [...new Set(assessments.map(a => a.access_code_id).filter(Boolean))];
    const codeMap = new Map<string, string>();
    if (codeIds.length > 0) {
      const { data: codes } = await serviceClient
        .from('access_codes')
        .select('id, code, company_label')
        .in('id', codeIds);
      (codes || []).forEach(c => codeMap.set(c.id, `${c.code} — ${c.company_label}`));
    }

    // Assemble results
    const results = assessments.map(a => {
      const p = pMap.get(a.participant_id);
      const s = sMap.get(a.id);
      return {
        display_id: a.assessment_display_id,
        type: a.assessment_type,
        participant_name: p?.full_name || '—',
        participant_email: p?.email || '—',
        company: p?.company_name || '—',
        partner: p?.partner_name || '—',
        code_label: a.access_code_id ? codeMap.get(a.access_code_id) || '—' : '—',
        rating: s?.overall_rating || null,
        maturity: s?.overall_maturity || null,
        status: computeAssessmentStatus(a),
        created_at: a.created_at,
        completed_at: a.completed_at,
      };
    });

    return NextResponse.json({ results });
  } catch (err) {
    console.error('[AdminResults] Error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

function computeAssessmentStatus(a: any): string {
  if (a.locked_at) return 'locked';
  if (a.status === 'completed') return 'completed';
  if (a.expires_at && new Date() >= new Date(a.expires_at)) return 'expired';
  return 'in_progress';
}
