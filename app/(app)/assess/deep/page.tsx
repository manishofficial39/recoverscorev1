import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase';
import DeepAssessment from '@/components/DeepAssessment';
import type { Question, Response as ResponseRow, TechnologyProfile } from '@/lib/types';

export default async function DeepAssessmentPage() {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('users')
    .select('company_id')
    .eq('id', user.id)
    .single();
  if (!profile) redirect('/login');

  // Load all deep assessment questions
  const { data: questions, error: qError } = await supabase
    .from('questions')
    .select('*')
    .eq('assessment_type', 'deep')
    .eq('is_active', true)
    .order('question_id', { ascending: true });

  if (qError || !questions || questions.length === 0) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold mb-4">Deep Assessment</h1>
        <p className="text-red-600">Failed to load questions.</p>
      </div>
    );
  }

  // Check for existing in-progress deep assessment
  const { data: existingAssessment } = await supabase
    .from('assessments')
    .select('id, technology_profile')
    .eq('company_id', profile.company_id)
    .eq('assessment_type', 'deep')
    .eq('status', 'in_progress')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  // Load existing responses if resuming
  let existingResponses: Record<string, { answer_raw: string; answer_value: number; evidence_notes: string | null; id: string }> = {};
  if (existingAssessment) {
    const { data: responses } = await supabase
      .from('responses')
      .select('id, question_id, answer_raw, answer_value, evidence_notes')
      .eq('assessment_id', existingAssessment.id);

    if (responses) {
      for (const r of responses) {
        existingResponses[r.question_id] = {
          answer_raw: r.answer_raw,
          answer_value: Number(r.answer_value),
          evidence_notes: r.evidence_notes,
          id: r.id,
        };
      }
    }
  }

  return (
    <DeepAssessment
      questions={questions as Question[]}
      companyId={profile.company_id}
      userId={user.id}
      existingAssessmentId={existingAssessment?.id || null}
      existingTechProfile={(existingAssessment?.technology_profile as TechnologyProfile) || null}
      existingResponses={existingResponses}
    />
  );
}
