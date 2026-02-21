'use client';

import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { DOMAIN_LABELS, extractDomainKey } from '@/lib/constants';
import QuestionCard from '@/components/QuestionCard';
import type { Question, TechnologyProfile } from '@/lib/types';

interface ExistingResponse {
  answer_raw: string; answer_value: number; evidence_notes: string | null; id: string;
}

interface Props {
  questions: Question[]; companyId: string; userId: string;
  existingAssessmentId: string | null; existingTechProfile: TechnologyProfile | null;
  existingResponses: Record<string, ExistingResponse>;
}

export default function DeepAssessment({
  questions, companyId, userId, existingAssessmentId, existingTechProfile, existingResponses,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [phase, setPhase] = useState<'setup' | 'assessment' | 'calculating' | 'done'>(
    existingAssessmentId ? 'assessment' : 'setup'
  );
  const [techProfile, setTechProfile] = useState<TechnologyProfile>(existingTechProfile || { uses_ai: false, regulated_industry: false });
  const [assessmentId, setAssessmentId] = useState<string | null>(existingAssessmentId);
  const [activeDomain, setActiveDomain] = useState<string>('D1');
  const [answers, setAnswers] = useState<Record<string, { raw: string; value: number }>>(() => {
    const init: Record<string, { raw: string; value: number }> = {};
    for (const [qId, resp] of Object.entries(existingResponses)) init[qId] = { raw: resp.answer_raw, value: resp.answer_value };
    return init;
  });
  const [evidenceNotes, setEvidenceNotes] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const [qId, resp] of Object.entries(existingResponses)) if (resp.evidence_notes) init[qId] = resp.evidence_notes;
    return init;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Derived
  const enabledDomains = useMemo(() => {
    const base = ['D1','D2','D3','D4','D5','D6'];
    if (techProfile.uses_ai) base.push('D7');
    if (techProfile.regulated_industry) base.push('D8');
    return base.sort();
  }, [techProfile]);

  const domainQuestions = useMemo(() => {
    const map: Record<string, Question[]> = {};
    for (const q of questions) { const dk = extractDomainKey(q.domain); if (!enabledDomains.includes(dk)) continue; if (!map[dk]) map[dk] = []; map[dk].push(q); }
    return map;
  }, [questions, enabledDomains]);

  const domainStats = useMemo(() => {
    const stats: Record<string, { total: number; answered: number; percent: number }> = {};
    for (const dk of enabledDomains) { const qs = domainQuestions[dk] || []; const total = qs.length; const answered = qs.filter((q) => answers[q.id]).length; stats[dk] = { total, answered, percent: total > 0 ? Math.round((answered / total) * 100) : 0 }; }
    return stats;
  }, [enabledDomains, domainQuestions, answers]);

  const totalQuestions = useMemo(() => enabledDomains.reduce((s, dk) => s + (domainQuestions[dk]?.length || 0), 0), [enabledDomains, domainQuestions]);
  const totalAnswered = useMemo(() => enabledDomains.reduce((s, dk) => s + (domainStats[dk]?.answered || 0), 0), [enabledDomains, domainStats]);
  const allComplete = useMemo(() => enabledDomains.every((dk) => { const s = domainStats[dk]; return s && s.answered === s.total; }), [enabledDomains, domainStats]);
  const overallPercent = totalQuestions > 0 ? Math.round((totalAnswered / totalQuestions) * 100) : 0;

  // Assessment creation
  const ensureAssessment = useCallback(async () => {
    if (assessmentId) return assessmentId;
    const { data, error } = await supabase.from('assessments').insert({
      company_id: companyId, initiated_by: userId, assessment_type: 'deep', status: 'in_progress', technology_profile: techProfile as any,
    }).select('id').single();
    if (error || !data) { setError('Failed to create assessment'); return null; }
    setAssessmentId(data.id);
    return data.id;
  }, [assessmentId, companyId, userId, techProfile, supabase]);

  const handleAnswer = useCallback(async (questionId: string, answerRaw: string, answerValue: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: { raw: answerRaw, value: answerValue } }));
    const aId = await ensureAssessment();
    if (!aId) return;
    await supabase.from('responses').upsert({ assessment_id: aId, question_id: questionId, answered_by: userId, answer_raw: answerRaw, answer_value: answerValue }, { onConflict: 'assessment_id,question_id' });
  }, [ensureAssessment, userId, supabase]);

  const handleEvidence = useCallback(async (questionId: string, notes: string) => {
    setEvidenceNotes((prev) => ({ ...prev, [questionId]: notes }));
    if (!assessmentId) return;
    const existing = existingResponses[questionId];
    if (existing) await supabase.from('responses').update({ evidence_notes: notes }).eq('id', existing.id);
  }, [assessmentId, existingResponses, supabase]);

  const handleSubmit = async () => {
    if (!allComplete) { setError(`Complete all questions. ${totalQuestions - totalAnswered} remaining.`); return; }
    setPhase('calculating'); setError(''); setSaving(true);
    try {
      const res = await fetch('/api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ assessment_id: assessmentId }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Score calculation failed');
      setPhase('done');
      setTimeout(() => router.push('/dashboard'), 2000);
    } catch (err: any) { setError(err.message); setPhase('assessment'); }
    finally { setSaving(false); }
  };

  // ==== SETUP (Technology Profile) ====
  if (phase === 'setup') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="max-w-lg w-full animate-fade-in">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-[var(--rs-teal-wash)] flex items-center justify-center mb-6">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--rs-teal)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--rs-text-primary)] text-center">Deep Assessment</h1>
          <p className="mt-3 text-sm text-[var(--rs-text-secondary)] leading-relaxed text-center max-w-md mx-auto">
            130 questions across up to 8 domains. Tell us about your technology landscape to determine which domains apply.
          </p>

          {/* Toggles */}
          <div className="mt-8 space-y-3">
            {[
              { key: 'uses_ai' as const, label: 'AI / ML Workloads', desc: 'Enables D7: AI Resilience (12 questions)', count: 12 },
              { key: 'regulated_industry' as const, label: 'Regulated Industry', desc: 'Enables D8: Compliance & Audit (16 questions)', count: 16 },
            ].map(({ key, label, desc, count }) => (
              <label key={key} className={`rs-card rs-card-interactive p-4 flex items-start gap-4 cursor-pointer transition-all duration-200 ${techProfile[key] ? 'border-[var(--rs-teal)] bg-[var(--rs-teal-wash)]' : ''}`}>
                <input
                  type="checkbox"
                  checked={techProfile[key]}
                  onChange={(e) => setTechProfile((p) => ({ ...p, [key]: e.target.checked }))}
                  className="mt-1 h-4 w-4 rounded border-[var(--rs-border)] text-[var(--rs-teal)] focus:ring-[var(--rs-teal)] accent-[var(--rs-teal)]"
                />
                <div>
                  <p className="text-sm font-semibold text-[var(--rs-text-primary)]">{label}</p>
                  <p className="text-[12px] text-[var(--rs-text-tertiary)] mt-0.5">{desc}</p>
                </div>
              </label>
            ))}
          </div>

          {/* Summary */}
          <div className="mt-6 rs-card p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[var(--rs-text-primary)]">{enabledDomains.length} domains active</p>
              <p className="text-[12px] text-[var(--rs-text-tertiary)] mt-0.5">
                {enabledDomains.reduce((s, dk) => s + (questions.filter((q) => extractDomainKey(q.domain) === dk).length), 0)} questions total
              </p>
            </div>
            <div className="flex gap-1">
              {['D1','D2','D3','D4','D5','D6','D7','D8'].map((dk) => (
                <span key={dk} className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold transition-all duration-200 ${
                  enabledDomains.includes(dk)
                    ? 'bg-[var(--rs-teal)] text-white'
                    : 'bg-[var(--rs-surface)] text-[var(--rs-text-tertiary)]'
                }`}>{dk.slice(1)}</span>
              ))}
            </div>
          </div>

          <button onClick={() => setPhase('assessment')} className="rs-btn rs-btn-primary w-full mt-6">
            Start Assessment
          </button>
        </div>
      </div>
    );
  }

  // ==== CALCULATING / DONE ====
  if (phase === 'calculating' || phase === 'done') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center animate-fade-in">
          {phase === 'calculating' ? (
            <>
              <div className="mx-auto w-14 h-14 rounded-full border-[3px] border-[var(--rs-border)] border-t-[var(--rs-teal)] animate-spin" />
              <p className="mt-6 text-lg font-semibold text-[var(--rs-text-primary)]">Calculating your comprehensive rating</p>
              <p className="mt-2 text-sm text-[var(--rs-text-tertiary)]">Analyzing {totalQuestions} responses across {enabledDomains.length} domains</p>
            </>
          ) : (
            <>
              <div className="mx-auto w-14 h-14 rounded-full bg-[var(--rs-success-wash)] flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--rs-success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
              </div>
              <p className="mt-6 text-lg font-semibold text-[var(--rs-text-primary)]">Assessment complete</p>
              <p className="mt-2 text-sm text-[var(--rs-text-tertiary)]">Redirecting to dashboard...</p>
            </>
          )}
        </div>
      </div>
    );
  }

  // ==== ASSESSMENT ====
  const currentDomainQuestions = domainQuestions[activeDomain] || [];
  const currentStats = domainStats[activeDomain];
  const domainIdx = enabledDomains.indexOf(activeDomain);

  return (
    <div className="flex gap-0 -mx-5 -mt-6 lg:-mx-8 lg:-mt-8 min-h-[calc(100vh-2rem)]">
      {/* Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-[260px] bg-[var(--rs-card)] border-r border-[var(--rs-border)] shrink-0 overflow-y-auto rs-scroll">
        <div className="p-4 border-b border-[var(--rs-border)]">
          <p className="rs-section-label">Deep Assessment</p>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-[var(--rs-border-subtle)] rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500 animate-progress-fill" style={{ width: `${overallPercent}%`, background: 'var(--rs-teal)' }} />
            </div>
            <span className="text-[11px] font-mono text-[var(--rs-text-tertiary)]">{totalAnswered}/{totalQuestions}</span>
          </div>
        </div>

        <nav className="flex-1 p-2 space-y-0.5">
          {enabledDomains.map((dk) => {
            const stats = domainStats[dk];
            const isActive = dk === activeDomain;
            const isComplete = stats && stats.answered === stats.total;
            return (
              <button key={dk} onClick={() => setActiveDomain(dk)}
                className={`w-full text-left rounded-[var(--radius-md)] px-3 py-2.5 transition-all duration-200 ${
                  isActive ? 'bg-[var(--rs-teal-wash)] shadow-[inset_0_0_0_1px_var(--rs-teal)]' : 'hover:bg-[var(--rs-surface)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[13px] font-medium ${isActive ? 'text-[var(--rs-teal)]' : 'text-[var(--rs-text-primary)]'}`}>
                    {dk}
                  </span>
                  {isComplete ? (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--rs-success)]">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"><path d="M20 6L9 17l-5-5" /></svg>
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono text-[var(--rs-text-tertiary)]">{stats?.answered || 0}/{stats?.total || 0}</span>
                  )}
                </div>
                <p className="text-[11px] text-[var(--rs-text-tertiary)] mt-0.5 truncate">{DOMAIN_LABELS[dk] || dk}</p>
                <div className="mt-1.5 h-1 bg-[var(--rs-border-subtle)] rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 ${isComplete ? 'bg-[var(--rs-success)]' : 'bg-[var(--rs-teal)]'}`}
                    style={{ width: `${stats?.percent || 0}%` }} />
                </div>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--rs-border)]">
          {allComplete ? (
            <button onClick={handleSubmit} disabled={saving} className="rs-btn rs-btn-primary w-full rs-btn-sm">
              {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Calculate Rating'}
            </button>
          ) : (
            <p className="text-[11px] text-[var(--rs-text-tertiary)] text-center leading-relaxed">
              Complete all {totalQuestions} questions to calculate rating
            </p>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 overflow-y-auto rs-scroll p-5 lg:p-8">
        {error && (
          <div className="mb-5 rounded-[var(--radius-md)] bg-[var(--rs-critical-wash)] border border-red-200 px-4 py-3 flex items-center justify-between">
            <p className="text-[13px] text-red-700">{error}</p>
            <button onClick={() => setError('')} className="text-[12px] text-red-600 font-medium hover:text-red-800">Dismiss</button>
          </div>
        )}

        {/* Mobile domain selector */}
        <div className="md:hidden mb-4">
          <select value={activeDomain} onChange={(e) => setActiveDomain(e.target.value)}
            className="rs-input text-sm"
            aria-label="Select domain"
          >
            {enabledDomains.map((dk) => (
              <option key={dk} value={dk}>{dk}: {DOMAIN_LABELS[dk]} ({domainStats[dk]?.answered || 0}/{domainStats[dk]?.total || 0})</option>
            ))}
          </select>
        </div>

        {/* Domain header */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[var(--rs-text-primary)] tracking-tight">
            {activeDomain}: {DOMAIN_LABELS[activeDomain]}
          </h2>
          <p className="text-sm text-[var(--rs-text-tertiary)] mt-1">
            {currentStats?.answered || 0} of {currentStats?.total || 0} questions answered
            {currentStats?.percent === 100 && (
              <span className="ml-2 inline-flex items-center gap-1 text-[var(--rs-success)] font-medium">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M20 6L9 17l-5-5" /></svg>
                Complete
              </span>
            )}
          </p>
        </div>

        {/* Questions */}
        <div className="space-y-4 stagger">
          {currentDomainQuestions.map((q) => (
            <QuestionCard
              key={q.id}
              question={q}
              savedAnswer={answers[q.id]?.raw || null}
              savedEvidence={evidenceNotes[q.id] || null}
              onAnswer={handleAnswer}
              onEvidence={handleEvidence}
            />
          ))}
        </div>

        {/* Bottom nav */}
        <div className="mt-8 flex items-center justify-between">
          <button
            onClick={() => { if (domainIdx > 0) setActiveDomain(enabledDomains[domainIdx - 1]); }}
            disabled={domainIdx === 0}
            className="rs-btn rs-btn-secondary rs-btn-sm"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
            Previous Domain
          </button>

          {domainIdx < enabledDomains.length - 1 ? (
            <button
              onClick={() => { setActiveDomain(enabledDomains[domainIdx + 1]); window.scrollTo(0, 0); }}
              className="rs-btn rs-btn-primary rs-btn-sm"
            >
              Next Domain
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </button>
          ) : allComplete ? (
            <button onClick={handleSubmit} disabled={saving} className="rs-btn rs-btn-primary rs-btn-sm">
              {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Calculate Rating'}
            </button>
          ) : (
            <span className="text-[12px] text-[var(--rs-text-tertiary)]">{totalQuestions - totalAnswered} questions remaining</span>
          )}
        </div>
      </div>
    </div>
  );
}
