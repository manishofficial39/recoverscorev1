import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { createServerSupabaseClient } from '@/lib/supabase';
import { MAX_AI_VERIFICATION_ROUNDS, MIN_RESOLUTION_NOTES_LENGTH } from '@/lib/constants';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

/**
 * POST /api/verify
 * Body: { remediation_id: string, resolution_notes: string }
 *
 * Verification Flow (from CORE CONTEXT):
 * 1. User marks remediation as resolved, provides resolution notes (min 50 chars)
 * 2. System sends to Claude Sonnet with prompt template
 * 3. AI returns: VERIFIED / NEEDS MORE INFO / INSUFFICIENT
 * 4. If VERIFIED → ai_verified=true, status=resolved, trigger score recalculation
 * 5. If NEEDS MORE INFO → append AI questions to ai_conversation JSONB, user responds, repeat
 * 6. Max 3 rounds (DR-019), then auto-accept
 * 7. company_admin can force-accept (handled separately)
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { remediation_id, resolution_notes, force_accept } = body;

    if (!remediation_id) {
      return NextResponse.json({ error: 'remediation_id required' }, { status: 400 });
    }

    // Load remediation with related data
    const { data: remediation, error: remError } = await supabase
      .from('remediations')
      .select('*, questions:question_id(*), responses:response_id(*)')
      .eq('id', remediation_id)
      .single();

    if (remError || !remediation) {
      return NextResponse.json({ error: 'Remediation not found' }, { status: 404 });
    }

    // ---- Force accept (company_admin only) ----
    if (force_accept) {
      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profile?.role !== 'company_admin') {
        return NextResponse.json({ error: 'Only company_admin can force-accept' }, { status: 403 });
      }

      await supabase
        .from('remediations')
        .update({
          status: 'resolved',
          ai_verified: false,
          resolution_notes: resolution_notes || remediation.resolution_notes,
          resolved_at: new Date().toISOString(),
        })
        .eq('id', remediation_id);

      // Audit log
      await supabase.from('audit_log').insert({
        company_id: remediation.company_id,
        user_id: user.id,
        action: 'remediation_force_accept',
        entity_type: 'remediation',
        entity_id: remediation_id,
        details: { reason: 'company_admin force-accept' },
      });

      return NextResponse.json({
        status: 'FORCE_ACCEPTED',
        message: 'Remediation force-accepted by admin.',
      });
    }

    // ---- Normal verification flow ----

    if (!resolution_notes || resolution_notes.length < MIN_RESOLUTION_NOTES_LENGTH) {
      return NextResponse.json({
        error: `Resolution notes must be at least ${MIN_RESOLUTION_NOTES_LENGTH} characters.`,
      }, { status: 400 });
    }

    const currentRounds = remediation.ai_verification_rounds || 0;

    // Max 3 rounds → auto-accept (DR-019)
    if (currentRounds >= MAX_AI_VERIFICATION_ROUNDS) {
      await supabase
        .from('remediations')
        .update({
          status: 'resolved',
          ai_verified: true,
          resolution_notes,
          resolved_at: new Date().toISOString(),
          ai_conversation: [
            ...(remediation.ai_conversation || []),
            { role: 'system', content: 'Auto-accepted after 3 verification rounds (DR-019).', timestamp: new Date().toISOString() },
          ],
        })
        .eq('id', remediation_id);

      return NextResponse.json({
        status: 'VERIFIED',
        message: 'Auto-accepted after maximum verification rounds.',
        auto_accepted: true,
      });
    }

    // Build conversation history for multi-round
    const conversationHistory = (remediation.ai_conversation || []) as Array<{
      role: string;
      content: string;
      timestamp: string;
    }>;

    // Build prompt — exact template from CORE CONTEXT
    const question = remediation.questions as any;
    const response = remediation.responses as any;

    const systemPrompt = `You are an expert cyber resilience assessor reviewing a remediation claim. The organization previously scored low on this assessment area. They now claim to have remediated the gap. Your job is to verify the claim is genuine and complete.

ORIGINAL QUESTION: ${question?.question_text || 'N/A'}
ORIGINAL ANSWER: ${response?.answer_raw || 'N/A'} (Score: ${response?.answer_value || 'N/A'}/5)
GAP IDENTIFIED: ${remediation.gap_description}
RECOMMENDATION: ${remediation.recommendation}
VALIDATION PROBE: ${question?.validation_probe || 'Provide specific evidence of the remediation.'}
USER'S RESOLUTION NOTES: ${resolution_notes}

${conversationHistory.length > 0 ? `PREVIOUS CONVERSATION:\n${conversationHistory.map((c) => `${c.role.toUpperCase()}: ${c.content}`).join('\n')}\n` : ''}

Respond with a JSON object with these exact fields:
- "status": one of "VERIFIED", "NEEDS_MORE_INFO", or "INSUFFICIENT"
- "message": your assessment explanation (2-4 sentences)
- "followup_questions": array of 1-2 specific follow-up questions (empty array if VERIFIED)
- "expected_maturity": number 1-5 if VERIFIED, null otherwise

Be thorough but not adversarial. The goal is to ensure genuine improvement, not to fail people.`;

    const aiResponse = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: systemPrompt }],
    });

    // Parse AI response
    const aiText = aiResponse.content
      .filter((block): block is Anthropic.TextBlock => block.type === 'text')
      .map((block) => block.text)
      .join('');

    let parsed: {
      status: 'VERIFIED' | 'NEEDS_MORE_INFO' | 'INSUFFICIENT';
      message: string;
      followup_questions: string[];
      expected_maturity: number | null;
    };

    try {
      // Strip markdown fences if present
      const cleaned = aiText.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
      parsed = JSON.parse(cleaned);
    } catch {
      // Fallback: treat as NEEDS_MORE_INFO
      parsed = {
        status: 'NEEDS_MORE_INFO',
        message: aiText.slice(0, 500),
        followup_questions: ['Could you provide more specific details about what was implemented?'],
        expected_maturity: null,
      };
    }

    // Build updated conversation
    const newConversation = [
      ...conversationHistory,
      { role: 'user', content: resolution_notes, timestamp: new Date().toISOString() },
      { role: 'assistant', content: parsed.message, timestamp: new Date().toISOString() },
    ];

    if (parsed.status === 'VERIFIED') {
      // VERIFIED → resolve, trigger score recalculation
      await supabase
        .from('remediations')
        .update({
          status: 'resolved',
          ai_verified: true,
          resolution_notes,
          ai_conversation: newConversation,
          ai_verification_rounds: currentRounds + 1,
          resolved_at: new Date().toISOString(),
        })
        .eq('id', remediation_id);

      // Trigger score recalculation via scores API
      // Find the latest assessment for this company
      const { data: latestAssessment } = await supabase
        .from('assessments')
        .select('id')
        .eq('company_id', remediation.company_id)
        .eq('status', 'completed')
        .order('completed_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestAssessment) {
        // Recalculate score (creates new INSERT in scores table)
        const scoreRes = await fetch(
          `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/scores`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ assessment_id: latestAssessment.id }),
          }
        );
        // Non-blocking: score recalculation failure shouldn't block verification
        if (!scoreRes.ok) {
          console.error('Score recalculation failed after verification');
        }
      }
    } else {
      // NEEDS_MORE_INFO or INSUFFICIENT → update conversation, increment rounds
      await supabase
        .from('remediations')
        .update({
          status: 'in_progress',
          resolution_notes,
          ai_conversation: newConversation,
          ai_verification_rounds: currentRounds + 1,
        })
        .eq('id', remediation_id);
    }

    return NextResponse.json({
      status: parsed.status,
      message: parsed.message,
      followup_questions: parsed.followup_questions || [],
      expected_maturity: parsed.expected_maturity,
      round: currentRounds + 1,
      max_rounds: MAX_AI_VERIFICATION_ROUNDS,
    });
  } catch (err) {
    console.error('Verification error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
