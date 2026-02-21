import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase';
import ExecutiveAssessment from '@/components/ExecutiveAssessment';

export default async function ExecutiveAssessmentPage() {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Load user profile for company_id
  const { data: profile } = await supabase
    .from('users')
    .select('company_id')
    .eq('id', user.id)
    .single();

  if (!profile) redirect('/login');

  // Load all 20 executive questions, ordered by question_id
  const { data: questions, error } = await supabase
    .from('questions')
    .select('*')
    .eq('assessment_type', 'executive')
    .eq('is_active', true)
    .order('question_id', { ascending: true });

  if (error || !questions || questions.length === 0) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold mb-4">Executive 20Q</h1>
        <p className="text-red-600">Failed to load assessment questions. Please try again later.</p>
      </div>
    );
  }

  // Check for existing in-progress executive assessment
  const { data: existingAssessment } = await supabase
    .from('assessments')
    .select('id')
    .eq('company_id', profile.company_id)
    .eq('assessment_type', 'executive')
    .eq('status', 'in_progress')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  // Load existing responses if resuming
  let existingResponses: Record<string, { answer_raw: string; id: string }> = {};
  if (existingAssessment) {
    const { data: responses } = await supabase
      .from('responses')
      .select('id, question_id, answer_raw')
      .eq('assessment_id', existingAssessment.id);

    if (responses) {
      for (const r of responses) {
        existingResponses[r.question_id] = {
          answer_raw: r.answer_raw,
          id: r.id,
        };
      }
    }
  }

  return (
    <ExecutiveAssessment
      questions={questions}
      companyId={profile.company_id}
      userId={user.id}
      existingAssessmentId={existingAssessment?.id || null}
      existingResponses={existingResponses}
    />
  );
}
