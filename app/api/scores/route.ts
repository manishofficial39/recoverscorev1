import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import {
  calculateScore,
  deriveRemediationPriority,
  generateGapDescription,
  generateRecommendation,
} from '@/lib/scoring';
import { extractDomainKey } from '@/lib/constants';
import type { Question, Response as ResponseRow } from '@/lib/types';

/**
 * POST /api/scores
 * Body: { assessment_id: string }
 *
 * 1. Load assessment + validate ownership
 * 2. Load all responses for the assessment
 * 3. Load corresponding questions
 * 4. Run scoring engine (8-step algorithm)
 * 5. INSERT into scores table (INSERT-ONLY, DR-015)
 * 6. Generate remediation items for gaps (answer < 4, DR-006)
 * 7. Update assessment status to 'completed'
 * 8. Return score result
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();

    // Verify auth
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { assessment_id } = body;

    if (!assessment_id) {
      return NextResponse.json(
        { error: 'assessment_id is required' },
        { status: 400 }
      );
    }

    // 1. Load assessment (RLS enforces company isolation)
    const { data: assessment, error: assessmentError } = await supabase
      .from('assessments')
      .select('*')
      .eq('id', assessment_id)
      .single();

    if (assessmentError || !assessment) {
      return NextResponse.json(
        { error: 'Assessment not found' },
        { status: 404 }
      );
    }

    // 2. Load all responses
    const { data: responses, error: responsesError } = await supabase
      .from('responses')
      .select('*')
      .eq('assessment_id', assessment_id);

    if (responsesError) {
      return NextResponse.json(
        { error: 'Failed to load responses' },
        { status: 500 }
      );
    }

    if (!responses || responses.length === 0) {
      return NextResponse.json(
        { error: 'No responses found for this assessment' },
        { status: 400 }
      );
    }

    // 3. Load questions for answered question IDs
    const questionIds = responses.map((r) => r.question_id);
    const { data: questions, error: questionsError } = await supabase
      .from('questions')
      .select('*')
      .in('id', questionIds);

    if (questionsError || !questions) {
      return NextResponse.json(
        { error: 'Failed to load questions' },
        { status: 500 }
      );
    }

    // 4. Calculate score
    const scoreResult = calculateScore(
      responses as ResponseRow[],
      questions as Question[]
    );

    // 5. INSERT score (INSERT-ONLY table, DR-015)
    const { data: score, error: scoreError } = await supabase
      .from('scores')
      .insert({
        assessment_id,
        company_id: assessment.company_id,
        overall_maturity: scoreResult.overallMaturity,
        overall_rating: scoreResult.overallRating,
        pre_cap_rating: scoreResult.preCapRating,
        is_capped: scoreResult.isCapped,
        capped_by: scoreResult.cappedBy,
        domain_scores: scoreResult.domainScores,
        deal_breakers: scoreResult.dealBreakers,
        active_domains: scoreResult.activeDomains,
        weight_config: scoreResult.weightConfig,
        triggered_by: 'assessment',
      })
      .select('id')
      .single();

    if (scoreError || !score) {
      return NextResponse.json(
        { error: 'Failed to save score', detail: scoreError?.message },
        { status: 500 }
      );
    }

    // 6. Generate remediation items for gaps (DR-006: answer_value < 4)
    const questionMap = new Map(questions.map((q) => [q.id, q as Question]));
    const remediationInserts = [];

    for (const response of responses) {
      const question = questionMap.get(response.question_id);
      if (!question) continue;

      const answerValue = Number(response.answer_value);
      const priority = deriveRemediationPriority(
        answerValue,
        question.is_deal_breaker
      );

      if (priority) {
        remediationInserts.push({
          score_id: score.id,
          company_id: assessment.company_id,
          question_id: response.question_id,
          response_id: response.id,
          priority,
          gap_description: generateGapDescription(question, answerValue),
          recommendation: generateRecommendation(question, answerValue),
          status: 'open' as const,
        });
      }
    }

    if (remediationInserts.length > 0) {
      const { error: remError } = await supabase
        .from('remediations')
        .insert(remediationInserts);

      if (remError) {
        console.error('Failed to insert remediations:', remError);
        // Non-fatal: score was already saved
      }
    }

    // 7. Mark assessment completed
    await supabase
      .from('assessments')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', assessment_id);

    // 8. Return result
    return NextResponse.json({
      score_id: score.id,
      ...scoreResult,
      remediations_created: remediationInserts.length,
    });
  } catch (err) {
    console.error('Score calculation error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
